import {
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  isSignInWithEmailLink,
  OAuthProvider,
  sendSignInLinkToEmail,
  signInWithEmailAndPassword,
  signInWithEmailLink,
  signInWithPopup,
  signOut,
  updateProfile,
  type User,
} from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { DEV_ACCOUNTS, type DevAccountKey, type DevAccountProfile } from '@divebook/domain';
import { firebaseAuth, firestoreDb } from './firebase';

const SESSION_KEY = 'divebook_active_session_v2';
const MAGIC_EMAIL_KEY = 'divebook_magic_email_v1';

export interface ActiveSession {
  kind: 'dev' | 'firebase';
  profile: DevAccountProfile;
}

export function loadStoredSession(): ActiveSession | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as ActiveSession;
  } catch {
    return null;
  }
}

export function saveStoredSession(session: ActiveSession | null): void {
  try {
    if (!session) localStorage.removeItem(SESSION_KEY);
    else localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  } catch {
    // ignore storage quota errors
  }
}

export function loginAsDevAccount(kind: DevAccountKey): ActiveSession {
  const base = DEV_ACCOUNTS[kind];
  const saved = loadCustomProfile(base.id);
  const session: ActiveSession = {
    kind: 'dev',
    profile: saved ? { ...base, ...saved, subscriptionPlan: saved.subscriptionPlan ?? base.subscriptionPlan } : { ...base },
  };
  saveStoredSession(session);
  return session;
}

export function saveCustomProfile(profile: DevAccountProfile): void {
  try {
    localStorage.setItem(`divebook_profile_v1_${profile.id}`, JSON.stringify(profile));
  } catch {}

  // Also sync user profile to Firestore if signed in with Firebase Auth
  if (firestoreDb && firebaseAuth?.currentUser?.uid === profile.id) {
    void setDoc(
      doc(firestoreDb, 'users', profile.id),
      {
        ...profile,
        updatedAtMs: Date.now(),
      },
      { merge: true },
    ).catch(() => {});
  }
}

export function loadCustomProfile(userId: string): DevAccountProfile | null {
  try {
    const raw = localStorage.getItem(`divebook_profile_v1_${userId}`);
    return raw ? (JSON.parse(raw) as DevAccountProfile) : null;
  } catch {
    return null;
  }
}

async function buildOrLoadFirestoreProfile(user: User, fallbackDisplayName?: string, requestedInstructor = false): Promise<DevAccountProfile> {
  const email = user.email ?? '';
  const isDevInst = email === DEV_ACCOUNTS.instructor.email;
  const isDevDiver = email === DEV_ACCOUNTS.diver.email;

  if (firestoreDb) {
    try {
      const snap = await getDoc(doc(firestoreDb, 'users', user.uid));
      if (snap.exists()) {
        return { ...(snap.data() as DevAccountProfile), id: user.uid };
      }
    } catch {
      // fall through to default profile creation
    }
  }

  const baseProfile: DevAccountProfile = isDevInst
    ? { ...DEV_ACCOUNTS.instructor, id: user.uid }
    : isDevDiver
      ? { ...DEV_ACCOUNTS.diver, id: user.uid }
      : {
          id: user.uid,
          email,
          displayName: user.displayName || fallbackDisplayName || email.split('@')[0] || 'Diver',
          handle: `@${(email.split('@')[0] || 'diver').replace(/[^a-z0-9_]/gi, '_').toLowerCase().slice(0, 18)}`,
          avatarUrl: user.photoURL ?? undefined,
          role: requestedInstructor ? 'instructor' : 'diver',
          preferredMode: 'scuba',
          agency: 'PADI',
          level: requestedInstructor ? 'Instructor' : 'Open Water',
          isInstructor: requestedInstructor,
          instructorVerified: false,
          xp: 100,
          levelNum: 1,
          pearls: 50,
          bubuStage: 1,
          quizStreakDays: 1,
          logStreakWeeks: 1,
          tanks: 5,
        };

  if (firestoreDb) {
    void setDoc(
      doc(firestoreDb, 'users', user.uid),
      { ...baseProfile, createdAtMs: Date.now(), updatedAtMs: Date.now() },
      { merge: true },
    ).catch(() => {});
  }

  return baseProfile;
}

