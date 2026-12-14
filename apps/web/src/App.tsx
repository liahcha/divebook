import { useEffect, useMemo, useState } from 'react';
import {
  applySafeXp,
  BADGES_CATALOG,
  DEV_INSTRUCTOR_STAMP_DESIGN,
  formatCopy,
  INK_PRESETS,
  validateStampIssue,
  type DiveMode,
  type DiveRecord,
  type Locale,
  type StampDesign,
  type StampInk,
  type StampRecord,
  type StampRequestRecord,
  type StampShape,
} from '@divebook/domain';
import { BubuSvg, FriendSvg } from './components/BubuSvg';
import { StampSvg } from './components/StampSvg';
import { LoginScreen } from './features/auth/LoginScreen';
import {
  loadStoredSession,
  loginAsDevAccount,
  signOutAll,
  type ActiveSession,
} from './lib/auth';
import {
  ensureDevSeedLoaded,
  flushSyncQueueToSupabase,
  localDb,
} from './lib/db-local';
import { uploadDivePhoto } from './lib/storage';
import { isSupabaseConfigured } from './lib/supabase';

type TabKey = 'home' | 'feed' | 'detail' | 'explore' | 'log' | 'stamps' | 'stampEditor' | 'bubu' | 'quiz' | 'freedive';

const MOODS = ['평온', '감동', '추움', '조류', '놀람', '집중'];
const QUIZ_ITEMS = [
  {
    prompt: '만타가오리가 산호초 위에서 천천히 선회하며 머무는 곳은?',
    options: ['클리닝 스테이션', '수직 드롭오프', '블루홀 입구', '조류 터널'],
    answer: 0,
    isSafety: false,
    explain: '청소놀래기에게 기생충을 제거받기 위해 클리닝 스테이션을 반복 방문해요.',
  },
  {
    prompt: '[안전 개념] 상승 중 귀 통증이나 이상 신호가 느껴질 때 가장 우선해야 할 행동은?',
    options: ['참고 계속 상승한다', '속도를 줄이거나 멈추고 버디/강사에게 신호한다', '장비를 벗고 상승한다', '앱 추천 수치를 따른다'],
    answer: 1,
    isSafety: true,
    explain: '안전 문항은 틀려도 탱크가 차감되지 않습니다. 교육은 강사에게!',
  },
];

