import Dexie, { type Table } from 'dexie';
import {
  DEV_DIVER_ID,
  DEV_INSTRUCTOR_ID,
  generateDevDiverDives,
  generateDevInstructorRequests,
  generateDevStamps,
  type DiveRecord,
  type StampRecord,
  type StampRequestRecord,
} from '@divebook/domain';
import { supabase } from './supabase';

export interface SyncQueueItem {
  id?: number;
  offlineClientId: string;
  entityType: 'dive' | 'photo';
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
    super('divebook_offline_v3');
    this.version(1).stores({
      dives: 'id, ownerId, offlineClientId, tourId, mode, date, timestampMs, synced',
      stamps: 'id, ownerId, diveId, issuer, country, state',
      stampRequests: 'id, state',
      syncQueue: '++id, offlineClientId, entityType, createdAtMs',
    });
  }
}

export const localDb = new DiveBookLocalDB();

export async function ensureDevSeedLoaded(): Promise<void> {
  const diverCount = await localDb.dives.where('ownerId').equals(DEV_DIVER_ID).count();
  if (diverCount < 150) {
    const devDives = generateDevDiverDives();
    const devStamps = generateDevStamps(devDives);
    const instSampleDives = devDives.slice(0, 12).map((d, idx) => ({
      ...d,
      id: `inst-d${idx + 1}`,
      ownerId: DEV_INSTRUCTOR_ID,
      offlineClientId: `22222222-2222-4222-8222-00000000${String(idx + 1).padStart(4, '0')}`,
      num: 620 - idx,
    }));

    await localDb.transaction('rw', [localDb.dives, localDb.stamps, localDb.stampRequests], async () => {
      await localDb.dives.bulkPut([...devDives, ...instSampleDives]);
      await localDb.stamps.bulkPut(devStamps);
      const reqCount = await localDb.stampRequests.count();
      if (reqCount === 0) {
        await localDb.stampRequests.bulkPut(generateDevInstructorRequests());
      }
    });
  }
}

export async function flushSyncQueueToSupabase(userId: string): Promise<{ synced: number; skipped: number }> {
  const items = await localDb.syncQueue.toArray();
  if (items.length === 0) return { synced: 0, skipped: 0 };

  if (!supabase) {
    return { synced: 0, skipped: items.length };
  }

  let synced = 0;
  for (const item of items) {
    if (item.entityType === 'dive') {
      const d = item.payload as unknown as DiveRecord;
      const { error } = await supabase.from('dives').upsert(
        {
          user_id: userId,
          offline_client_id: d.offlineClientId,
          dive_number: d.num,
          mode: d.mode,
          source: d.source,
          site_name: d.site,
          region: d.region,
          country_code: d.country,
          accuracy_m: d.accuracyM,
          dive_started_at: new Date(d.timestampMs).toISOString(),
          depth_m: d.depthM,
          duration_min: d.durationMin,
          temp_c: d.tempC,
          vis_m: d.visM,
          story_lines: d.story,
          moods: d.moods,
          freedive_discipline: d.freediveDiscipline ?? null,
          freedive_pb_value: d.freediveValue ?? null,
          buddy_present: d.buddyPresent,
        },
        { onConflict: 'offline_client_id' },
      );

      if (!error && item.id !== undefined) {
        await localDb.syncQueue.delete(item.id);
        await localDb.dives.update(d.id, { synced: true });
        synced++;
      }
    }
  }
  return { synced, skipped: items.length - synced };
}
