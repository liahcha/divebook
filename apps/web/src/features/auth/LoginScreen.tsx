import { useEffect, useState } from 'react';
import { DEV_ACCOUNTS, WORLD_LANGUAGES } from '@divebook/domain';
import { AppIcon } from '../../components/AppIcon';
import { BubuSvg } from '../../components/BubuSvg';
import {
  completeMagicLinkSignInIfPresent,
  loginAsDevAccount,
  sendMagicLink,
  signInWithEmailPassword,
  signInWithOAuthProvider,
  signUpWithEmailPassword,
  type ActiveSession,
} from '../../lib/auth';
import { isFirebaseConfigured } from '../../lib/firebase';

interface LoginScreenProps {
  locale: string;
  onChangeLocale: (lang: string) => void;
  onLoggedIn: (session: ActiveSession) => void;
}

export function LoginScreen({ locale, onChangeLocale, onLoggedIn }: LoginScreenProps) {
  const [authTab, setAuthTab] = useState<'login' | 'signup' | 'magic'>('login');
  const [email, setEmail] = useState(DEV_ACCOUNTS.diver.email);
  const [password, setPassword] = useState('DiveBookDev2026!');
  const [displayName, setDisplayName] = useState('');
  const [isInstructor, setIsInstructor] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    void completeMagicLinkSignInIfPresent().then((sess) => {
      if (sess) onLoggedIn(sess);
    });
  }, []);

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
        else if (res.session) onLoggedIn(res.session);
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
      <main className="app-main" style={{ paddingTop: 14 }}>
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 6 }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: '#fff', border: '1px solid var(--c-border)', borderRadius: 99, padding: '4px 10px' }}>
            <AppIcon name="globe" size={14} color="#0D9E88" />
            <select
              value={locale}
              onChange={(e) => onChangeLocale(e.target.value)}
              style={{ border: 'none', background: 'transparent', fontSize: 12, fontWeight: 700, outline: 'none' }}
              aria-label="Language"
            >
              {WORLD_LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>{l.nativeName}</option>
              ))}
            </select>
          </div>
        </div>

        <div style={{ textAlign: 'center', marginBottom: 14 }}>
          <BubuSvg stage={3} expression="idle" size={132} />
          <h1 style={{ margin: '4px 0 4px', fontSize: 25, fontWeight: 800 }}>Bubu&apos;s Paper Dive</h1>
          <p style={{ margin: 0, fontSize: 13, color: 'var(--c-text-sub)' }}>
            {locale === 'ko'
              ? '다이브컴퓨터가 숫자를 적고, 당신은 기억을 적는다.'
              : 'Your dive computer logs numbers; you log the memories.'}
          </p>
        </div>

        {/* 개발용 원클릭 계정 로그인 (다이버 / 강사 / 리조트 오너) */}
        <div className="card card-mint">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 800, fontSize: 14 }}>
              <AppIcon name="sparkle" size={16} color="#0D9E88" />
              <span>체험 계정으로 바로 둘러보기</span>
            </div>
            <span className="pill" style={{ background: '#fff' }}>즉시 시작</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
            <button type="button" className="btn btn-white btn-sm" style={{ width: '100%', justifyContent: 'space-between', padding: '0 14px' }} onClick={() => onLoggedIn(loginAsDevAccount('diver'))}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7 }}>
                <AppIcon name="scuba" size={16} color="#6F8B98" />
                <span>다이버 · 무료 (프리)</span>
              </span>
              <span className="pill" style={{ background: '#F0F5F7', color: '#536E7A' }}>Free</span>
            </button>
            <button type="button" className="btn btn-primary btn-sm" style={{ width: '100%', justifyContent: 'space-between', padding: '0 14px' }} onClick={() => onLoggedIn(loginAsDevAccount('diver_openwater'))}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7 }}>
                <AppIcon name="scuba" size={16} color="#fff" />
                <span>다이버 · 오픈워터 (기본플랜)</span>
              </span>
              <span className="pill" style={{ background: 'rgba(255,255,255,0.25)', color: '#fff' }}>OW 월구독</span>
            </button>
            <button type="button" className="btn btn-sm" style={{ width: '100%', justifyContent: 'space-between', padding: '0 14px', background: '#7B4FD6', color: '#fff', boxShadow: '0 4px 0 #5B35AD' }} onClick={() => onLoggedIn(loginAsDevAccount('diver_advanced'))}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7 }}>
                <AppIcon name="award" size={16} color="#fff" />
                <span>다이버 · 어드밴스드 (고급플랜)</span>
              </span>
              <span className="pill" style={{ background: 'rgba(255,255,255,0.22)', color: '#fff' }}>ADV 연구독</span>
            </button>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginTop: 2 }}>
              <button type="button" className="btn btn-white btn-sm" style={{ width: '100%' }} onClick={() => onLoggedIn(loginAsDevAccount('instructor'))}>
                <AppIcon name="stamp" size={16} color="#C2621F" />
                <span>강사 (Daniel K.)</span>
              </button>
              <button type="button" className="btn btn-white btn-sm" style={{ width: '100%' }} onClick={() => onLoggedIn(loginAsDevAccount('resort'))}>
                <AppIcon name="resort" size={16} color="#0D9E88" />
                <span>리조트 오너</span>
              </button>
            </div>
          </div>
        </div>

        {/* 실제 Firebase Auth 로그인/회원가입 */}
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 800, fontSize: 15 }}>
              <AppIcon name="shield" size={17} color="#0D9E88" />
              <span>계정 로그인 · 회원가입</span>
            </div>
            <span className="pill" style={{ background: isFirebaseConfigured ? 'var(--c-primary-soft)' : '#FFF3DF', color: isFirebaseConfigured ? 'var(--c-primary-deep)' : '#9B6207' }}>
              {isFirebaseConfigured ? '클라우드 동기화' : '기기 저장'}
            </span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 6, marginBottom: 12 }}>
            {(['login', 'signup', 'magic'] as const).map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => { setAuthTab(k); setErrorMsg(null); setStatusMsg(null); }}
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
              <input className="input-box" type="text" placeholder="닉네임 (예: 지원)" value={displayName} onChange={(e) => setDisplayName(e.target.value)} required />
            )}
            <input className="input-box" type="email" placeholder="이메일" value={email} onChange={(e) => setEmail(e.target.value)} required />
            {authTab !== 'magic' && (
              <input className="input-box" type="password" placeholder="비밀번호 (6자 이상)" value={password} onChange={(e) => setPassword(e.target.value)} required />
            )}
            {authTab === 'signup' && (
              <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, fontWeight: 700, padding: '4px 2px' }}>
                <input type="checkbox" checked={isInstructor} onChange={(e) => setIsInstructor(e.target.checked)} />
                강사(Instructor)입니다 — 인증 후 도장 발급 활성화
              </label>
            )}

            {errorMsg && <div className="card card-danger" style={{ padding: 10, margin: 0, fontSize: 13 }}>{errorMsg}</div>}
            {statusMsg && <div className="card card-mint" style={{ padding: 10, margin: 0, fontSize: 13 }}>{statusMsg}</div>}

            <button type="submit" disabled={busy} className="btn btn-primary" style={{ marginTop: 4 }}>
              <AppIcon name="mail" size={18} color="#fff" />
              <span>{busy ? '처리 중…' : authTab === 'login' ? '이메일로 로그인' : authTab === 'signup' ? '이메일 회원가입' : '매직링크 발송'}</span>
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
                else if (res.session) onLoggedIn(res.session);
              }}
            >
              <AppIcon name="google" size={16} />
              <span>Google 연동</span>
            </button>
            <button
              type="button"
              className="btn btn-white btn-sm"
              style={{ width: '100%' }}
              onClick={async () => {
                const res = await signInWithOAuthProvider('apple');
                if (res.error) setErrorMsg(res.error);
                else if (res.session) onLoggedIn(res.session);
              }}
            >
              <AppIcon name="apple" size={16} />
              <span>Apple 연동</span>
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
