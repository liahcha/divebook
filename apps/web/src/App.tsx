import { useEffect, useMemo, useState } from 'react';
import {
  applySafeXp,
  BADGES_CATALOG,
  computeSacRateLMin,
  DEFAULT_USER_DIVE_SETTINGS,
  DEV_INSTRUCTOR_STAMP_DESIGN,
  formatCopy,
  INK_PRESETS,
  translateUi,
  validateStampIssue,
  type DevAccountProfile,
  type DiveMode,
  type DiveRecord,
  type GlobalDiveSite,
  type Locale,
  type StampDesign,
  type StampInk,
  type StampRecord,
  type StampRequestRecord,
  type StampShape,
  type UserDiveSettings,
  type WorldDiveRegion,
} from '@divebook/domain';
import { AppIcon } from './components/AppIcon';
import { BadgeIcon } from './components/BadgeIcon';
import { BubuSvg, FriendSvg } from './components/BubuSvg';
import { DepthProfileChart } from './components/DepthProfileChart';
import { StampSvg } from './components/StampSvg';
import { LoginScreen } from './features/auth/LoginScreen';
import { InstaFeedScreen } from './features/logbook/InstaFeedScreen';
import { ScubaLogComposer } from './features/logbook/ScubaLogComposer';
import { TourViews } from './features/logbook/TourViews';
import { ResortPartnerScreen } from './features/resort/ResortPartnerScreen';
import { SettingsScreen } from './features/settings/SettingsScreen';
import { WorldScratchMapScreen } from './features/world/WorldScratchMapScreen';
import {
  loadStoredSession,
  loginAsDevAccount,
  saveCustomProfile,
  saveStoredSession,
  signOutAll,
  type ActiveSession,
} from './lib/auth';
import {
  ensureDevSeedLoaded,
  flushSyncQueueToSupabase,
  localDb,
} from './lib/db-local';
import type { ImportedComputerDive } from './lib/dive-computer';
import { isSupabaseConfigured } from './lib/supabase';
import { loadUserDiveSettings, saveUserDiveSettings } from './lib/user-settings';

type TabKey =
  | 'feed'
  | 'world'
  | 'tours'
  | 'detail'
  | 'log'
  | 'stamps'
  | 'stampEditor'
  | 'bubu'
  | 'quiz'
  | 'freedive'
  | 'settings';