export async function signInWithEmailPassword(
  email: string,
  password: string,
): Promise<{ session?: ActiveSession; error?: string }> {
  if (!firebaseAuth) {
    return { error: 'Firebase 환경변수(.env.local)가 아직 설정되지 않았습니다. 위 개발·체험용 즉시 로그인을 이용해 주세요.' };
  }
  try {
    const cred = await signInWithEmailAndPassword(firebaseAuth, email, password);
    const profile = await buildOrLoadFirestoreProfile(cred.user);
    const session: ActiveSession = { kind: 'firebase', profile };
    saveStoredSession(session);
    return { session };
  } catch (err) {
    const msg = err instanceof Error ? err.message : '로그인에 실패했습니다.';
    return { error: msg };
  }
}

export async function signUpWithEmailPassword(
  email: string,
  password: string,
  displayName: string,
  isInstructor: boolean,
): Promise<{ session?: ActiveSession; message?: string; error?: string }> {
  if (!firebaseAuth) {
    return { error: 'Firebase가 연결되지 않아 회원가입을 진행할 수 없습니다.' };
  }
  try {
    const cred = await createUserWithEmailAndPassword(firebaseAuth, email, password);
    if (displayName) {
      await updateProfile(cred.user, { displayName }).catch(() => {});
    }
    const profile = await buildOrLoadFirestoreProfile(cred.user, displayName, isInstructor);
    const session: ActiveSession = { kind: 'firebase', profile };
    saveStoredSession(session);
    return { session, message: 'Firebase 회원가입이 완료되어 바로 로그인했어요!' };
  } catch (err) {
    const msg = err instanceof Error ? err.message : '회원가입에 실패했습니다.';
    return { error: msg };
  }
}

export async function sendMagicLink(email: string): Promise<{ message?: string; error?: string }> {
  if (!firebaseAuth) {
    return { error: 'Firebase가 연결되지 않아 매직링크를 보낼 수 없습니다.' };
  }
  try {
    await sendSignInLinkToEmail(firebaseAuth, email, {
      url: window.location.origin,
      handleCodeInApp: true,
    });
    try {
      localStorage.setItem(MAGIC_EMAIL_KEY, email);
    } catch {}
    return { message: `${email}로 Firebase 로그인 매직링크를 보냈어요! 메일함에서 링크를 눌러주세요.` };
  } catch (err) {
    const msg = err instanceof Error ? err.message : '매직링크 발송에 실패했습니다.';
    return { error: msg };
  }
}

export async function completeMagicLinkSignInIfPresent(): Promise<ActiveSession | null> {
  if (!firebaseAuth || typeof window === 'undefined') return null;
  if (!isSignInWithEmailLink(firebaseAuth, window.location.href)) return null;
  const email = localStorage.getItem(MAGIC_EMAIL_KEY) || '';
  if (!email) return null;
  try {
    const cred = await signInWithEmailLink(firebaseAuth, email, window.location.href);
    localStorage.removeItem(MAGIC_EMAIL_KEY);
    const profile = await buildOrLoadFirestoreProfile(cred.user);
    const session: ActiveSession = { kind: 'firebase', profile };
    saveStoredSession(session);
    return session;
  } catch {
    return null;
  }
}

export async function signInWithOAuthProvider(
  provider: 'google' | 'apple',
): Promise<{ session?: ActiveSession; error?: string }> {
  if (!firebaseAuth) {
    return { error: 'Firebase가 연결되지 않았습니다. 개발용 계정을 선택하거나 .env.local에 Firebase 설정을 넣어주세요.' };
  }
  try {
    const authProvider = provider === 'google' ? new GoogleAuthProvider() : new OAuthProvider('apple.com');
    const cred = await signInWithPopup(firebaseAuth, authProvider);
    const profile = await buildOrLoadFirestoreProfile(cred.user);
    const session: ActiveSession = { kind: 'firebase', profile };
    saveStoredSession(session);
    return { session };
  } catch (err) {
    const msg = err instanceof Error ? err.message : '소셜 로그인에 실패했습니다.';
    return { error: msg };
  }
}

export async function signOutAll(): Promise<void> {
  saveStoredSession(null);
  if (firebaseAuth) {
    await signOut(firebaseAuth).catch(() => {});
  }
}