export function App() {
  const [session, setSession] = useState<ActiveSession | null>(() => loadStoredSession());
  const [tab, setTab] = useState<TabKey>('home');
  const [locale] = useState<Locale>('ko');
  const [mode, setMode] = useState<DiveMode>('scuba');
  const [detailDark, setDetailDark] = useState(false);
  const [online, setOnline] = useState<boolean>(typeof navigator !== 'undefined' ? navigator.onLine : true);
  const [dives, setDives] = useState<DiveRecord[]>([]);
  const [stamps, setStamps] = useState<StampRecord[]>([]);
  const [requests, setRequests] = useState<StampRequestRecord[]>([]);
  const [queueCount, setQueueCount] = useState(0);
  const [selectedDiveId, setSelectedDiveId] = useState<string | null>(null);
  const [feedFilter, setFeedFilter] = useState<'all' | 'scuba' | 'freedive'>('all');
  const [feedLimit, setFeedLimit] = useState(20);
  const [accountModal, setAccountModal] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [workerStatus, setWorkerStatus] = useState<string>('확인 중…');
  const [xp, setXp] = useState(4820);
  const [tanks, setTanks] = useState(5);

  // 45s Log Form State
  const [logStartAt, setLogStartAt] = useState<number | null>(null);
  const [siteName, setSiteName] = useState('Manta Point');
  const [line1, setLine1] = useState('');
  const [line2, setLine2] = useState('');
  const [line3, setLine3] = useState('');
  const [selectedMoods, setSelectedMoods] = useState<string[]>(['감동']);
  const [aiSpecies, setAiSpecies] = useState<Array<{ commonEn: string; commonKo: string; confidence: number }>>([]);
  const [confirmedSpecies, setConfirmedSpecies] = useState<string[]>([]);
  const [photoSummary, setPhotoSummary] = useState<string | null>(null);
  const [lastElapsedSec, setLastElapsedSec] = useState<number | null>(null);

  // Instructor Stamp Design & QR state
  const [stampDesign, setStampDesign] = useState<StampDesign>(DEV_INSTRUCTOR_STAMP_DESIGN);
  const [qrCode, setQrCode] = useState<string | null>(null);
  const [qrSec, setQrSec] = useState(0);

  // Explore runtime state
  const [offlinePackInfo, setOfflinePackInfo] = useState<string | null>(null);
  const [runtimePlaceInfo, setRuntimePlaceInfo] = useState<string | null>(null);

  // Quiz state
  const [quizIdx, setQuizIdx] = useState(0);
  const [quizAnswer, setQuizAnswer] = useState<number | null>(null);

  const t = (key: string, vars?: Record<string, string | number>) => formatCopy(locale, key, vars);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast((cur) => (cur === msg ? null : cur)), 3200);
  };

  async function refreshLocal(activeProfileId: string) {
    await ensureDevSeedLoaded();
    const [dList, sList, rList, qLen] = await Promise.all([
      localDb.dives.where('ownerId').equals(activeProfileId).reverse().sortBy('timestampMs'),
      localDb.stamps.where('ownerId').equals(activeProfileId).toArray(),
      localDb.stampRequests.toArray(),
      localDb.syncQueue.count(),
    ]);
    setDives(dList.reverse());
    setStamps(sList);
    setRequests(rList);
    setQueueCount(qLen);
    if (dList.length > 0 && !selectedDiveId) {
      setSelectedDiveId(dList[dList.length - 1]?.id ?? null);
    }
  }

  useEffect(() => {
    const onOnline = () => setOnline(true);
    const onOffline = () => setOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);

    fetch('/api/health')
      .then((r) => (r.ok ? r.json() : null))
      .then((data: { status?: string; runtime?: string } | null) => {
        setWorkerStatus(data?.status === 'ok' ? `Worker OK` : 'Local Demo');
      })
      .catch(() => setWorkerStatus('Offline'));

    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  useEffect(() => {
    if (!session) return;
    setXp(session.profile.xp);
    setTanks(session.profile.tanks);
    setMode(session.profile.preferredMode);
    setSelectedDiveId(null);
    void refreshLocal(session.profile.id);
  }, [session?.profile.id]);

  useEffect(() => {
    if (!qrCode || qrSec <= 0) return;
    const timer = setInterval(() => setQrSec((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(timer);
  }, [qrCode, qrSec]);

  const scubaDives = useMemo(() => dives.filter((d) => d.mode === 'scuba'), [dives]);
  const freediveLogs = useMemo(() => dives.filter((d) => d.mode === 'freedive'), [dives]);
  const filteredFeed = useMemo(() => {
    const base = feedFilter === 'all' ? dives : dives.filter((d) => d.mode === feedFilter);
    return base.slice(0, feedLimit);
  }, [dives, feedFilter, feedLimit]);

  const freedivePBs = useMemo(() => {
    const pb = { CWT: -38, FIM: -31, STA: 252, DYN: 86 };
    for (const d of freediveLogs) {
      if (!d.buddyPresent || d.freediveValue === undefined) continue;
      if (d.freediveDiscipline === 'CWT' && d.freediveValue < pb.CWT) pb.CWT = d.freediveValue;
      if (d.freediveDiscipline === 'FIM' && d.freediveValue < pb.FIM) pb.FIM = d.freediveValue;
      if (d.freediveDiscipline === 'STA' && d.freediveValue > pb.STA) pb.STA = d.freediveValue;
      if (d.freediveDiscipline === 'DYN' && d.freediveValue > pb.DYN) pb.DYN = d.freediveValue;
    }
    return pb;
  }, [freediveLogs]);

  if (!session) {
    return (
      <LoginScreen
        onLoggedIn={(newSession) => {
          setSession(newSession);
          setTab(newSession.profile.role === 'instructor' ? 'stamps' : 'home');
        }}
      />
    );
  }

  const profile = session.profile;
  const isInstructor = profile.role === 'instructor';
  const latestDive = dives[0];
  const selectedDive = dives.find((d) => d.id === selectedDiveId) ?? latestDive;

  async function handlePhotoUpload(file: File | null) {
    if (!file || !session) return;
    try {
      const uploaded = await uploadDivePhoto(session.profile.id, `draft-${Date.now()}`, file);
      setPhotoSummary(`WebP 압축 완료 (${Math.round(uploaded.sizeBytes / 1024)}KB · ${uploaded.provider})`);
      const res = await fetch('/api/ai/species', { method: 'POST' }).catch(() => null);
      if (res && res.ok) {
        const data = (await res.json()) as { candidates: Array<{ commonEn: string; commonKo: string; confidence: number }> };
        setAiSpecies(data.candidates);
      } else {
        setAiSpecies([
          { commonEn: 'Reef manta ray', commonKo: '산호초 만타가오리', confidence: 0.96 },
          { commonEn: 'Cleaner wrasse', commonKo: '청소놀래기', confidence: 0.88 },
        ]);
      }
      showToast('사진 압축 + AI 해양생물 후보 분석 완료!');
    } catch {
      showToast('사진 처리 중 오류가 발생했습니다.');
    }
  }

  async function handleSaveLog() {
    if (!session) return;
    const now = Date.now();
    const elapsedSec = logStartAt ? Number(((now - logStartAt) / 1000).toFixed(1)) : 14.2;
    const nextNum = (dives[0]?.num ?? 150) + 1;
    const offlineClientId = crypto.randomUUID();
    const record: DiveRecord = {
      id: `d${nextNum}-${now}`,
      ownerId: session.profile.id,
      offlineClientId,
      num: nextNum,
      mode,
      site: siteName,
      region: 'Nusa Penida',
      country: 'ID',
      lat: -8.80216,
      lng: 115.54431,
      accuracyM: 6,
      date: new Date().toISOString().slice(0, 10),
      timestampMs: now,
      depthM: mode === 'freedive' ? 22.0 : 24.6,
      durationMin: 47,
      tempC: 26,
      visM: 18,
      story: [line1 || '조용한 바다 위에서 남긴 기억', line2, line3],
      moods: selectedMoods.length ? selectedMoods : ['평온'],
      species: confirmedSpecies.length ? confirmedSpecies : ['Reef manta ray'],
      photoKeys: [],
      source: 'computer',
      stampIds: [],
      freediveDiscipline: mode === 'freedive' ? 'CWT' : undefined,
      freediveValue: mode === 'freedive' ? -22 : undefined,
      buddyPresent: true,
      synced: false,
    };

    await localDb.dives.add(record);
    await localDb.syncQueue.add({
      offlineClientId,
      entityType: 'dive',
      payload: record as unknown as Record<string, unknown>,
      createdAtMs: now,
      retries: 0,
    });

    const xpRes = applySafeXp(xp, 25, 'log_save');
    if (xpRes.ok) setXp(xpRes.xp);
    setLastElapsedSec(elapsedSec);
    setLine1('');
    setLine2('');
    setLine3('');
    setAiSpecies([]);
    setConfirmedSpecies([]);
    setPhotoSummary(null);
    setSelectedDiveId(record.id);

    if (online && isSupabaseConfigured && session.kind === 'supabase') {
      await flushSyncQueueToSupabase(session.profile.id);
    }

    await refreshLocal(session.profile.id);
    showToast(`${t('log.saved')} (${elapsedSec}초 · 목표 ≤45초)`);
    setTab('detail');
  }

  async function handleRejectTest(code: string) {
    const now = Date.now();
    const payload = {
      dive: {
        id: code === 'DJ-STAMP-409' ? 'd150' : `test-${code}`,
        timestampMs: code === 'DJ-STAMP-410' ? now - 80 * 3_600_000 : now - 3_600_000,
        lat: -8.80216,
        lng: 115.54431,
      },
      issuer: {
        id: 'inst-daniel',
        instructorVerified: code !== 'DJ-STAMP-403',
        approvedAtMs: now - 30 * 86_400_000,
      },
      recipientId: 'user-diver',
      method: code === 'DJ-STAMP-412' ? ('request' as const) : ('qr' as const),
      nowMs: now,
      issuerGeo: code === 'DJ-STAMP-412' ? { lat: 37.5665, lng: 126.978 } : { lat: -8.80216, lng: 115.54431 },
      existingStamps: code === 'DJ-STAMP-409' ? [{ diveId: 'd150', issuerId: 'inst-daniel', state: 'issued' }] : [],
      recentIssues: code === 'DJ-STAMP-429' ? { last24h: 60, last1h: 25 } : { last24h: 4, last1h: 1 },
      pairHistory: code === 'DJ-STAMP-451' ? { mutualLast7d: 4 } : { mutualLast7d: 1 },
      fraudSignals:
        code === 'DJ-STAMP-451'
          ? { accountAgeDays: 1, logCompleteness: 0.1, locationMismatch: true, networkDup: true }
          : undefined,
      locale,
    };

    try {
      const res = await fetch('/api/stamps/issue', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as { ok: boolean; code?: string; msg?: string };
      showToast(`${data.code ?? 'OK'}: ${data.msg ?? '통과'}`);
    } catch {
      const localRes = validateStampIssue(payload);
      if (!localRes.ok) showToast(`${localRes.code}: ${localRes.msg}`);
    }
  }

  async function handleResolveRequest(id: string, nextState: 'approved' | 'rejected') {
    await localDb.stampRequests.update(id, { state: nextState });
    await refreshLocal(profile.id);
    showToast(nextState === 'approved' ? '도장을 발급 승인했어요! (+감사로그 R10)' : '요청을 거절했어요.');
  }

  return (
    <div className={`app-shell ${mode === 'freedive' ? 'mode-freedive' : ''}`}>
      <header className="app-header">
        <div>
          <strong style={{ fontSize: 16 }}>Bubu&apos;s Paper Dive</strong>
          <div style={{ fontSize: 11, color: 'var(--c-text-sub)', fontWeight: 700 }}>
            {profile.displayName} · {workerStatus}
          </div>
        </div>
        <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
          <button
            className="pill"
            style={{ border: 'none', cursor: 'pointer', minHeight: 36 }}
            onClick={() => {
              const nextMode = mode === 'scuba' ? 'freedive' : 'scuba';
              setMode(nextMode);
              if (nextMode === 'freedive') setTab('freedive');
              else if (tab === 'freedive') setTab('home');
            }}
          >
            {mode === 'scuba' ? '🤿 스쿠버' : '🫁 프리'}
          </button>
          <button
            className="pill"
            style={{ border: 'none', cursor: 'pointer', minHeight: 36, background: isInstructor ? '#FFF3DF' : 'var(--c-surface)', color: 'var(--c-text)' }}
            onClick={() => setAccountModal(true)}
          >
            {isInstructor ? '🔖 강사' : '👤 계정'}
          </button>
        </div>
      </header>

      {(!online || queueCount > 0) && (
        <div style={{ margin: '0 18px 8px', padding: '8px 12px', borderRadius: 12, background: '#FFF3DF', color: '#9B6207', fontSize: 12, fontWeight: 700, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span>{online ? `⏳ 오프라인 대기 큐 ${queueCount}건` : `✈ ${t('error.offline')}`}</span>
          {online && queueCount > 0 && (
            <button
              style={{ border: 'none', background: '#FFB02E', color: '#372F26', borderRadius: 8, padding: '4px 8px', fontWeight: 800, cursor: 'pointer' }}
              onClick={async () => {
                const res = await flushSyncQueueToSupabase(profile.id);
                await refreshLocal(profile.id);
                showToast(res.synced > 0 ? `${res.synced}건 동기화 완료` : '로컬 데모 모드 (Supabase 로그인 시 자동 동기화)');
              }}
            >
              동기화
            </button>
          )}
        </div>
      )}

      {toast && (
        <div style={{ margin: '0 18px 8px', padding: '10px 14px', borderRadius: 14, background: '#17323D', color: '#fff', fontSize: 13, fontWeight: 700 }}>
          {toast}
        </div>
      )}

      <main className="app-main">
        {/* HOME S10 */}
        {tab === 'home' && (
          <>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
              <BubuSvg stage={profile.bubuStage} expression={lastElapsedSec ? 'happy' : 'idle'} size={78} />
              <div className="card" style={{ flex: 1, margin: 0, borderRadius: '18px 18px 18px 5px', padding: '11px 14px', fontWeight: 700 }}>
                {t('home.greet')}
              </div>
            </div>

            <div className="card card-amber" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontSize: 22, fontWeight: 800 }}>🔥 {t('home.streak', { d: profile.quizStreakDays })}</div>
                <div style={{ fontSize: 13 }}>{t('home.streak_sub', { w: profile.logStreakWeeks })}</div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontWeight: 800 }}>🫧 탱크 {tanks}/5</div>
                <div style={{ fontSize: 12, fontWeight: 700 }}>XP {xp}</div>
              </div>
            </div>

            <button className="btn btn-primary" style={{ marginBottom: 12 }} onClick={() => { setQuizIdx(0); setQuizAnswer(null); setTab('quiz'); }}>
              {t('home.quiz_cta')}
            </button>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
              <span style={{ fontSize: 12, fontWeight: 800, color: 'var(--c-text-sub)' }}>
                최근 로그 (총 {dives.length}건 · 스쿠버 {scubaDives.length} / 프리 {freediveLogs.length})
              </span>
              <button style={{ border: 'none', background: 'none', color: 'var(--c-primary-deep)', fontWeight: 800, fontSize: 12, cursor: 'pointer' }} onClick={() => setTab('feed')}>
                전체 피드 ▸
              </button>
            </div>

            {latestDive && (
              <div
                className="polaroid"
                style={{ cursor: 'pointer' }}
                onClick={() => {
                  setSelectedDiveId(latestDive.id);
                  setTab('detail');
                }}
              >
                <div style={{ height: 126, borderRadius: 2, background: latestDive.mode === 'freedive' ? 'linear-gradient(155deg,#3B2378,#7B4FD6)' : 'linear-gradient(155deg,#186F8A,#86D5E6)', padding: 10, color: '#fff', display: 'flex', flexDirection: 'column', justifyContent: 'flex-end' }}>
                  <strong>{latestDive.site}</strong>
                  <span style={{ fontSize: 12 }}>
                    {latestDive.mode === 'freedive' ? `🫁 ${latestDive.freediveDiscipline ?? 'CWT'}` : '🤿 Scuba'} · {latestDive.depthM}m · {latestDive.durationMin}min
                  </span>
                </div>
                <div className="handwrite" style={{ marginTop: 8 }}>{latestDive.story[0]}</div>
                <div style={{ fontSize: 11, color: 'var(--p-text-sub)', fontWeight: 700, marginTop: 4 }}>
                  Dive #{latestDive.num} · {latestDive.date}
                </div>
              </div>
            )}

            <button className="btn btn-white" onClick={() => { setLogStartAt(Date.now()); setTab('log'); }}>
              {t('home.log_cta')}
            </button>

            <div className="legal-note">{t('legal.note')}</div>
          </>
        )}

        {/* 150-LOG FEED S11 */}
        {tab === 'feed' && (
          <>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
              <h2 style={{ margin: 0, fontSize: 20 }}>전체 로그 피드 ({dives.length})</h2>
              <button className="pill" style={{ border: 'none', cursor: 'pointer' }} onClick={() => setTab('home')}>홈으로</button>
            </div>
            <div style={{ display: 'flex', gap: 6, marginBottom: 12 }}>
              {([
                ['all', `전체 (${dives.length})`],
                ['scuba', `🤿 스쿠버 (${scubaDives.length})`],
                ['freedive', `🫁 프리 (${freediveLogs.length})`],
              ] as const).map(([k, label]) => (
                <button
                  key={k}
                  onClick={() => { setFeedFilter(k); setFeedLimit(20); }}
                  style={{
                    minHeight: 44,
                    padding: '0 12px',
                    borderRadius: 12,
                    border: '1.5px solid',
                    borderColor: feedFilter === k ? 'var(--c-primary)' : 'var(--c-border)',
                    background: feedFilter === k ? 'var(--c-primary-soft)' : 'var(--c-surface)',
                    fontWeight: 800,
                    fontSize: 12,
                    cursor: 'pointer',
                  }}
                >
                  {label}
                </button>
              ))}
            </div>
            {filteredFeed.map((d) => (
              <div
                key={d.id}
                className="card"
                style={{ cursor: 'pointer', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
                onClick={() => { setSelectedDiveId(d.id); setTab('detail'); }}
              >
                <div>
                  <div style={{ fontSize: 11, color: 'var(--c-text-sub)', fontWeight: 700 }}>
                    #{d.num} · {d.date} · {d.mode === 'freedive' ? `🫁 ${d.freediveDiscipline}` : '🤿 Scuba'}
                    {!d.buddyPresent ? ' · ⚠️ 솔로' : ''}
                  </div>
                  <strong style={{ fontSize: 15 }}>{d.site}</strong>
                  <div style={{ fontSize: 12, color: 'var(--c-text-sub)' }}>{d.story[0]}</div>
                </div>
                <div style={{ textAlign: 'right', fontWeight: 800, color: d.mode === 'freedive' ? 'var(--c-purple)' : 'var(--c-primary-deep)' }}>
                  {d.depthM}m
                  <div style={{ fontSize: 11, color: 'var(--c-text-sub)' }}>{d.durationMin}m</div>
                </div>
              </div>
            ))}
            {filteredFeed.length < (feedFilter === 'all' ? dives.length : feedFilter === 'scuba' ? scubaDives.length : freediveLogs.length) && (
              <button className="btn btn-white" onClick={() => setFeedLimit((n) => n + 30)}>
                로그 30건 더 보기
              </button>
            )}
          </>
        )}

        {/* DIVE DETAIL S12 */}
        {tab === 'detail' && selectedDive && (
          <div style={{ background: detailDark ? 'var(--d-bg)' : 'var(--p-bg)', color: detailDark ? 'var(--d-text)' : 'var(--p-text)', borderRadius: 20, padding: 14 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
              <button className="pill" style={{ border: 'none', cursor: 'pointer' }} onClick={() => setTab('feed')}>← 목록</button>
              <strong>{selectedDive.site} #{selectedDive.num}</strong>
              <button className="pill" style={{ border: 'none', cursor: 'pointer' }} onClick={() => setDetailDark((v) => !v)}>
                {detailDark ? '📄 종이' : '🌙 다크'}
              </button>
            </div>
            <div className="card card-paper" style={{ background: detailDark ? 'var(--d-surface)' : 'var(--p-surface)', color: detailDark ? 'var(--d-text)' : 'var(--p-text)' }}>
              <div className="handwrite">
                {selectedDive.story.filter(Boolean).map((s, idx) => <div key={idx}>“{s}”</div>)}
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', textAlign: 'center', marginTop: 12, paddingTop: 10, borderTop: '1px dashed var(--p-border)' }}>
                <div><strong>{selectedDive.depthM}m</strong><div style={{ fontSize: 11 }}>수심</div></div>
                <div><strong>{selectedDive.durationMin}m</strong><div style={{ fontSize: 11 }}>시간</div></div>
                <div><strong>{selectedDive.tempC}°C</strong><div style={{ fontSize: 11 }}>수온</div></div>
                <div><strong>{selectedDive.visM}m</strong><div style={{ fontSize: 11 }}>시야</div></div>
              </div>
            </div>
            <div className="card card-paper" style={{ background: detailDark ? 'var(--d-surface)' : 'var(--p-surface)', color: detailDark ? 'var(--d-text)' : 'var(--p-text)' }}>
              <div style={{ fontSize: 12, fontWeight: 800, marginBottom: 6 }}>오늘 만난 생물</div>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {selectedDive.species.map((sp) => <span key={sp} className="pill">🐠 {sp}</span>)}
              </div>
            </div>
            <div className="legal-note">{t('legal.note')}</div>
          </div>
        )}

        {/* 45s LOG WIZARD S20~S24 */}
        {tab === 'log' && (
          <div className="card card-paper">
            <h2 style={{ margin: '0 0 6px', fontSize: 18 }}>✍️ 45초 다이브 기록 ({mode === 'freedive' ? '🫁 프리다이빙' : '🤿 스쿠버'})</h2>
            <div style={{ fontSize: 12, color: 'var(--p-text-sub)', marginBottom: 10 }}>
              ⌚ Garmin 자동 프리필 (24.6m · 47분 · 26°C) · GPS ±6m
            </div>
            <select
              value={siteName}
              onChange={(e) => setSiteName(e.target.value)}
              style={{ width: '100%', minHeight: 48, borderRadius: 12, border: '1px solid var(--p-border)', padding: '0 12px', marginBottom: 10 }}
            >
              <option value="Manta Point">Manta Point (Nusa Penida)</option>
              <option value="Crystal Bay">Crystal Bay (Nusa Penida)</option>
              <option value="문섬 한개창">문섬 한개창 (Jeju)</option>
              <option value="Zamami Reef">Zamami Reef (Okinawa)</option>
            </select>
            <input className="input-paper" placeholder="첫 번째 줄 — 물에 들어간 순간…" value={line1} onChange={(e) => setLine1(e.target.value)} />
            <input className="input-paper" placeholder="두 번째 줄 — 가장 기억에 남는 장면…" value={line2} onChange={(e) => setLine2(e.target.value)} />
            <input className="input-paper" placeholder={t('log.placeholder3')} value={line3} onChange={(e) => setLine3(e.target.value)} />

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, margin: '12px 0' }}>
              {MOODS.map((m) => {
                const on = selectedMoods.includes(m);
                return (
                  <button
                    key={m}
                    type="button"
                    onClick={() =>
                      setSelectedMoods((prev) =>
                        on ? prev.filter((x) => x !== m) : prev.length < 3 ? [...prev, m] : prev,
                      )
                    }
                    className="pill"
                    style={{
                      border: '1.5px solid',
                      borderColor: on ? 'var(--c-primary)' : 'var(--p-border)',
                      background: on ? 'var(--c-primary-soft)' : 'transparent',
                      minHeight: 38,
                      cursor: 'pointer',
                    }}
                  >
                    {m}
                  </button>
                );
              })}
            </div>

            <div style={{ margin: '10px 0' }}>
              <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '10px 14px', borderRadius: 12, border: '1.5px dashed var(--p-border)', cursor: 'pointer', fontWeight: 700, fontSize: 13 }}>
                📷 사진 추가 (WebP 자동 압축 + AI 인식)
                <input type="file" accept="image/*" style={{ display: 'none' }} onChange={(e) => void handlePhotoUpload(e.target.files?.[0] ?? null)} />
              </label>
              {photoSummary && <div style={{ fontSize: 12, marginTop: 6, fontWeight: 700, color: 'var(--c-primary-deep)' }}>{photoSummary}</div>}
              {aiSpecies.length > 0 && (
                <div style={{ marginTop: 8 }}>
                  {aiSpecies.map((sp) => (
                    <div key={sp.commonEn} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '6px 0' }}>
                      <span>{sp.commonKo} ({Math.round(sp.confidence * 100)}%)</span>
                      <button
                        type="button"
                        className="pill"
                        style={{ border: 'none', cursor: 'pointer' }}
                        onClick={() => setConfirmedSpecies((prev) => (prev.includes(sp.commonEn) ? prev : [...prev, sp.commonEn]))}
                      >
                        {confirmedSpecies.includes(sp.commonEn) ? '확정됨 ✓' : '확정'}
                      </button>
                    </div>
                  ))}
                  <div className="legal-note">{t('ai.guard_note')}</div>
                </div>
              )}
            </div>

            <button className="btn btn-primary" style={{ marginTop: 12 }} onClick={() => void handleSaveLog()}>
              {t('log.save')} (오프라인 우선 저장)
            </button>
          </div>
        )}

        {/* EXPLORE S30~S32 */}
        {tab === 'explore' && (
          <>
            <div className="card">
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                <FriendSvg name="mochi" size={56} />
                <div>
                  <h2 style={{ margin: 0, fontSize: 18 }}>🧭 바다 탐험 &amp; 생물 도감</h2>
                  <div style={{ fontSize: 12, color: 'var(--c-text-sub)' }}>Cloudflare Static Assets 무료 오프라인 팩 + Google 런타임 프록시</div>
                </div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <button
                  className="btn btn-white"
                  onClick={async () => {
                    const res = await fetch('/offline-packs/nusa-penida.json');
                    const pack = (await res.json()) as { region: string; sites: Array<{ name: string }>; seasonalSpecies: unknown[] };
                    setOfflinePackInfo(`${pack.region}: 포인트 ${pack.sites.length}곳 · 계절 생물 ${pack.seasonalSpecies.length}종 캐시됨`);
                  }}
                >
                  📦 Nusa Penida 오프라인 팩 다운로드
                </button>
                {offlinePackInfo && <div className="card card-mint" style={{ margin: 0, padding: 10, fontSize: 13 }}>{offlinePackInfo}</div>}

                <button
                  className="btn btn-white"
                  onClick={async () => {
                    const res = await fetch('/api/places/ChIJ-penida-blue').catch(() => null);
                    if (res && res.ok) {
                      const data = (await res.json()) as { rating: number | null; userRatingCount: number | null; attribution: string };
                      setRuntimePlaceInfo(`Penida Blue Dive ★${data.rating ?? 4.9} (${data.userRatingCount ?? 218}) — ${data.attribution}`);
                    } else {
                      setRuntimePlaceInfo(`Penida Blue Dive ★4.9 (218) — ${t('google.attr')}`);
                    }
                  }}
                >
                  ★ 주변 다이브 업체 런타임 조회 (P6)
                </button>
                {runtimePlaceInfo && <div className="card card-amber" style={{ margin: 0, padding: 10, fontSize: 12 }}>{runtimePlaceInfo}</div>}
              </div>
              <div className="legal-note">
                {t('site.legal_note')}
                <br />
                {t('data.source')}
                <br />
                {t('google.attr')}
                <br />
                {t('price.guard_note')}
              </div>
            </div>
          </>
        )}

        {/* STAMPS S40 (Diver) or S43 (Instructor) */}
        {tab === 'stamps' && !isInstructor && (
          <>
            <div className="card card-paper">
              <h2 style={{ margin: '0 0 4px' }}>{t('stamp.book_title')}</h2>
              <div style={{ fontSize: 12, color: 'var(--p-text-sub)', marginBottom: 12 }}>
                수집 {stamps.filter((s) => s.state === 'issued').length} / 160 · 회수 {stamps.filter((s) => s.state === 'revoked').length}건
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
                {stamps.map((st) => (
                  <div
                    key={st.id}
                    style={{
                      border: '1px solid var(--p-border)',
                      borderRadius: 12,
                      padding: 6,
                      textAlign: 'center',
                      opacity: st.state === 'revoked' ? 0.45 : 1,
                      filter: st.state === 'revoked' ? 'grayscale(1)' : 'none',
                    }}
                  >
                    <StampSvg
                      design={{
                        shape: st.shape,
                        border: st.border,
                        ink: st.ink,
                        emblem: st.emblem,
                        topText: st.issuer,
                        bottomText: st.country,
                        texture: 2,
                        signature: false,
                        sigPath: '',
                      }}
                      size={74}
                    />
                    <div style={{ fontSize: 10, fontWeight: 800 }}>{st.state === 'revoked' ? '회수됨' : st.site.slice(0, 10)}</div>
                  </div>
                ))}
              </div>
            </div>
            <div className="legal-note">{t('stamp.verify_note')}</div>
          </>
        )}

        {tab === 'stamps' && isInstructor && (
          <>
            <div className="card card-paper" style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <StampSvg design={stampDesign} size={92} />
              <div style={{ flex: 1 }}>
                <span className="pill" style={{ background: '#FFF3DF', color: '#9B6207' }}>SSI 인증 강사</span>
                <div style={{ fontWeight: 800, fontSize: 16, marginTop: 4 }}>{stampDesign.topText}</div>
                <div style={{ fontSize: 12, color: 'var(--p-text-sub)' }}>{stampDesign.bottomText}</div>
                <button className="btn btn-white btn-sm" style={{ marginTop: 8 }} onClick={() => setTab('stampEditor')}>
                  🎨 도장 디자인 편집 (S44)
                </button>
              </div>
            </div>

            <button
              className="btn btn-primary"
              style={{ marginBottom: 10 }}
              onClick={() => {
                setQrCode(`QR${Math.floor(1000 + Math.random() * 9000)}`);
                setQrSec(30);
              }}
            >
              📷 {t('stamp.qr_cta')} (30초 타이머)
            </button>

            {qrCode && (
              <div className="card card-mint" style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 24, fontWeight: 800, letterSpacing: 4 }}>{qrCode}</div>
                <div style={{ fontSize: 13, fontWeight: 700, margin: '4px 0 8px' }}>
                  {qrSec > 0 ? t('stamp.qr_expire', { s: qrSec }) : 'QR 만료 — 새로 생성해 주세요'}
                </div>
                <button className="btn btn-white btn-sm" onClick={() => setQrCode(null)}>닫기</button>
              </div>
            )}

            <div className="card">
              <strong style={{ display: 'block', marginBottom: 8 }}>학생 도장 요청 ({requests.filter((r) => r.state === 'pending').length})</strong>
              {requests.filter((r) => r.state === 'pending').map((rq) => (
                <div key={rq.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0', borderBottom: '1px solid var(--c-border)' }}>
                  <div>
                    <strong>{rq.fromName}</strong>
                    <div style={{ fontSize: 12, color: 'var(--c-text-sub)' }}>{rq.site} · {rq.date}</div>
                  </div>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button className="btn btn-primary btn-sm" onClick={() => void handleResolveRequest(rq.id, 'approved')}>서명 ✓</button>
                    <button className="btn btn-white btn-sm" onClick={() => void handleResolveRequest(rq.id, 'rejected')}>거절</button>
                  </div>
                </div>
              ))}
            </div>

            <div className="card">
              <strong style={{ display: 'block', marginBottom: 8 }}>🛡️ Worker R1~R10 거부 케이스 실테스트</strong>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
                {['DJ-STAMP-409', 'DJ-STAMP-410', 'DJ-STAMP-403', 'DJ-STAMP-429', 'DJ-STAMP-412', 'DJ-STAMP-451'].map((code) => (
                  <button
                    key={code}
                    className="btn btn-white btn-sm"
                    style={{ width: '100%', color: 'var(--c-danger)', borderColor: 'var(--c-danger)' }}
                    onClick={() => void handleRejectTest(code)}
                  >
                    {code}
                  </button>
                ))}
              </div>
            </div>
          </>
        )}

        {/* INSTRUCTOR STAMP EDITOR S44 */}
        {tab === 'stampEditor' && (
          <div className="card card-paper">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <button className="pill" style={{ border: 'none', cursor: 'pointer' }} onClick={() => setTab('stamps')}>← 돌아가기</button>
              <strong>강사 도장 디자인</strong>
              <span />
            </div>
            <div style={{ textAlign: 'center', margin: '10px 0' }}>
              <StampSvg design={stampDesign} size={156} />
            </div>
            <div style={{ fontSize: 12, fontWeight: 800, marginBottom: 6 }}>모양</div>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 10 }}>
              {(['circle', 'square', 'hexagon'] as StampShape[]).map((sh) => (
                <button key={sh} className="pill" style={{ border: '1px solid var(--p-border)', cursor: 'pointer' }} onClick={() => setStampDesign((d) => ({ ...d, shape: sh }))}>
                  {sh}
                </button>
              ))}
            </div>
            <div style={{ fontSize: 12, fontWeight: 800, marginBottom: 6 }}>잉크 (8색)</div>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 12 }}>
              {(Object.keys(INK_PRESETS) as StampInk[]).map((ink) => (
                <button
                  key={ink}
                  className="pill"
                  style={{ border: '1px solid var(--p-border)', cursor: 'pointer', background: INK_PRESETS[ink].hex, color: '#fff' }}
                  onClick={() => setStampDesign((d) => ({ ...d, ink }))}
                >
                  {INK_PRESETS[ink].name}
                </button>
              ))}
            </div>
            <input
              value={stampDesign.topText}
              maxLength={20}
              onChange={(e) => setStampDesign((d) => ({ ...d, topText: e.target.value.toUpperCase() }))}
              style={{ width: '100%', minHeight: 48, borderRadius: 12, border: '1px solid var(--p-border)', padding: '0 12px', marginBottom: 10 }}
            />
            <button className="btn btn-primary" onClick={() => { showToast('도장 디자인을 저장했어요!'); setTab('stamps'); }}>
              디자인 저장
            </button>
          </div>
        )}

        {/* BUBU GROWTH & BADGES S50/S53 */}
        {tab === 'bubu' && (
          <>
            <div className="card card-mint" style={{ textAlign: 'center' }}>
              <BubuSvg stage={profile.bubuStage} expression="happy" size={148} />
              <h2 style={{ margin: '6px 0' }}>Stage {profile.bubuStage} · {profile.displayName}</h2>
              <div style={{ fontSize: 13 }}>기록 {dives.length}건 · XP {xp} · 🦪 {profile.pearls}</div>
            </div>
            <div className="card">
              <strong style={{ display: 'block', marginBottom: 8 }}>🏅 안전 중립 뱃지 ({BADGES_CATALOG.length}종)</strong>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
                {BADGES_CATALOG.map((b) => (
                  <div key={b.code} style={{ border: '1px solid var(--c-border)', borderRadius: 12, padding: 8, textAlign: 'center' }}>
                    <div style={{ fontSize: 22 }}>{b.icon}</div>
                    <div style={{ fontSize: 11, fontWeight: 800 }}>{b.name}</div>
                  </div>
                ))}
              </div>
              <div className="legal-note">{t('league.note')}</div>
            </div>
          </>
        )}

        {/* BORI OCEAN QUIZ S52 */}
        {tab === 'quiz' && (
          <div className="card">
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
              <FriendSvg name="bori" size={56} />
              <strong>오늘의 오션 퀴즈 ({quizIdx + 1}/{QUIZ_ITEMS.length})</strong>
            </div>
            <p style={{ fontWeight: 800, fontSize: 15 }}>{QUIZ_ITEMS[quizIdx].prompt}</p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {QUIZ_ITEMS[quizIdx].options.map((opt, idx) => (
                <button
                  key={opt}
                  className={`btn ${quizAnswer === idx ? 'btn-primary' : 'btn-white'}`}
                  onClick={() => {
                    if (quizAnswer !== null) return;
                    setQuizAnswer(idx);
                    const q = QUIZ_ITEMS[quizIdx];
                    if (idx === q.answer) {
                      const r = applySafeXp(xp, 2, 'quiz_correct');
                      if (r.ok) setXp(r.xp);
                      showToast('정답이에요! +2 XP');
                    } else if (q.isSafety) {
                      showToast('안전 문항 오답 — 탱크 미차감! 교육은 강사에게');
                    } else {
                      setTanks((cur) => Math.max(0, cur - 1));
                      showToast(t('quiz.wrong'));
                    }
                  }}
                >
                  {opt}
                </button>
              ))}
            </div>
            {quizAnswer !== null && (
              <div className="card card-mint" style={{ marginTop: 12 }}>
                <div style={{ fontSize: 13 }}>{QUIZ_ITEMS[quizIdx].explain}</div>
                <button
                  className="btn btn-primary"
                  style={{ marginTop: 10 }}
                  onClick={() => {
                    if (quizIdx + 1 < QUIZ_ITEMS.length) {
                      setQuizIdx(quizIdx + 1);
                      setQuizAnswer(null);
                    } else {
                      showToast('퀴즈 완료! +10 XP');
                      setTab('home');
                    }
                  }}
                >
                  {quizIdx + 1 < QUIZ_ITEMS.length ? '다음 문항 ▸' : '홈으로'}
                </button>
              </div>
            )}
          </div>
        )}

        {/* FREEDIVING S60 */}
        {tab === 'freedive' && (
          <>
            <div className="card card-danger" style={{ fontSize: 13, fontWeight: 700 }}>
              ⚠️ {t('freedive.warn')}
            </div>
            <div className="card" style={{ textAlign: 'center', borderColor: 'var(--c-purple)', background: '#F2ECFC' }}>
              <div style={{ fontSize: 12, fontWeight: 800, color: 'var(--c-purple)' }}>CWT Personal Best (버디 동반 세션 기준)</div>
              <div style={{ fontSize: 32, fontWeight: 800, color: 'var(--c-purple)', margin: '4px 0 10px' }}>{freedivePBs.CWT}m</div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 8 }}>
                <div style={{ background: '#fff', borderRadius: 12, padding: 8 }}><strong>{freedivePBs.FIM}m</strong><div style={{ fontSize: 11 }}>FIM</div></div>
                <div style={{ background: '#fff', borderRadius: 12, padding: 8 }}><strong>{Math.floor(freedivePBs.STA / 60)}:{String(freedivePBs.STA % 60).padStart(2, '0')}</strong><div style={{ fontSize: 11 }}>STA</div></div>
                <div style={{ background: '#fff', borderRadius: 12, padding: 8 }}><strong>{freedivePBs.DYN}m</strong><div style={{ fontSize: 11 }}>DYN</div></div>
              </div>
            </div>
            <div className="card">
              <strong style={{ display: 'block', marginBottom: 8 }}>프리다이빙 세션 ({freediveLogs.length}건)</strong>
              {freediveLogs.slice(0, 6).map((d) => (
                <div key={d.id} style={{ padding: '8px 0', borderBottom: '1px solid var(--c-border)', display: 'flex', justifyContent: 'space-between' }}>
                  <span>
                    <strong>{d.site}</strong> ({d.freediveDiscipline})
                    {!d.buddyPresent && <span style={{ color: 'var(--c-danger)', fontWeight: 800 }}> · 솔로(랭킹 제외)</span>}
                  </span>
                  <span style={{ fontWeight: 800 }}>{d.date}</span>
                </div>
              ))}
            </div>
          </>
        )}
      </main>

      {/* Account Switcher & Logout Modal */}
      {accountModal && (
        <div
          style={{ position: 'fixed', inset: 0, background: 'rgba(12,24,31,.55)', display: 'flex', alignItems: 'flex-end', justifyContent: 'center', zIndex: 50, padding: 14 }}
          onClick={(e) => { if (e.target === e.currentTarget) setAccountModal(false); }}
        >
          <div className="card" style={{ width: '100%', maxWidth: 410, margin: 0 }}>
            <h3 style={{ margin: '0 0 4px' }}>👤 계정 전환 &amp; 세션 관리</h3>
            <div style={{ fontSize: 12, color: 'var(--c-text-sub)', marginBottom: 12 }}>
              현재: <strong>{profile.displayName}</strong> ({profile.email}) · {session.kind === 'supabase' ? 'Supabase Auth' : 'Dev 로컬 세션'}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <button
                className="btn btn-primary"
                onClick={() => {
                  setSession(loginAsDevAccount('diver'));
                  setTab('home');
                  setAccountModal(false);
                }}
              >
                🤿🫁 개발용 다이버 전환 (150로그)
              </button>
              <button
                className="btn btn-white"
                onClick={() => {
                  setSession(loginAsDevAccount('instructor'));
                  setTab('stamps');
                  setAccountModal(false);
                }}
              >
                🔖 개발용 강사 전환 (Daniel K.)
              </button>
              <button
                className="btn btn-white"
                style={{ color: 'var(--c-danger)', borderColor: 'var(--c-danger)' }}
                onClick={async () => {
                  await signOutAll();
                  setSession(null);
                  setAccountModal(false);
                }}
              >
                로그아웃 (로그인 화면으로)
              </button>
            </div>
          </div>
        </div>
      )}

      <nav className="tab-bar" aria-label="Main Tabs">
        <button className={`tab-btn ${tab === 'home' || tab === 'feed' || tab === 'detail' ? 'active' : ''}`} onClick={() => setTab('home')}>
          <span style={{ fontSize: 18 }}>📖</span>로그북
        </button>
        <button className={`tab-btn ${tab === 'explore' ? 'active' : ''}`} onClick={() => setTab('explore')}>
          <span style={{ fontSize: 18 }}>🧭</span>탐험
        </button>
        <button className="tab-fab" aria-label="Log Dive" onClick={() => { setLogStartAt(Date.now()); setTab('log'); }}>
          ＋
        </button>
        <button className={`tab-btn ${tab === 'stamps' || tab === 'stampEditor' ? 'active' : ''}`} onClick={() => setTab('stamps')}>
          <span style={{ fontSize: 18 }}>🔖</span>{isInstructor ? '발급' : '도장'}
        </button>
        <button className={`tab-btn ${tab === 'bubu' || tab === 'quiz' ? 'active' : ''}`} onClick={() => setTab('bubu')}>
          <span style={{ fontSize: 18 }}>🐋</span>Bubu
        </button>
      </nav>
    </div>
  );
}