const LOCALE_STORAGE_KEY = 'divebook_locale_v1';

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
  const [locale, setLocale] = useState<Locale>(() => {
    try {
      return localStorage.getItem(LOCALE_STORAGE_KEY) ?? 'ko';
    } catch {
      return 'ko';
    }
  });
  const [tab, setTab] = useState<TabKey>('feed');
  const [mode, setMode] = useState<DiveMode>('scuba');
  const [detailDark, setDetailDark] = useState(false);
  const [online, setOnline] = useState<boolean>(typeof navigator !== 'undefined' ? navigator.onLine : true);
  const [dives, setDives] = useState<DiveRecord[]>([]);
  const [stamps, setStamps] = useState<StampRecord[]>([]);
  const [requests, setRequests] = useState<StampRequestRecord[]>([]);
  const [queueCount, setQueueCount] = useState(0);
  const [selectedDiveId, setSelectedDiveId] = useState<string | null>(null);
  const [selectedTourId, setSelectedTourId] = useState<string | null>(null);
  const [accountModal, setAccountModal] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [workerStatus, setWorkerStatus] = useState<string>('Edge');
  const [xp, setXp] = useState(4820);
  const [tanks, setTanks] = useState(5);

  const [settings, setSettings] = useState<UserDiveSettings>(() => structuredClone(DEFAULT_USER_DIVE_SETTINGS));
  const [composerContext, setComposerContext] = useState<{
    tourId?: string;
    tourName?: string;
    site?: string;
    region?: string;
    country?: string;
    prevDive?: DiveRecord;
  }>({});
  const [pendingComputerImport, setPendingComputerImport] = useState<ImportedComputerDive | null>(null);

  const [badgeFilter, setBadgeFilter] = useState<string>('all');
  const [stampDesign, setStampDesign] = useState<StampDesign>(DEV_INSTRUCTOR_STAMP_DESIGN);
  const [qrCode, setQrCode] = useState<string | null>(null);
  const [qrSec, setQrSec] = useState(0);
  const [quizIdx, setQuizIdx] = useState(0);
  const [quizAnswer, setQuizAnswer] = useState<number | null>(null);

  const t = (key: string, vars?: Record<string, string | number>) => formatCopy(locale, key, vars);
  const ui = (key: string, vars?: Record<string, string | number>) => translateUi(locale, key, vars);

  function handleChangeLocale(nextLang: string) {
    setLocale(nextLang);
    try {
      localStorage.setItem(LOCALE_STORAGE_KEY, nextLang);
    } catch {}
  }

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast((cur) => (cur === msg ? null : cur)), 3200);
  };

  async function refreshLocal(activeProfileId: string) {
    await ensureDevSeedLoaded();
    const [dList, sList, rList, qLen] = await Promise.all([
      localDb.dives.where('ownerId').equals(activeProfileId).sortBy('timestampMs'),
      localDb.stamps.where('ownerId').equals(activeProfileId).toArray(),
      localDb.stampRequests.toArray(),
      localDb.syncQueue.count(),
    ]);
    const sorted = [...dList].reverse();
    setDives(sorted);
    setStamps(sList);
    setRequests(rList);
    setQueueCount(qLen);
    if (sorted.length > 0 && !selectedDiveId) {
      setSelectedDiveId(sorted[0].id);
    }
  }

  useEffect(() => {
    const onOnline = () => setOnline(true);
    const onOffline = () => setOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);

    fetch('/api/health')
      .then((r) => (r.ok ? r.json() : null))
      .then((data: { status?: string } | null) => {
        setWorkerStatus(data?.status === 'ok' ? 'Worker OK' : 'Local');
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
    setSettings(loadUserDiveSettings(session.profile.id));
    setSelectedDiveId(null);
    void refreshLocal(session.profile.id);
  }, [session?.profile.id]);

  useEffect(() => {
    if (!qrCode || qrSec <= 0) return;
    const timer = setInterval(() => setQrSec((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(timer);
  }, [qrCode, qrSec]);

  const freediveLogs = useMemo(() => dives.filter((d) => d.mode === 'freedive'), [dives]);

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

  const earnedBadgeCodes = useMemo(() => {
    const set = new Set<string>(['first_dive', 'quiz_streak_7', 'streak_log_4w', 'cleanup_1']);
    if (dives.length >= 10) set.add('dives_10');
    if (dives.length >= 50) set.add('dives_50');
    if (dives.length >= 100) set.add('dives_100');
    if (dives.some((d) => d.species.includes('Reef manta ray'))) set.add('big5_manta');
    if (dives.some((d) => d.species.includes('Green turtle'))) set.add('big5_turtle');
    if (dives.some((d) => d.species.includes('Oceanic sunfish'))) set.add('big5_mola');
    if (stamps.length >= 1) set.add('stamp_first');
    if (new Set(stamps.map((s) => s.country)).size >= 3) set.add('stamp_countries_3');
    if (dives.length >= 10) set.add('story_10');
    if (new Set(dives.map((d) => d.tourId)).size >= 3) set.add('liveaboard_first');
    return set;
  }, [dives, stamps]);

  if (!session) {
    return (
      <LoginScreen
        locale={locale}
        onChangeLocale={handleChangeLocale}
        onLoggedIn={(newSession) => {
          setSession(newSession);
          setTab(newSession.profile.role === 'diver' ? 'feed' : 'stamps');
        }}
      />
    );
  }

  const profile = session.profile;
  const isInstructor = profile.role === 'instructor';
  const isResort = profile.role === 'resort';
  const selectedDive = dives.find((d) => d.id === selectedDiveId) ?? dives[0];

  function handleUpdateProfile(nextProfile: DevAccountProfile) {
    if (!session) return;
    const nextSession: ActiveSession = { ...session, profile: nextProfile };
    saveCustomProfile(nextProfile);
    saveStoredSession(nextSession);
    setSession(nextSession);
  }

  async function handleSaveDive(
    payload: Omit<DiveRecord, 'id' | 'ownerId' | 'offlineClientId' | 'num' | 'synced'>,
    elapsedSec: number,
  ) {
    if (!session) return;
    const now = Date.now();
    const nextNum = (dives[0]?.num ?? 150) + 1;
    const offlineClientId = crypto.randomUUID();
    const record: DiveRecord = {
      ...payload,
      id: `d${nextNum}-${now}`,
      ownerId: session.profile.id,
      offlineClientId,
      num: nextNum,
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

    if (online && isSupabaseConfigured && session.kind === 'supabase') {
      await flushSyncQueueToSupabase(session.profile.id);
    }

    await refreshLocal(session.profile.id);
    setSelectedDiveId(record.id);
    setComposerContext({});
    showToast(`${t('log.saved')} (${elapsedSec}초 · #${nextNum})`);
    setTab('feed');
  }

  async function handleToggleLike(diveId: string) {
    const target = dives.find((d) => d.id === diveId);
    if (!target) return;
    await localDb.dives.update(diveId, { liked: !target.liked });
    setDives((prev) => prev.map((d) => (d.id === diveId ? { ...d, liked: !d.liked } : d)));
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

  const visibleBadges =
    badgeFilter === 'all' ? BADGES_CATALOG : BADGES_CATALOG.filter((b) => b.cat === badgeFilter);

  const selectedSac =
    selectedDive && selectedDive.mode === 'scuba'
      ? computeSacRateLMin({
          startBar: selectedDive.startBar ?? 200,
          endBar: selectedDive.endBar ?? 55,
          tankLiters: 12,
          avgDepthM: selectedDive.avgDepthM ?? selectedDive.depthM * 0.65,
          durationMin: selectedDive.durationMin,
        })
      : null;

  return (
    <div className={`app-shell ${mode === 'freedive' ? 'mode-freedive' : ''}`}>
      <header className="app-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
          <button
            type="button"
            onClick={() => setTab('settings')}
            style={{ border: 'none', background: 'none', padding: 0, cursor: 'pointer' }}
            aria-label="프로필 설정"
          >
            {profile.avatarUrl ? (
              <img src={profile.avatarUrl} alt={profile.displayName} style={{ width: 38, height: 38, borderRadius: '50%', objectFit: 'cover', border: '2px solid var(--c-primary)' }} />
            ) : (
              <div style={{ width: 38, height: 38, borderRadius: '50%', background: 'var(--c-primary-soft)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <AppIcon name="bubu" size={24} />
              </div>
            )}
          </button>
          <div>
            <strong style={{ fontSize: 15, display: 'block', lineHeight: '18px' }}>Bubu&apos;s Paper Dive</strong>
            <div style={{ fontSize: 11, color: 'var(--c-text-sub)', fontWeight: 700 }}>
              {profile.agency} {profile.level} · {settings.computer.connected ? settings.computer.modelName : workerStatus}
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 5, alignItems: 'center' }}>
          <button
            className="pill"
            style={{ border: 'none', cursor: 'pointer', minHeight: 36, padding: '0 9px' }}
            onClick={() => {
              const nextMode = mode === 'scuba' ? 'freedive' : 'scuba';
              setMode(nextMode);
              if (nextMode === 'freedive') setTab('freedive');
              else if (tab === 'freedive') setTab('feed');
            }}
          >
            <AppIcon name={mode === 'scuba' ? 'scuba' : 'freedive'} size={15} />
            <span>{mode === 'scuba' ? '스쿠버' : '프리'}</span>
          </button>
          <button
            className="pill"
            style={{ border: 'none', cursor: 'pointer', minHeight: 36, padding: '0 9px', background: tab === 'settings' ? 'var(--c-primary)' : 'var(--c-surface)', color: tab === 'settings' ? '#fff' : 'var(--c-text)' }}
            onClick={() => setTab('settings')}
            aria-label="설정"
          >
            <AppIcon name="settings" size={16} color={tab === 'settings' ? '#fff' : 'currentColor'} />
          </button>
          <button
            className="pill"
            style={{ border: 'none', cursor: 'pointer', minHeight: 36, padding: '0 9px', background: isInstructor || isResort ? '#FFF3DF' : 'var(--c-surface)', color: 'var(--c-text)' }}
            onClick={() => setAccountModal(true)}
            aria-label="계정 전환"
          >
            <AppIcon name={isResort ? 'resort' : isInstructor ? 'stamp' : 'user'} size={16} />
          </button>
        </div>
      </header>

      {(!online || queueCount > 0) && (
        <div style={{ margin: '0 18px 8px', padding: '8px 12px', borderRadius: 12, background: '#FFF3DF', color: '#9B6207', fontSize: 12, fontWeight: 700, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span>{online ? `오프라인 대기 큐 ${queueCount}건` : t('error.offline')}</span>
          {online && queueCount > 0 && (
            <button
              style={{ border: 'none', background: '#FFB02E', color: '#372F26', borderRadius: 8, padding: '4px 8px', fontWeight: 800, cursor: 'pointer' }}
              onClick={async () => {
                const res = await flushSyncQueueToSupabase(profile.id);
                await refreshLocal(profile.id);
                showToast(res.synced > 0 ? `${res.synced}건 동기화 완료` : '로컬 오프라인 저장 상태 (Supabase 계정 로그인 시 동기화)');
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
        {/* 1. LOGBOOK FEED */}
        {tab === 'feed' && (
          <>
            <div className="card card-mint" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, padding: '10px 12px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <BubuSvg stage={profile.bubuStage} expression="happy" size={48} />
                <div>
                  <div style={{ fontSize: 13, fontWeight: 800, display: 'flex', alignItems: 'center', gap: 4 }}>
                    <AppIcon name="flame" size={14} color="#D98E1B" />
                    <span>{profile.quizStreakDays}일 · 로그 {dives.length}건</span>
                  </div>
                  <div style={{ fontSize: 11, color: 'var(--c-text-sub)', fontWeight: 700 }}>
                    {settings.defaults.suit} · {settings.defaults.gasMix} · {settings.defaults.weightKg}kg
                  </div>
                </div>
              </div>
              <button
                type="button"
                className="pill"
                style={{ border: 'none', cursor: 'pointer', minHeight: 36, background: '#14C7AB', color: '#fff' }}
                onClick={() => { setQuizIdx(0); setQuizAnswer(null); setTab('quiz'); }}
              >
                <AppIcon name="quiz" size={14} color="#fff" />
                <span>퀴즈</span>
              </button>
            </div>

            <InstaFeedScreen
              dives={dives}
              handle={profile.handle}
              avatarUrl={profile.avatarUrl}
              locale={locale}
              onSelectDive={(id) => { setSelectedDiveId(id); setTab('detail'); }}
              onToggleLike={(id) => void handleToggleLike(id)}
              onOpenTour={(tId) => { setSelectedTourId(tId); setTab('tours'); }}
              onOpenToursTab={() => { setSelectedTourId(null); setTab('tours'); }}
            />
          </>
        )}

        {/* 2. WORLD SCRATCH MAP & GLOBAL RESORT/ECOSYSTEM ATLAS */}
        {tab === 'world' && (
          <WorldScratchMapScreen
            userId={profile.id}
            locale={locale}
            dives={dives}
            onStartLogAtSite={(r: WorldDiveRegion, s: GlobalDiveSite) => {
              setComposerContext({
                site: s.name,
                region: r.nameEn,
                country: r.countryCode,
                tourName: `${new Date().toISOString().slice(0, 7)} ${r.nameKo} 투어`,
              });
              setTab('log');
            }}
            onToast={showToast}
          />
        )}

        {/* 3. TOURS GROUPED VIEW */}
        {tab === 'tours' && (
          <TourViews
            dives={dives}
            selectedTourId={selectedTourId}
            onSelectTour={setSelectedTourId}
            onSelectDive={(id) => { setSelectedDiveId(id); setTab('detail'); }}
            onAddLogInTour={(tId, tName, prevDive) => {
              setComposerContext({ tourId: tId, tourName: tName, prevDive });
              setTab('log');
            }}
            onBackToFeed={() => setTab('feed')}
          />
        )}

        {/* 4. DIVE DETAIL (With Depth Profile SVG & SAC/RMV) */}
        {tab === 'detail' && selectedDive && (
          <div style={{ background: detailDark ? 'var(--d-bg)' : 'var(--p-bg)', color: detailDark ? 'var(--d-text)' : 'var(--p-text)', borderRadius: 20, padding: 14 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
              <button className="pill" style={{ border: 'none', cursor: 'pointer', minHeight: 38 }} onClick={() => setTab('feed')}>
                <AppIcon name="back" size={14} /> 피드
              </button>
              <strong>{selectedDive.site} #{selectedDive.num}</strong>
              <button className="pill" style={{ border: 'none', cursor: 'pointer', minHeight: 38 }} onClick={() => setDetailDark((v) => !v)}>
                <AppIcon name={detailDark ? 'sun' : 'moon'} size={15} />
              </button>
            </div>

            <button
              type="button"
              onClick={() => { setSelectedTourId(selectedDive.tourId); setTab('tours'); }}
              className="pill"
              style={{ border: 'none', cursor: 'pointer', marginBottom: 10 }}
            >
              <AppIcon name="trips" size={13} /> {selectedDive.tourName}
            </button>

            {selectedDive.photoPreviewUrl && (
              <img src={selectedDive.photoPreviewUrl} alt={selectedDive.site} style={{ width: '100%', borderRadius: 14, maxHeight: 220, objectFit: 'cover', marginBottom: 10 }} />
            )}

            <div className="card card-paper" style={{ background: detailDark ? 'var(--d-surface)' : 'var(--p-surface)', color: detailDark ? 'var(--d-text)' : 'var(--p-text)' }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', textAlign: 'center', marginBottom: 10 }}>
                <div><strong>{selectedDive.depthM}m</strong><div style={{ fontSize: 11 }}>최대수심</div></div>
                <div><strong>{selectedDive.durationMin}분</strong><div style={{ fontSize: 11 }}>다이브타임</div></div>
                <div><strong>{selectedDive.tempC}°C</strong><div style={{ fontSize: 11 }}>수온</div></div>
                <div><strong>{selectedDive.visM}m</strong><div style={{ fontSize: 11 }}>시야</div></div>
              </div>
              <DepthProfileChart
                depthM={selectedDive.depthM}
                avgDepthM={selectedDive.avgDepthM}
                durationMin={selectedDive.durationMin}
                safetyStop={selectedDive.safetyStop}
              />
              {selectedDive.mode === 'scuba' && (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 6, paddingTop: 10, borderTop: '1px dashed var(--p-border)', fontSize: 12, textAlign: 'center' }}>
                  <div><strong>{selectedDive.gasMix ?? 'EAN32'}</strong><div style={{ fontSize: 10, opacity: 0.75 }}>O₂ {selectedDive.o2Pct ?? 32}%</div></div>
                  <div><strong>{selectedDive.startBar ?? 200}→{selectedDive.endBar ?? 55}</strong><div style={{ fontSize: 10, opacity: 0.75 }}>{selectedSac ? `RMV ${selectedSac} L/m` : '잔압 bar'}</div></div>
                  <div><strong>{selectedDive.suit ?? '3mm'}</strong><div style={{ fontSize: 10, opacity: 0.75 }}>{selectedDive.weightKg ?? 4}kg · {selectedDive.tank ?? '12L'}</div></div>
                </div>
              )}
            </div>

            <div className="card card-paper" style={{ background: detailDark ? 'var(--d-surface)' : 'var(--p-surface)', color: detailDark ? 'var(--d-text)' : 'var(--p-text)' }}>
              <div style={{ fontSize: 12, fontWeight: 800, marginBottom: 6 }}>다이브 노트 &amp; 생물</div>
              <div className="handwrite">
                {selectedDive.story.filter(Boolean).map((s, idx) => <div key={idx}>“{s}”</div>)}
              </div>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
                {selectedDive.species.map((sp) => (
                  <span key={sp} className="pill"><AppIcon name="species" size={12} /> {sp}</span>
                ))}
                {selectedDive.computerModel && (
                  <span className="pill"><AppIcon name="computer" size={12} /> {selectedDive.computerModel}</span>
                )}
              </div>
            </div>

            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                setComposerContext({ tourId: selectedDive.tourId, tourName: selectedDive.tourName, prevDive: selectedDive });
                setTab('log');
              }}
            >
              <AppIcon name="undo" size={17} color="#fff" />
              <span>이 로그 세팅으로 같은 투어 다음 로그 작성</span>
            </button>

            <div className="legal-note">{t('legal.note')}</div>
          </div>
        )}

        {/* 5. MANUAL-FIRST SCUBA LOG COMPOSER */}
        {tab === 'log' && (
          <ScubaLogComposer
            mode={mode}
            locale={locale}
            settings={settings}
            existingDives={dives}
            initialTourId={composerContext.tourId}
            initialTourName={composerContext.tourName}
            initialSite={composerContext.site}
            initialRegion={composerContext.region}
            initialCountry={composerContext.country}
            initialPrevDive={composerContext.prevDive}
            pendingComputerImport={pendingComputerImport}
            onConsumeComputerImport={() => setPendingComputerImport(null)}
            onOpenSettings={() => setTab('settings')}
            onSaveDive={handleSaveDive}
            onCancel={() => setTab('feed')}
            onToast={showToast}
          />
        )}

        {/* 6. PROFILE · LICENSE · LANGUAGE · COMPUTER SETTINGS */}
        {tab === 'settings' && (
          <SettingsScreen
            profile={profile}
            settings={settings}
            locale={locale}
            onUpdateProfile={handleUpdateProfile}
            onChangeLocale={handleChangeLocale}
            onSaveSettings={(next) => {
              setSettings(next);
              saveUserDiveSettings(profile.id, next);
            }}
            onBack={() => setTab('feed')}
            onImportToNewLog={(imp) => {
              setPendingComputerImport(imp);
              setTab('log');
            }}
            onLogout={async () => {
              await signOutAll();
              setSession(null);
            }}
            onToast={showToast}
          />
        )}

        {/* 7. STAMPS (Diver Passport / Instructor Center / Resort Partner Console) */}
        {tab === 'stamps' && isResort && (
          <ResortPartnerScreen resortName={profile.displayName} onToast={showToast} />
        )}

        {tab === 'stamps' && !isInstructor && !isResort && (
          <>
            <div className="card card-paper">
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
                <AppIcon name="stamp" size={19} color="#C2621F" />
                <h2 style={{ margin: 0, fontSize: 18 }}>{t('stamp.book_title')}</h2>
              </div>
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
                  <AppIcon name="edit" size={14} /> 도장 디자인 편집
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
              <AppIcon name="qr" size={18} color="#fff" />
              <span>{t('stamp.qr_cta')} (30초 타이머)</span>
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
                    <button className="btn btn-primary btn-sm" onClick={() => void handleResolveRequest(rq.id, 'approved')}>서명</button>
                    <button className="btn btn-white btn-sm" onClick={() => void handleResolveRequest(rq.id, 'rejected')}>거절</button>
                  </div>
                </div>
              ))}
            </div>

            <div className="card">
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 800, marginBottom: 8 }}>
                <AppIcon name="shield" size={16} color="#0D9E88" />
                <span>Worker R1~R10 거부 케이스 실테스트</span>
              </div>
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

        {tab === 'stampEditor' && (
          <div className="card card-paper">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <button className="pill" style={{ border: 'none', cursor: 'pointer' }} onClick={() => setTab('stamps')}>
                <AppIcon name="back" size={14} /> 돌아가기
              </button>
              <strong>강사 도장 디자인</strong>
              <span />
            </div>
            <div style={{ textAlign: 'center', margin: '10px 0' }}>
              <StampSvg design={stampDesign} size={156} />
            </div>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 10 }}>
              {(['circle', 'square', 'hexagon'] as StampShape[]).map((sh) => (
                <button key={sh} className="pill" style={{ border: '1px solid var(--p-border)', cursor: 'pointer' }} onClick={() => setStampDesign((d) => ({ ...d, shape: sh }))}>
                  {sh}
                </button>
              ))}
            </div>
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
              className="input-box"
              style={{ marginBottom: 10 }}
            />
            <button className="btn btn-primary" onClick={() => { showToast('도장 디자인을 저장했어요!'); setTab('stamps'); }}>
              디자인 저장
            </button>
          </div>
        )}

        {/* 8. BUBU & 18 CUSTOM VECTOR SVG BADGES */}
        {tab === 'bubu' && (
          <>
            <div className="card card-mint" style={{ textAlign: 'center' }}>
              <BubuSvg stage={profile.bubuStage} expression="happy" size={136} />
              <h2 style={{ margin: '4px 0' }}>Stage {profile.bubuStage} · {profile.displayName}</h2>
              <div style={{ fontSize: 13, marginBottom: 10 }}>
                {profile.agency} {profile.level} · 기록 {dives.length}건 · XP {xp}
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <button className="btn btn-white btn-sm" style={{ flex: 1 }} onClick={() => setTab('world')}>
                  <AppIcon name="world" size={15} /> 월드 스크래치 맵
                </button>
                <button className="btn btn-white btn-sm" style={{ flex: 1 }} onClick={() => setTab('settings')}>
                  <AppIcon name="settings" size={15} /> 프로필·세팅
                </button>
              </div>
            </div>

            <div className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 800 }}>
                  <AppIcon name="award" size={17} color="#0D9E88" />
                  <span>다이빙 뱃지 컬렉션</span>
                </div>
                <span className="pill">{earnedBadgeCodes.size} / {BADGES_CATALOG.length} 획득</span>
              </div>

              <div style={{ display: 'flex', gap: 6, overflowX: 'auto', paddingBottom: 8, marginBottom: 8 }}>
                {([
                  ['all', '전체'],
                  ['count', '기록'],
                  ['species', '생물'],
                  ['stamp', '도장'],
                  ['media', '저널'],
                  ['eco', '환경'],
                  ['travel', '투어'],
                  ['quiz', '퀴즈'],
                ] as const).map(([k, label]) => (
                  <button
                    key={k}
                    type="button"
                    className="pill"
                    onClick={() => setBadgeFilter(k)}
                    style={{
                      minHeight: 34,
                      cursor: 'pointer',
                      border: '1.5px solid',
                      borderColor: badgeFilter === k ? 'var(--c-primary)' : 'var(--c-border)',
                      background: badgeFilter === k ? 'var(--c-primary-soft)' : 'var(--c-surface)',
                      color: 'var(--c-text)',
                    }}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10 }}>
                {visibleBadges.map((b) => {
                  const locked = !earnedBadgeCodes.has(b.code);
                  return (
                    <button
                      key={b.code}
                      type="button"
                      onClick={() => showToast(`${b.name} — ${b.desc} (+${b.xp} XP)`)}
                      style={{
                        border: '1.5px solid var(--c-border)',
                        borderRadius: 16,
                        padding: '10px 6px',
                        textAlign: 'center',
                        background: locked ? '#F8FBFC' : 'var(--c-surface)',
                        opacity: locked ? 0.55 : 1,
                        cursor: 'pointer',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        gap: 5,
                      }}
                    >
                      <BadgeIcon iconKey={b.iconKey} accent={b.accent} size={52} locked={locked} />
                      <div style={{ fontSize: 11, fontWeight: 800, lineHeight: '14px', color: 'var(--c-text)' }}>{b.name}</div>
                      <div style={{ fontSize: 10, fontWeight: 700, color: 'var(--c-text-sub)' }}>+{b.xp} XP</div>
                    </button>
                  );
                })}
              </div>
              <div className="legal-note">{t('league.note')}</div>
            </div>
          </>
        )}

        {/* 9. BORI QUIZ */}
        {tab === 'quiz' && (
          <div className="card">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <FriendSvg name="bori" size={50} />
                <strong>오늘의 오션 퀴즈 ({quizIdx + 1}/{QUIZ_ITEMS.length})</strong>
              </div>
              <span className="pill"><AppIcon name="tank" size={13} /> {tanks}/5</span>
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
                      setTab('feed');
                    }
                  }}
                >
                  {quizIdx + 1 < QUIZ_ITEMS.length ? '다음 문항' : '피드로 돌아가기'}
                </button>
              </div>
            )}
          </div>
        )}

        {/* 10. FREEDIVING */}
        {tab === 'freedive' && (
          <>
            <div className="card card-danger" style={{ fontSize: 13, fontWeight: 700, display: 'flex', alignItems: 'flex-start', gap: 8 }}>
              <AppIcon name="warn" size={18} color="#842029" />
              <span>{t('freedive.warn')}</span>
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
              {freediveLogs.slice(0, 8).map((d) => (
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

      {/* Account Switcher Modal (Diver / Instructor / Resort Owner) */}
      {accountModal && (
        <div
          style={{ position: 'fixed', inset: 0, background: 'rgba(12,24,31,.55)', display: 'flex', alignItems: 'flex-end', justifyContent: 'center', zIndex: 50, padding: 14 }}
          onClick={(e) => { if (e.target === e.currentTarget) setAccountModal(false); }}
        >
          <div className="card" style={{ width: '100%', maxWidth: 410, margin: 0 }}>
            <h3 style={{ margin: '0 0 4px' }}>계정 전환 &amp; 역할 뷰</h3>
            <div style={{ fontSize: 12, color: 'var(--c-text-sub)', marginBottom: 12 }}>
              현재: <strong>{profile.displayName}</strong> ({profile.agency} {profile.level})
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <button className="btn btn-primary" onClick={() => { setSession(loginAsDevAccount('diver')); setTab('feed'); setAccountModal(false); }}>
                <AppIcon name="scuba" size={18} color="#fff" />
                <span>개발용 다이버 (150로그)</span>
              </button>
              <button className="btn btn-white" onClick={() => { setSession(loginAsDevAccount('instructor')); setTab('stamps'); setAccountModal(false); }}>
                <AppIcon name="stamp" size={17} color="#C2621F" />
                <span>개발용 강사 (Daniel K.)</span>
              </button>
              <button className="btn btn-white" onClick={() => { setSession(loginAsDevAccount('resort')); setTab('stamps'); setAccountModal(false); }}>
                <AppIcon name="resort" size={17} color="#0D9E88" />
                <span>개발용 리조트 오너 (Penida Blue)</span>
              </button>
              <button className="btn btn-white" onClick={() => { setTab('settings'); setAccountModal(false); }}>
                <AppIcon name="settings" size={17} />
                <span>프로필 · 라이선스 · 언어 · 컴퓨터 설정</span>
              </button>
              <button
                className="btn btn-white"
                style={{ color: 'var(--c-danger)', borderColor: 'var(--c-danger)' }}
                onClick={async () => { await signOutAll(); setSession(null); setAccountModal(false); }}
              >
                <AppIcon name="logout" size={17} color="#E05A63" />
                <span>로그아웃</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Refined Bespoke-Icon Bottom Tab Bar */}
      <nav className="tab-bar" aria-label="Main Tabs">
        <button className={`tab-btn ${tab === 'feed' || tab === 'tours' || tab === 'detail' ? 'active' : ''}`} onClick={() => setTab('feed')}>
          <AppIcon name="feed" size={20} />
          <span style={{ marginTop: 2 }}>{ui('nav.feed')}</span>
        </button>
        <button className={`tab-btn ${tab === 'world' ? 'active' : ''}`} onClick={() => setTab('world')}>
          <AppIcon name="world" size={20} />
          <span style={{ marginTop: 2 }}>{ui('nav.world')}</span>
        </button>
        <button className="tab-fab" aria-label="New Dive Log" onClick={() => { setComposerContext({}); setTab('log'); }}>
          <AppIcon name="plus" size={26} color="#fff" />
        </button>
        <button className={`tab-btn ${tab === 'stamps' || tab === 'stampEditor' ? 'active' : ''}`} onClick={() => setTab('stamps')}>
          <AppIcon name={isResort ? 'resort' : 'stamp'} size={20} />
          <span style={{ marginTop: 2 }}>{isResort ? ui('nav.resort') : isInstructor ? ui('nav.issue') : ui('nav.stamps')}</span>
        </button>
        <button className={`tab-btn ${tab === 'bubu' || tab === 'quiz' ? 'active' : ''}`} onClick={() => setTab('bubu')}>
          <AppIcon name="bubu" size={22} />
          <span style={{ marginTop: 2 }}>{ui('nav.bubu')}</span>
        </button>
      </nav>
    </div>
  );
}
