import { DEV_ACCOUNTS, type DevAccountProfile } from '@divebook/domain';
import { supabase } from './supabase';

const SESSION_KEY = 'divebook_active_session_v1';

export interface ActiveSession {
  kind: 'dev' | 'supabase';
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

export function loginAsDevAccount(kind: 'diver' | 'instructor' | 'resort'): ActiveSession {
  const saved = loadCustomProfile(DEV_ACCOUNTS[kind].id);
  const session: ActiveSession = {
    kind: 'dev',
    profile: saved ?? { ...DEV_ACCOUNTS[kind] },
  };
  saveStoredSession(session);
  return session;
}

export function saveCustomProfile(profile: DevAccountProfile): void {
  try {
    localStorage.setItem(`divebook_profile_v1_${profile.id}`, JSON.stringify(profile));
  } catch {}
}

export function loadCustomProfile(userId: string): DevAccountProfile | null {
  try {
    const raw = localStorage.getItem(`divebook_profile_v1_${userId}`);
    return raw ? (JSON.parse(raw) as DevAccountProfile) : null;
  } catch {
    return null;
  }
}

export async function signInWithEmailPassword(
  email: string,
  password: string,
): Promise<{ session?: ActiveSession; error?: string }> {
  if (!supabase) {
    return { error: 'Supabase 환경변수(.env.local)가 아직 설정되지 않았습니다. 아래 개발용 빠른 로그인을 이용해 주세요.' };
  }
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error || !data.user) {
    return { error: error?.message ?? '로그인에 실패했습니다.' };
  }

  const user = data.user;
  const isDevInst = user.email === DEV_ACCOUNTS.instructor.email;
  const isDevDiver = user.email === DEV_ACCOUNTS.diver.email;

  const baseProfile: DevAccountProfile = isDevInst
    ? { ...DEV_ACCOUNTS.instructor, id: user.id }
    : isDevDiver
      ? { ...DEV_ACCOUNTS.diver, id: user.id }
      : {
          id: user.id,
          email: user.email ?? email,
          displayName: (user.user_metadata?.display_name as string | undefined) ?? email.split('@')[0],
          handle: `@${(email.split('@')[0] ?? 'diver').replace(/[^a-z0-9_]/gi, '_').toLowerCase().slice(0, 18)}`,
          role: 'diver',
          preferredMode: 'scuba',
          agency: 'PADI',
          level: 'Open Water',
          isInstructor: false,
          instructorVerified: false,
          xp: 100,
          levelNum: 1,
          pearls: 50,
          bubuStage: 1,
          quizStreakDays: 1,
          logStreakWeeks: 1,
          tanks: 5,
        };

  const session: ActiveSession = { kind: 'supabase', profile: baseProfile };
  saveStoredSession(session);
  return { session };
}

export async function signUpWithEmailPassword(
  email: string,
  password: string,
  displayName: string,
  isInstructor: boolean,
): Promise<{ message?: string; error?: string }> {
  if (!supabase) {
    return { error: 'Supabase가 연결되지 않아 회원가입을 진행할 수 없습니다.' };
  }
  const { error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { display_name: displayName || email.split('@')[0], requested_instructor: isInstructor },
    },
  });
  if (error) return { error: error.message };
  return { message: '인증 메일을 보냈습니다. 메일함에서 확인 링크를 눌러 완료해 주세요!' };
}

export async function sendMagicLink(email: string): Promise<{ message?: string; error?: string }> {
  if (!supabase) {
    return { error: 'Supabase가 연결되지 않아 매직링크를 보낼 수 없습니다.' };
  }
  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: { emailRedirectTo: window.location.origin },
  });
  if (error) return { error: error.message };
  return { message: `${email}로 로그인 매직링크를 보냈어요!` };
}

export async function signInWithOAuthProvider(provider: 'google' | 'apple'): Promise<{ error?: string }> {
  if (!supabase) {
    return { error: 'Supabase가 연결되지 않았습니다. 개발용 계정을 선택하거나 .env.local을 설정해 주세요.' };
  }
  const { error } = await supabase.auth.signInWithOAuth({
    provider,
    options: { redirectTo: window.location.origin },
  });
  if (error) return { error: error.message };
  return {};
}

export async function signOutAll(): Promise<void> {
  saveStoredSession(null);
  if (supabase) {
    await supabase.auth.signOut().catch(() => {});
  }
}
