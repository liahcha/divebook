import Dexie, { type Table } from 'dexie';
import { collection, doc, getDocs, orderBy, query, setDoc } from 'firebase/firestore';
import {
  DEV_DIVER_ADV_ID,
  DEV_DIVER_ID,
  DEV_DIVER_OW_ID,
  DEV_INSTRUCTOR_ID,
  generateDevDiverDives,
  generateDevInstructorRequests,
  generateDevStamps,
  type DiveRecord,
  type StampRecord,
  type StampRequestRecord,
} from '@divebook/domain';
import { firestoreDb } from './firebase';

export interface SyncQueueItem {
  id?: number;
  offlineClientId: string;
  entityType: 'dive' | 'stamp' | 'photo';
  payload: Record<string, unknown>;
  createdAtMs: number;
  retries: number;
}

class DiveBookLocalDB extends Dexie {
  dives!: Table<DiveRecord, string>;
  stamps!: Table<StampRecord, string>;
  stampRequests!: Table<StampRequestRecord, string>;
  syncQueue!: Table<SyncQueueItem, number>;

  constructor() {
    super('divebook_offline_v5');
    this.version(1).stores({
      dives: 'id, ownerId, offlineClientId, tourId, mode, date, timestampMs, synced',
      stamps: 'id, ownerId, diveId, issuer, country, state',
      stampRequests: 'id, state',
      syncQueue: '++id, offlineClientId, entityType, createdAtMs',
    });
  }
}

export const localDb = new DiveBookLocalDB();

export async function ensureDevSeedLoaded(activeOwnerId?: string): Promise<void> {
  const diverCount = await localDb.dives.where('ownerId').equals(DEV_DIVER_ID).count();
  const baseDives = diverCount < 150 ? generateDevDiverDives() : null;

  if (baseDives) {
    const devStamps = generateDevStamps(baseDives);
    const instSampleDives = baseDives.slice(0, 12).map((d, idx) => ({
      ...d,
      id: `inst-d${idx + 1}`,
      ownerId: DEV_INSTRUCTOR_ID,
      offlineClientId: `22222222-2222-4222-8222-00000000${String(idx + 1).padStart(4, '0')}`,
      num: 620 - idx,
    }));

    await localDb.transaction('rw', [localDb.dives, localDb.stamps, localDb.stampRequests], async () => {
      await localDb.dives.bulkPut([...baseDives, ...instSampleDives]);
      await localDb.stamps.bulkPut(devStamps);
      const reqCount = await localDb.stampRequests.count();
      if (reqCount === 0) {
        await localDb.stampRequests.bulkPut(generateDevInstructorRequests());
      }
    });
  }

  // Also lazily clone 150 dives + stamps for Open Water / Advanced plan dev test accounts
  if (activeOwnerId === DEV_DIVER_OW_ID || activeOwnerId === DEV_DIVER_ADV_ID) {
    const existing = await localDb.dives.where('ownerId').equals(activeOwnerId).count();
    if (existing < 150) {
      const prefix = activeOwnerId === DEV_DIVER_OW_ID ? 'ow' : 'adv';
      const src = baseDives ?? generateDevDiverDives();
      const clonedDives = src.map((d) => ({
        ...d,
        id: `${prefix}-${d.id}`,
        ownerId: activeOwnerId,
        offlineClientId: `${prefix}-${d.offlineClientId}`,
      }));
      const clonedStamps = generateDevStamps(src).map((s) => ({
        ...s,
        id: `${prefix}-${s.id}`,
        ownerId: activeOwnerId,
        diveId: `${prefix}-${s.diveId}`,
      }));
      await localDb.transaction('rw', [localDb.dives, localDb.stamps], async () => {
        await localDb.dives.bulkPut(clonedDives);
        await localDb.stamps.bulkPut(clonedStamps);
      });
    }
  }
}

/**
 * Removes undefined properties recursively before writing to Firestore
 * (Firestore rejects explicit `undefined` values).
 */
function stripUndefined<T>(obj: T): T {
  return JSON.parse(JSON.stringify(obj)) as T;
}

/**
 * Idempotently flushes offline queue records to Cloud Firestore:
 * - users/{userId}/dives/{offlineClientId}
 * - users/{userId}/stamps/{stampId}
 */
export async function flushSyncQueueToFirebase(userId: string): Promise<{ synced: number; skipped: number }> {
  const items = await localDb.syncQueue.toArray();
  if (items.length === 0) return { synced: 0, skipped: 0 };

  if (!firestoreDb) {
    return { synced: 0, skipped: items.length };
  }

  let synced = 0;
  for (const item of items) {
    try {
      if (item.entityType === 'dive') {
        const d = item.payload as unknown as DiveRecord;
        await setDoc(
          doc(firestoreDb, 'users', userId, 'dives', d.offlineClientId),
          stripUndefined({
            ...d,
            ownerId: userId,
            synced: true,
            updatedAtMs: Date.now(),
          }),
          { merge: true },
        );
        if (item.id !== undefined) {
          await localDb.syncQueue.delete(item.id);
          await localDb.dives.update(d.id, { synced: true });
          synced++;
        }
      } else if (item.entityType === 'stamp') {
        const st = item.payload as unknown as StampRecord;
        await setDoc(
          doc(firestoreDb, 'users', userId, 'stamps', st.id),
          stripUndefined({ ...st, ownerId: userId }),
          { merge: true },
        );
        if (item.id !== undefined) {
          await localDb.syncQueue.delete(item.id);
          synced++;
        }
      }
    } catch {
      // keep in local queue for retry when back online
    }
  }

  return { synced, skipped: items.length - synced };
}

/**
 * Pulls user's dives & stamps from Cloud Firestore into local Dexie IndexedDB
 * for multi-device offline-first continuity.
 */
export async function pullFromFirebaseToLocal(userId: string): Promise<number> {
  if (!firestoreDb) return 0;
  try {
    const divesSnap = await getDocs(
      query(collection(firestoreDb, 'users', userId, 'dives'), orderBy('timestampMs', 'desc')),
    );
    const stampsSnap = await getDocs(collection(firestoreDb, 'users', userId, 'stamps'));

    const remoteDives = divesSnap.docs.map((docSnap) => ({
      ...(docSnap.data() as DiveRecord),
      ownerId: userId,
      synced: true,
    }));
    const remoteStamps = stampsSnap.docs.map((docSnap) => ({
      ...(docSnap.data() as StampRecord),
      ownerId: userId,
    }));

    if (remoteDives.length > 0 || remoteStamps.length > 0) {
      await localDb.transaction('rw', [localDb.dives, localDb.stamps], async () => {
        if (remoteDives.length > 0) await localDb.dives.bulkPut(remoteDives);
        if (remoteStamps.length > 0) await localDb.stamps.bulkPut(remoteStamps);
      });
    }
    return remoteDives.length;
  } catch {
    return 0;
  }
}
