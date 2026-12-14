import { useState } from 'react';
import { DEV_ACCOUNTS } from '@divebook/domain';
import { BubuSvg } from '../../components/BubuSvg';
import {
  loginAsDevAccount,
  sendMagicLink,
  signInWithEmailPassword,
  signInWithOAuthProvider,
  signUpWithEmailPassword,
  type ActiveSession,
} from '../../lib/auth';
import { isSupabaseConfigured } from '../../lib/supabase';

interface LoginScreenProps {
  onLoggedIn: (session: ActiveSession) => void;
}

export function LoginScreen({ onLoggedIn }: LoginScreenProps) {
  const [authTab, setAuthTab] = useState<'login' | 'signup' | 'magic'>('login');
  const [email, setEmail] = useState(DEV_ACCOUNTS.diver.email);
  const [password, setPassword] = useState('DiveBookDev2026!');
  const [displayName, setDisplayName] = useState('');
  const [isInstructor, setIsInstructor] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function handleEmailSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    setStatusMsg(null);
    setBusy(true);
    try {
      if (authTab === 'login') {
        const res = await signInWithEmailPassword(email.trim(), password);
        if (res.error) setErrorMsg(res.error);
        else if (res.session) onLoggedIn(res.session);
      } else if (authTab === 'signup') {
        const res = await signUpWithEmailPassword(email.trim(), password, displayName.trim(), isInstructor);
        if (res.error) setErrorMsg(res.error);
        else if (res.message) setStatusMsg(res.message);
      } else {
        const res = await sendMagicLink(email.trim());
        if (res.error) setErrorMsg(res.error);
        else if (res.message) setStatusMsg(res.message);
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="app-shell" style={{ paddingBottom: 32 }}>
      <main className="app-main" style={{ paddingTop: 22 }}>
        <div style={{ textAlign: 'center', marginBottom: 14 }}>
          <BubuSvg stage={3} expression="idle" size={136} />
          <h1 style={{ margin: '4px 0 4px', fontSize: 26, fontWeight: 800 }}>Bubu&apos;s Paper Dive</h1>
          <p style={{ margin: 0, fontSize: 13, color: 'var(--c-text-sub)' }}>
            다이브컴퓨터가 숫자를 적고, 당신은 기억을 적는다.
          </p>
        </div>

        {/* 개발용 원클릭 계정 로그인 */}
        <div className="card card-mint">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
            <strong style={{ fontSize: 14 }}>🧪 개발·검수용 원클릭 로그인</strong>
            <span className="pill">오프라인 즉시 가능</span>
          </div>
          <p style={{ margin: '0 0 10px', fontSize: 12, color: 'var(--c-text-sub)' }}>
            스쿠버 100건 + 프리다이빙 50건(총 150로그) 다이버 계정과 인증 강사 계정을 바로 전환·체험할 수 있어요.
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => onLoggedIn(loginAsDevAccount('diver'))}
            >
              🤿🫁 개발용 다이버 로그인 (150로그)
            </button>
            <button
              type="button"
              className="btn btn-white"
              onClick={() => onLoggedIn(loginAsDevAccount('instructor'))}
            >
              🔖 개발용 강사 로그인 (Daniel K. · SSI)
            </button>
          </div>
        </div>

        {/* 실제 Supabase Auth 로그인/회원가입 */}
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
            <strong style={{ fontSize: 15 }}>🔐 계정 로그인 / 회원가입</strong>
            <span className="pill" style={{ background: isSupabaseConfigured ? 'var(--c-primary-soft)' : '#FFF3DF', color: isSupabaseConfigured ? 'var(--c-primary-deep)' : '#9B6207' }}>
              {isSupabaseConfigured ? 'Supabase 연결됨' : '로컬 데모 모드'}
            </span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 6, marginBottom: 12 }}>
            {(['login', 'signup', 'magic'] as const).map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => {
                  setAuthTab(k);
                  setErrorMsg(null);
                  setStatusMsg(null);
                }}
                style={{
                  minHeight: 42,
                  borderRadius: 12,
                  border: '1.5px solid',
                  borderColor: authTab === k ? 'var(--c-primary)' : 'var(--c-border)',
                  background: authTab === k ? 'var(--c-primary-soft)' : 'var(--c-surface)',
                  fontWeight: 800,
                  fontSize: 13,
                  cursor: 'pointer',
                }}
              >
                {k === 'login' ? '이메일 로그인' : k === 'signup' ? '회원가입' : '매직링크'}
              </button>
            ))}
          </div>

          <form onSubmit={handleEmailSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {authTab === 'signup' && (
              <input
                type="text"
                placeholder="닉네임 (예: 지원)"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                required
                style={{ minHeight: 48, borderRadius: 14, border: '1.5px solid var(--c-border)', padding: '0 14px', fontSize: 14 }}
              />
            )}
            <input
              type="email"
              placeholder="이메일 (예: dev.diver@divebook.app)"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              style={{ minHeight: 48, borderRadius: 14, border: '1.5px solid var(--c-border)', padding: '0 14px', fontSize: 14 }}
            />
            {authTab !== 'magic' && (
              <input
                type="password"
                placeholder="비밀번호 (6자 이상)"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                style={{ minHeight: 48, borderRadius: 14, border: '1.5px solid var(--c-border)', padding: '0 14px', fontSize: 14 }}
              />
            )}
            {authTab === 'signup' && (
              <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, fontWeight: 700, padding: '4px 2px' }}>
                <input type="checkbox" checked={isInstructor} onChange={(e) => setIsInstructor(e.target.checked)} />
                강사(Instructor)입니다 — 인증 후 도장 발급 기능 활성화
              </label>
            )}

            {errorMsg && <div className="card card-danger" style={{ padding: 10, margin: 0, fontSize: 13 }}>{errorMsg}</div>}
            {statusMsg && <div className="card card-mint" style={{ padding: 10, margin: 0, fontSize: 13 }}>{statusMsg}</div>}

            <button type="submit" disabled={busy} className="btn btn-primary" style={{ marginTop: 4 }}>
              {busy ? '처리 중…' : authTab === 'login' ? '이메일로 로그인' : authTab === 'signup' ? '회원가입하기' : '매직링크 보내기'}
            </button>
          </form>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginTop: 10 }}>
            <button
              type="button"
              className="btn btn-white btn-sm"
              style={{ width: '100%' }}
              onClick={async () => {
                const res = await signInWithOAuthProvider('google');
                if (res.error) setErrorMsg(res.error);
              }}
            >
              G Google 로그인
            </button>
            <button
              type="button"
              className="btn btn-white btn-sm"
              style={{ width: '100%' }}
              onClick={async () => {
                const res = await signInWithOAuthProvider('apple');
                if (res.error) setErrorMsg(res.error);
              }}
            >
               Apple 로그인
            </button>
          </div>
        </div>

        <div className="legal-note">
          Supabase 실제 DB 계정도 <code>supabase/seed_dev_accounts.sql</code> 실행 시 동일 이메일(<code>dev.diver@divebook.app</code> / <code>dev.instructor@divebook.app</code>, PW: <code>DiveBookDev2026!</code>)로 바로 로그인할 수 있습니다.
        </div>
      </main>
    </div>
  );
}
