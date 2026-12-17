import { useEffect, useMemo, useState } from 'react';
import {
  applySafeXp,
  computeBubuLevelProgress,
  computeExitTime,
  computeSacRateLMin,
  DEFAULT_USER_DIVE_SETTINGS,
  DEV_INSTRUCTOR_STAMP_DESIGN,
  findRegionForSiteOrName,
  formatCopy,
  INK_PRESETS,
  SEED_COMMUNITY_CONTRIBUTIONS,
  translateUi,
  validateStampIssue,
  type BubuCosmetics,
  type BubuXpActivity,
  type BuddyTag,
  type CommunityContribution,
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
  type SubscriptionPlan,
  type UserDiveSettings,
  type WorldDiveRegion,
} from '@divebook/domain';
import { AppIcon } from './components/AppIcon';
import { BubuSvg, FriendSvg } from './components/BubuSvg';
import { DepthProfileChart } from './components/DepthProfileChart';
import { SpeciesIcon } from './components/SpeciesIcon';
import { StampSvg } from './components/StampSvg';
import { LoginScreen } from './features/auth/LoginScreen';
import { BubuGrowAndBadgesScreen } from './features/bubu/BubuGrowAndBadgesScreen';
import { TogetherCommunityScreen } from './features/community/TogetherCommunityScreen';
import { FreediveHubScreen } from './features/freedive/FreediveHubScreen';
import { InstaFeedScreen } from './features/logbook/InstaFeedScreen';
import { ScubaLogComposer } from './features/logbook/ScubaLogComposer';
import { TourViews } from './features/logbook/TourViews';
import { ResortPartnerScreen } from './features/resort/ResortPartnerScreen';
import { SettingsScreen } from './features/settings/SettingsScreen';
import { MarineLifeGuideScreen } from './features/species/MarineLifeGuideScreen';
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
  flushSyncQueueToFirebase,
  localDb,
  pullFromFirebaseToLocal,
} from './lib/db-local';
import type { ImportedComputerDive } from './lib/dive-computer';
import { isFirebaseConfigured } from './lib/firebase';
import { loadUserDiveSettings, saveUserDiveSettings } from './lib/user-settings';

type TabKey =
  | 'feed'
  | 'world'
  | 'together'
  | 'species'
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
  const [worldFocusRegionId, setWorldFocusRegionId] = useState<string | null>(null);
  const [inlineQrInput, setInlineQrInput] = useState('');
  const [inlineShopQrInput, setInlineShopQrInput] = useState('');
  const [stampTypeFilter, setStampTypeFilter] = useState<'all' | 'instructor' | 'shop' | 'buddy'>('all');
  const [buddyModal, setBuddyModal] = useState<{ dive: DiveRecord; buddy: BuddyTag } | null>(null);
  const [accountModal, setAccountModal] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [workerStatus, setWorkerStatus] = useState<string>('온라인');
  const [xp, setXp] = useState(4820);
  const [pearls, setPearls] = useState(420);
  const [justLeveledUp, setJustLeveledUp] = useState(false);
  const [tanks, setTanks] = useState(5);
  const [cosmetics, setCosmetics] = useState<BubuCosmetics>({ head: 'none', face: 'mask', back: 'tank', aura: 'bubbles' });
  const [ownedCosmetics, setOwnedCosmetics] = useState<Set<string>>(() => new Set(['head:beanie', 'face:mask', 'back:tank', 'aura:bubbles']));
  const [completedActivities, setCompletedActivities] = useState<Set<string>>(() => new Set());
  const [contributions, setContributions] = useState<CommunityContribution[]>(() => SEED_COMMUNITY_CONTRIBUTIONS);
  const [subscriptionPlan, setSubscriptionPlan] = useState<SubscriptionPlan>('free');
  const [extraEarnedBadges, setExtraEarnedBadges] = useState<Set<string>>(() => new Set());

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

  const [stampDesign, setStampDesign] = useState<StampDesign>(DEV_INSTRUCTOR_STAMP_DESIGN);
  const [qrCode, setQrCode] = useState<string | null>(null);
  const [qrSec, setQrSec] = useState(0);
  const [quizIdx, setQuizIdx] = useState(0);
  const [quizAnswer, setQuizAnswer] = useState<number | null>(null);

  const t = (key: string, vars?: Record<string, string | number>) => formatCopy(locale, key, vars);
  const ui = (key: string, vars?: Record<string, string | number>) => translateUi(locale, key, vars);

  function navigateTab(next: TabKey) {
    setTab(next);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    }
  }

  useEffect(() => {
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    }
  }, [tab]);

  function handleChangePlan(nextPlan: SubscriptionPlan) {
    setSubscriptionPlan(nextPlan);
    if (session) {
      handleUpdateProfile({ ...session.profile, subscriptionPlan: nextPlan });
    }
  }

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
    await ensureDevSeedLoaded(activeProfileId);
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
        setWorkerStatus(data?.status === 'ok' ? '온라인' : '기기 저장');
      })
      .catch(() => setWorkerStatus('오프라인'));

    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  useEffect(() => {
    if (!session) return;
    setXp(session.profile.xp);
    setPearls(session.profile.pearls);
    setTanks(session.profile.tanks);
    setMode(session.profile.preferredMode);
    setSubscriptionPlan(session.profile.subscriptionPlan ?? 'free');
    setSettings(loadUserDiveSettings(session.profile.id));
    setSelectedDiveId(null);
    void (async () => {
      if (session.kind === 'firebase' && isFirebaseConfigured && online) {
        await pullFromFirebaseToLocal(session.profile.id);
      }
      await refreshLocal(session.profile.id);
    })();
  }, [session?.profile.id]);

  useEffect(() => {
    if (!qrCode || qrSec <= 0) return;
    const timer = setInterval(() => setQrSec((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(timer);
  }, [qrCode, qrSec]);

  const earnedBadgeCodes = useMemo(() => {
    const set = new Set<string>(['first_dive', 'quiz_streak_7', 'streak_log_4w', 'cleanup_1', 'limit_2026_12_eco', ...extraEarnedBadges]);
    const distinctSpecies = new Set(dives.flatMap((d) => d.species));
    const distinctCountries = new Set(dives.map((d) => d.country));
    const distinctTours = new Set(dives.map((d) => d.tourId));
    const photoCount = dives.filter((d) => Boolean(d.photoPreviewUrl)).length;
    const issuedStamps = stamps.filter((s) => s.state === 'issued');
    const issuerCounts = new Map<string, number>();
    for (const s of issuedStamps) issuerCounts.set(s.issuer, (issuerCounts.get(s.issuer) ?? 0) + 1);
    const maxSameIssuer = Math.max(0, ...issuerCounts.values());

    // Unlock monthly calendar badges dynamically from logged months + progression
    const loggedMonths = new Set(dives.map((d) => d.date.slice(5, 7)));
    for (const m of loggedMonths) set.add(`month_2026_${m}`);
    if (dives.length >= 1) set.add('month_2026_12');
    if (dives.length >= 10) {
      set.add('dives_10');
      set.add('story_10');
      set.add('month_2026_10');
    }
    if (dives.length >= 20) set.add('month_2026_08');
    if (dives.length >= 50) set.add('dives_50');
    if (dives.length >= 100) set.add('dives_100');
    if (dives.some((d) => d.mode === 'technical')) set.add('tech_explorer');
    if (distinctTours.size >= 2) set.add('month_2026_05');
    if (distinctTours.size >= 3) set.add('liveaboard_first');
    if (distinctCountries.size >= 3) set.add('year_2026_explorer');
    if (distinctSpecies.size >= 6) set.add('year_2026_archivist');
    if (distinctSpecies.size >= 10) set.add('species_10');
    if (photoCount >= 2) set.add('limit_2026_12_journal');
    if (photoCount >= 10) set.add('photo_10');
    if (dives.some((d) => d.species.includes('Reef manta ray'))) {
      set.add('big5_manta');
      set.add('limit_2026_12_manta');
    }
    if (dives.some((d) => d.species.includes('Green turtle'))) set.add('big5_turtle');
    if (dives.some((d) => d.species.includes('Oceanic sunfish'))) set.add('big5_mola');
    if (issuedStamps.length >= 1) set.add('stamp_first');
    if (issuerCounts.size >= 5) set.add('stamp_instructors_5');
    if (new Set(issuedStamps.map((s) => s.country)).size >= 3) set.add('stamp_countries_3');
    if (maxSameIssuer >= 10) set.add('stamp_loyal_10');
    return set;
  }, [dives, stamps, extraEarnedBadges]);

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

    const bonusBuddyXp = payload.buddies && payload.buddies.length > 0 ? 15 : 0;
    if (bonusBuddyXp > 0) setCompletedActivities((prev) => new Set(prev).add('act-buddy-stamp'));
    awardSafeXpAndPearls(
      25 + bonusBuddyXp,
      bonusBuddyXp > 0 ? 'buddy_tag' : 'log_save',
      10,
      `${t('log.saved')} (${elapsedSec}초 · #${nextNum})`,
    );

    if (online && isFirebaseConfigured && session.kind === 'firebase') {
      await flushSyncQueueToFirebase(session.profile.id);
    }

    await refreshLocal(session.profile.id);
    setSelectedDiveId(record.id);
    setComposerContext({});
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

  const bubuProgress = computeBubuLevelProgress(xp);

  function awardSafeXpAndPearls(amountXp: number, kind: string, bonusPearls = 0, label?: string) {
    const prevLevel = computeBubuLevelProgress(xp).level;
    const res = applySafeXp(xp, amountXp, kind);
    if (!res.ok) return;
    const nextLevel = computeBubuLevelProgress(res.xp).level;
    setXp(res.xp);
    const totalPearls = bonusPearls + (nextLevel > prevLevel ? 30 : 0);
    if (totalPearls > 0) setPearls((p) => p + totalPearls);
    if (nextLevel > prevLevel) {
      setJustLeveledUp(true);
      setTimeout(() => setJustLeveledUp(false), 4500);
      showToast(`LEVEL UP! Bubu Lv.${nextLevel} 달성! (+${amountXp} XP · +${totalPearls} 진주)`);
    } else if (label) {
      showToast(`${label} (+${amountXp} XP${bonusPearls ? ` · +${bonusPearls} 진주` : ''})`);
    }
  }

  function handleClaimXpActivity(act: BubuXpActivity) {
    if (act.actionType === 'quiz') {
      setQuizIdx(0);
      setQuizAnswer(null);
      setTab('quiz');
      return;
    }
    if (act.actionType === 'species') {
      setTab('species');
      return;
    }
    if (act.actionType === 'log') {
      setComposerContext({});
      setTab('log');
      return;
    }
    setCompletedActivities((prev) => new Set(prev).add(act.id));
    awardSafeXpAndPearls(act.xp, act.kind, act.pearls, `${act.title} 완료!`);
  }

  function handleUploadSiteMap(payload: {
    targetId: string;
    targetName: string;
    regionName: string;
    imageUrl: string;
    note: string;
    depthNote: string;
  }) {
    const item: CommunityContribution = {
      id: `contrib-map-${Date.now().toString(36)}`,
      kind: 'site_map',
      targetId: payload.targetId,
      targetName: payload.targetName,
      regionName: payload.regionName,
      authorId: profile.id,
      authorName: profile.displayName,
      authorHandle: profile.handle,
      authorIsPro: isInstructor || isResort,
      imageUrl: payload.imageUrl,
      note: payload.note,
      depthNote: payload.depthNote,
      approvals: [],
      rejections: [],
      weightedScore: isInstructor || isResort ? 1 : 0,
      status: 'pending',
      createdAtMs: Date.now(),
    };
    setContributions((prev) => [item, ...prev]);
    setExtraEarnedBadges((prev) => new Set(prev).add('contrib_site_map'));
    awardSafeXpAndPearls(60, 'upload_site_map', 30, '다이브 사이트 지형도 기여 완료! (커뮤니티 검증 대기 등록)');
  }

  function handleUploadSpeciesPhoto(payload: {
    targetId: string;
    targetName: string;
    imageUrl: string;
    note: string;
    depthNote: string;
  }) {
    const item: CommunityContribution = {
      id: `contrib-sp-${Date.now().toString(36)}`,
      kind: 'species_photo',
      targetId: payload.targetId,
      targetName: payload.targetName,
      authorId: profile.id,
      authorName: profile.displayName,
      authorHandle: profile.handle,
      authorIsPro: isInstructor || isResort,
      imageUrl: payload.imageUrl,
      note: payload.note,
      depthNote: payload.depthNote,
      approvals: [],
      rejections: [],
      weightedScore: isInstructor || isResort ? 1 : 0,
      status: 'pending',
      createdAtMs: Date.now(),
    };
    setContributions((prev) => [item, ...prev]);
    setExtraEarnedBadges((prev) => new Set(prev).add('contrib_species_photo'));
    awardSafeXpAndPearls(50, 'upload_species_photo', 25, '해양생물 도감 사진 기여 완료! (커뮤니티 검증 대기 등록)');
  }

  function handleReviewContribution(id: string, vote: 'approve' | 'reject') {
    const weight = isInstructor || isResort ? 2 : 1;
    let promoted = false;
    setContributions((prev) =>
      prev.map((c) => {
        if (c.id !== id) return c;
        if (c.authorId === profile.id) return c;
        if (c.approvals.includes(profile.id) || c.rejections.includes(profile.id)) return c;
        if (vote === 'approve') {
          const nextApprovals = [...c.approvals, profile.id];
          const nextScore = c.weightedScore + weight;
          const nextStatus = nextScore >= 3 ? 'verified' : 'pending';
          if (nextStatus === 'verified') promoted = true;
          return { ...c, approvals: nextApprovals, weightedScore: nextScore, status: nextStatus };
        }
        const nextRej = [...c.rejections, profile.id];
        return { ...c, rejections: nextRej, status: nextRej.length >= 2 ? 'rejected' : c.status };
      }),
    );
    setExtraEarnedBadges((prev) => new Set(prev).add('peer_verifier'));
    awardSafeXpAndPearls(
      25,
      'verify_community',
      10,
      vote === 'approve'
        ? promoted
          ? '승인 완료! 3점 달성으로 공식 DB에 승격되었어요!'
          : '커뮤니티 데이터 승인 참여 완료!'
        : '품질 신고가 접수되었어요. 깨끗한 바다 DB를 지켜주셔서 감사해요!',
    );
  }

  function handleEquipOrBuyCosmetic(slot: keyof BubuCosmetics, value: string, cost: number, name: string) {
    if (value === 'none') {
      setCosmetics((prev) => ({ ...prev, [slot]: 'none' }));
      showToast(`${name} 완료`);
      return;
    }
    const key = `${slot}:${value}`;
    if (!ownedCosmetics.has(key) && cost > 0) {
      if (pearls < cost) {
        showToast(`진주가 부족해요! (필요 ${cost}P / 보유 ${pearls}P) — XP 미션으로 진주를 모아보세요!`);
        return;
      }
      setPearls((p) => p - cost);
      setOwnedCosmetics((prev) => new Set(prev).add(key));
    }
    setCosmetics((prev) => ({ ...prev, [slot]: value }));
    showToast(`Bubu에게 '${name}' 아이템을 장착했어요!`);
  }

  async function handleRequestTourStamp(dive: DiveRecord, targetType: 'instructor' | 'shop', targetName: string) {
    const req: StampRequestRecord = {
      id: `rq-${Date.now().toString(36)}`,
      targetType,
      targetName,
      fromName: profile.displayName,
      fromHandle: profile.handle,
      diveId: dive.id,
      site: dive.site,
      date: dive.date,
      state: 'pending',
    };
    await localDb.stampRequests.add(req);
    await refreshLocal(profile.id);
    showToast(
      targetType === 'shop'
        ? `${targetName} 다이브리조트 오너에게 샵 도장을 요청했어요!`
        : `${dive.tourName} 함께 투어한 강사님께 도장을 요청했어요!`,
    );
  }

  async function handleClaimInlineTourStamp(dive: DiveRecord) {
    const now = Date.now();
    const res = validateStampIssue({
      dive: { id: dive.id, timestampMs: now - 1_800_000, lat: dive.lat, lng: dive.lng },
      issuer: { id: 'inst-daniel', instructorVerified: true, approvedAtMs: now - 60 * 86_400_000 },
      recipientId: profile.id,
      method: 'qr',
      nowMs: now,
      issuerGeo: { lat: dive.lat, lng: dive.lng },
      existingStamps: stamps
        .filter((s) => s.type === 'instructor')
        .map((s) => ({ diveId: s.diveId, issuerId: 'inst-daniel', state: s.state })),
      recentIssues: { last24h: 4, last1h: 1 },
      locale,
    });
    if (!res.ok) {
      showToast(`${res.code}: ${res.msg}`);
      return;
    }
    const newStamp: StampRecord = {
      id: `st-${now.toString(36)}`,
      ownerId: profile.id,
      diveId: dive.id,
      type: 'instructor',
      issuer: stampDesign.topText || 'Daniel K.',
      agency: 'SSI',
      level: 'Instructor',
      site: dive.site,
      country: dive.country,
      date: dive.date,
      issuedAtMs: now,
      ink: stampDesign.ink,
      emblem: stampDesign.emblem,
      shape: stampDesign.shape,
      border: stampDesign.border,
      state: 'issued',
      message: `${dive.tourName} 멋진 다이빙 함께해서 반가웠어요!`,
    };
    await localDb.stamps.add(newStamp);
    await localDb.dives.update(dive.id, { stampIds: [...dive.stampIds, newStamp.id] });
    awardSafeXpAndPearls(25, 'instructor_stamp', 10, t('stamp.got', { issuer: newStamp.issuer }));
    setCompletedActivities((prev) => new Set(prev).add('act-buddy-stamp'));
    setInlineQrInput('');
    await refreshLocal(profile.id);
  }

  async function handleClaimInlineResortStamp(dive: DiveRecord, resortName: string, agencyBadge: string) {
    const now = Date.now();
    const alreadyShop = stamps.some((s) => s.diveId === dive.id && s.type === 'shop' && s.state === 'issued');
    if (alreadyShop) {
      showToast('이 다이브에는 이미 리조트 샵 도장이 찍혀 있어요!');
      return;
    }
    const newStamp: StampRecord = {
      id: `st-shop-${now.toString(36)}`,
      ownerId: profile.id,
      diveId: dive.id,
      type: 'shop',
      issuer: resortName,
      agency: agencyBadge,
      level: 'Dive Resort',
      site: dive.site,
      country: dive.country,
      date: dive.date,
      issuedAtMs: now,
      ink: 'aqua',
      emblem: 'manta',
      shape: 'hexagon',
      border: 'double',
      state: 'issued',
      message: `${resortName} 보트 투어를 이용해 주셔서 감사합니다!`,
    };
    await localDb.stamps.add(newStamp);
    await localDb.dives.update(dive.id, { stampIds: [...dive.stampIds, newStamp.id] });
    awardSafeXpAndPearls(20, 'shop_stamp', 10, `${resortName} 공식 다이브리조트 도장이 찍혔어요!`);
    setCompletedActivities((prev) => new Set(prev).add('act-buddy-stamp'));
    setInlineShopQrInput('');
    await refreshLocal(profile.id);
  }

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
                const res = await flushSyncQueueToFirebase(profile.id);
                await refreshLocal(profile.id);
                showToast(res.synced > 0 ? `${res.synced}건 동기화 완료` : '기기에 안전하게 저장되었어요.');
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
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }} onClick={() => setTab('bubu')}>
                <BubuSvg stage={bubuProgress.stage} expression="happy" size={50} cosmetics={cosmetics} />
                <div>
                  <div style={{ fontSize: 13, fontWeight: 800, display: 'flex', alignItems: 'center', gap: 4 }}>
                    <AppIcon name="flame" size={14} color="#D98E1B" />
                    <span>Lv.{bubuProgress.level} · 로그 {dives.length}건</span>
                  </div>
                  <div style={{ fontSize: 11, color: 'var(--c-text-sub)', fontWeight: 700 }}>
                    {settings.defaults.suit} · {settings.defaults.gasMix} · 다음 레벨 {bubuProgress.progressPct}%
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
              onAddLogInTour={(tId, tName, prevDive) => {
                setComposerContext({ tourId: tId, tourName: tName, prevDive });
                setTab('log');
              }}
              onOpenBuddyLog={(dive, buddy) => setBuddyModal({ dive, buddy })}
            />
          </>
        )}

        {/* 2. DIVE MAP (Unified Search-First Map + Site Topo Maps + Verified Resorts) */}
        {tab === 'world' && (
          <WorldScratchMapScreen
            locale={locale}
            dives={dives}
            contributions={contributions}
            initialRegionId={worldFocusRegionId}
            onUploadSiteMap={handleUploadSiteMap}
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

        {/* 2B. MOCHI MARINE LIFE ENCYCLOPEDIA (14 Multi-Axis Books + Auto Open DB + User Photo Contribution) */}
        {tab === 'species' && (
          <MarineLifeGuideScreen
            locale={locale}
            dives={dives}
            contributions={contributions}
            subscriptionPlan={subscriptionPlan}
            profileName={profile.displayName}
            profileHandle={profile.handle}
            profileAvatarUrl={profile.avatarUrl}
            onUploadSpeciesPhoto={handleUploadSpeciesPhoto}
            onReviewContribution={handleReviewContribution}
            onJumpToRegion={(rId) => {
              setWorldFocusRegionId(rId);
              navigateTab('world');
            }}
            onStudySpeciesXp={(speciesName) => {
              setCompletedActivities((prev) => new Set(prev).add('act-species'));
              awardSafeXpAndPearls(10, 'species_study', 5, `도감 '${speciesName}' 학습 완료!`);
            }}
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
                <AppIcon name="back" size={14} /> 로그북
              </button>
              <strong>{selectedDive.site} #{selectedDive.num}</strong>
              <button className="pill" style={{ border: 'none', cursor: 'pointer', minHeight: 38 }} onClick={() => setDetailDark((v) => !v)}>
                <AppIcon name={detailDark ? 'sun' : 'moon'} size={15} />
              </button>
            </div>

            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 10 }}>
              <button
                type="button"
                onClick={() => { setSelectedTourId(selectedDive.tourId); setTab('tours'); }}
                className="pill"
                style={{ border: 'none', cursor: 'pointer' }}
              >
                <AppIcon name="trips" size={13} /> {selectedDive.tourName}
              </button>
              {selectedDive.entryTime && (
                <span className="pill" style={{ background: detailDark ? '#1A2B38' : '#FFFDF8', color: detailDark ? '#EAF1F6' : '#372F26', border: '1px solid var(--p-border)' }}>
                  입수 {selectedDive.entryTime} → 출수 {selectedDive.exitTime || computeExitTime(selectedDive.entryTime, selectedDive.durationMin)}
                </span>
              )}
            </div>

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
              {selectedDive.mode === 'technical' && (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 6, paddingTop: 10, borderTop: '1px dashed var(--p-border)', fontSize: 11, textAlign: 'center' }}>
                  <div><strong>{selectedDive.bottomGas ?? 'Trimix 21/35'}</strong><div style={{ fontSize: 10, opacity: 0.75 }}>{selectedDive.techConfig ?? 'Twin'}</div></div>
                  <div><strong>{selectedDive.decoGas ?? 'EAN50'}</strong><div style={{ fontSize: 10, opacity: 0.75 }}>TTS {selectedDive.ttsMin ?? 15}분 · GF {selectedDive.gfSetting ?? '30/75'}</div></div>
                  <div><strong>CNS {selectedDive.cnsPct ?? 20}%</strong><div style={{ fontSize: 10, opacity: 0.75 }}>{selectedDive.ccrSetpoint ? `SP ${selectedDive.ccrSetpoint}` : selectedDive.techDiveType ?? 'Deco'}</div></div>
                </div>
              )}
              {selectedDive.mode === 'scuba' && (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 6, paddingTop: 10, borderTop: '1px dashed var(--p-border)', fontSize: 12, textAlign: 'center' }}>
                  <div><strong>{selectedDive.gasMix ?? 'EAN32'}</strong><div style={{ fontSize: 10, opacity: 0.75 }}>O₂ {selectedDive.o2Pct ?? 32}%</div></div>
                  <div><strong>{selectedDive.startBar ?? 200}→{selectedDive.endBar ?? 55}</strong><div style={{ fontSize: 10, opacity: 0.75 }}>{selectedSac ? `RMV ${selectedSac} L/m` : '잔압 bar'}</div></div>
                  <div><strong>{selectedDive.suit ?? '3mm'}</strong><div style={{ fontSize: 10, opacity: 0.75 }}>{selectedDive.weightKg ?? 4}kg · {selectedDive.buoyancyFeel === 'light' ? '가벼움' : selectedDive.buoyancyFeel === 'heavy' ? '무거움' : '중성 적정'}</div></div>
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
                  <span key={sp} className="pill" style={{ padding: '3px 9px 3px 5px' }}>
                    <SpeciesIcon speciesName={sp} size={18} /> {sp}
                  </span>
                ))}
                {selectedDive.computerModel && (
                  <span className="pill"><AppIcon name="computer" size={12} /> {selectedDive.computerModel}</span>
                )}
              </div>
            </div>

            {/* Tagged Buddies Cross-Linked Section */}
            {selectedDive.buddies && selectedDive.buddies.length > 0 && (
              <div className="card card-paper" style={{ background: detailDark ? 'var(--d-surface)' : 'var(--p-surface)', color: detailDark ? 'var(--d-text)' : 'var(--p-text)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, fontWeight: 800 }}>
                    <AppIcon name="user" size={16} color="#0D9E88" />
                    <span>함께한 다이버 ({selectedDive.buddies.length}명)</span>
                  </div>
                  <span style={{ fontSize: 10, opacity: 0.75, fontWeight: 700 }}>탭해서 친구 로그 보기</span>
                </div>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  {selectedDive.buddies.map((b) => (
                    <button
                      key={b.handle}
                      type="button"
                      onClick={() => setBuddyModal({ dive: selectedDive, buddy: b })}
                      style={{
                        border: '1px solid var(--p-border)',
                        background: detailDark ? '#1A2B38' : '#EAFAF7',
                        color: detailDark ? '#EAF1F6' : '#0D9E88',
                        borderRadius: 12,
                        padding: '6px 10px',
                        fontSize: 12,
                        fontWeight: 800,
                        cursor: 'pointer',
                      }}
                    >
                      {b.handle} · {b.displayName} ▸
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Tour Instructor & Dive Resort Dual Stamps Section */}
            {(() => {
              const diveStamps = stamps.filter(
                (s) => s.diveId === selectedDive.id || selectedDive.stampIds.includes(s.id),
              );
              const instructorStamp = diveStamps.find((s) => s.type === 'instructor');
              const shopStamp = diveStamps.find((s) => s.type === 'shop');
              const regionMeta = findRegionForSiteOrName(selectedDive.region) ?? findRegionForSiteOrName(selectedDive.site);
              const defaultResort = regionMeta?.resorts[0] ?? { name: 'Penida Blue Dive', agencyBadge: 'PADI 5★' };
              const pendingInstReq = requests.some((r) => r.diveId === selectedDive.id && r.targetType !== 'shop' && r.state === 'pending');
              const pendingShopReq = requests.some((r) => r.diveId === selectedDive.id && r.targetType === 'shop' && r.state === 'pending');

              return (
                <div className="card card-paper" style={{ background: detailDark ? 'var(--d-surface)' : 'var(--p-surface)', color: detailDark ? 'var(--d-text)' : 'var(--p-text)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, fontWeight: 800 }}>
                      <AppIcon name="stamp" size={16} color="#C2621F" />
                      <span>강사 &amp; 다이브리조트 도장</span>
                    </div>
                    <span className="pill" style={{ background: '#FFF3DF', color: '#9B6207' }}>
                      {(instructorStamp ? 1 : 0) + (shopStamp ? 1 : 0)} / 2 완료
                    </span>
                  </div>

                  {/* Slot 1: Instructor Stamp */}
                  <div style={{ paddingBottom: 12, marginBottom: 12, borderBottom: '1px dashed var(--p-border)' }}>
                    <div style={{ fontSize: 11, fontWeight: 800, color: '#C2621F', marginBottom: 6 }}>1. 함께 투어한 강사 도장</div>
                    {instructorStamp ? (
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        <div style={{ opacity: instructorStamp.state === 'revoked' ? 0.45 : 1, filter: instructorStamp.state === 'revoked' ? 'grayscale(1)' : 'none' }}>
                          <StampSvg
                            design={{
                              shape: instructorStamp.shape,
                              border: instructorStamp.border,
                              ink: instructorStamp.ink,
                              emblem: instructorStamp.emblem,
                              topText: instructorStamp.issuer,
                              bottomText: `${instructorStamp.agency} ${instructorStamp.level}`.toUpperCase(),
                              texture: 2,
                              signature: true,
                              sigPath: '',
                            }}
                            size={80}
                          />
                        </div>
                        <div style={{ flex: 1 }}>
                          <div style={{ fontWeight: 800, fontSize: 14 }}>{instructorStamp.issuer}</div>
                          <div style={{ fontSize: 12, opacity: 0.8 }}>{instructorStamp.agency} {instructorStamp.level} · {instructorStamp.date}</div>
                          {instructorStamp.message && (
                            <div className="handwrite" style={{ fontSize: 13, lineHeight: '19px', marginTop: 3 }}>“{instructorStamp.message}”</div>
                          )}
                        </div>
                      </div>
                    ) : (
                      <div>
                        <div style={{ display: 'flex', gap: 6, marginBottom: 6 }}>
                          <input
                            className="input-box"
                            style={{ minHeight: 40, fontSize: 12 }}
                            placeholder="강사 QR/그룹 코드 (예: QR4821)"
                            value={inlineQrInput}
                            onChange={(e) => setInlineQrInput(e.target.value.toUpperCase())}
                          />
                          <button type="button" className="btn btn-primary btn-sm" style={{ minHeight: 40, whiteSpace: 'nowrap' }} onClick={() => void handleClaimInlineTourStamp(selectedDive)}>
                            강사 도장 받기
                          </button>
                        </div>
                        <button
                          type="button"
                          className="btn btn-white btn-sm"
                          style={{ width: '100%', minHeight: 38, fontSize: 12 }}
                          disabled={pendingInstReq}
                          onClick={() => void handleRequestTourStamp(selectedDive, 'instructor', 'Daniel K.')}
                        >
                          {pendingInstReq ? '강사님께 도장 요청 전송됨' : '함께 투어한 강사님께 도장 요청'}
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Slot 2: Dive Resort / Shop Owner Stamp */}
                  <div>
                    <div style={{ fontSize: 11, fontWeight: 800, color: '#0D9E88', marginBottom: 6 }}>2. 다이브 리조트 (샵오너) 공식 도장</div>
                    {shopStamp ? (
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        <StampSvg
                          design={{
                            shape: shopStamp.shape,
                            border: shopStamp.border,
                            ink: shopStamp.ink,
                            emblem: shopStamp.emblem,
                            topText: shopStamp.issuer.slice(0, 18).toUpperCase(),
                            bottomText: `${shopStamp.agency} RESORT`.toUpperCase(),
                            texture: 2,
                            signature: false,
                            sigPath: '',
                          }}
                          size={80}
                        />
                        <div style={{ flex: 1 }}>
                          <div style={{ fontWeight: 800, fontSize: 14 }}>{shopStamp.issuer}</div>
                          <div style={{ fontSize: 12, opacity: 0.8 }}>{shopStamp.agency} · {shopStamp.date}</div>
                          {shopStamp.message && (
                            <div className="handwrite" style={{ fontSize: 13, lineHeight: '19px', marginTop: 3 }}>“{shopStamp.message}”</div>
                          )}
                        </div>
                      </div>
                    ) : (
                      <div>
                        <div style={{ fontSize: 11, opacity: 0.8, marginBottom: 6 }}>
                          이용 리조트: <strong>{defaultResort.name}</strong> ({defaultResort.agencyBadge})
                        </div>
                        <div style={{ display: 'flex', gap: 6, marginBottom: 6 }}>
                          <input
                            className="input-box"
                            style={{ minHeight: 40, fontSize: 12 }}
                            placeholder="리조트 샵 QR 코드 (예: SHOP-2026)"
                            value={inlineShopQrInput}
                            onChange={(e) => setInlineShopQrInput(e.target.value.toUpperCase())}
                          />
                          <button
                            type="button"
                            className="btn btn-primary btn-sm"
                            style={{ minHeight: 40, whiteSpace: 'nowrap', background: '#1E8A94', boxShadow: '0 4px 0 #14636B' }}
                            onClick={() => void handleClaimInlineResortStamp(selectedDive, defaultResort.name, defaultResort.agencyBadge)}
                          >
                            리조트 도장 받기
                          </button>
                        </div>
                        <button
                          type="button"
                          className="btn btn-white btn-sm"
                          style={{ width: '100%', minHeight: 38, fontSize: 12 }}
                          disabled={pendingShopReq}
                          onClick={() => void handleRequestTourStamp(selectedDive, 'shop', defaultResort.name)}
                        >
                          {pendingShopReq ? '리조트 오너에게 도장 요청 전송됨' : `${defaultResort.name}에 리조트 도장 요청`}
                        </button>
                      </div>
                    )}
                  </div>
                  <div style={{ fontSize: 10, opacity: 0.72, marginTop: 8 }}>{t('stamp.verify_note')}</div>
                </div>
              );
            })()}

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
            subscriptionPlan={subscriptionPlan}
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

        {/* 7. STAMPS (Instructor Center / Resort Partner Console) */}
        {tab === 'stamps' && isResort && (
          <ResortPartnerScreen
            resortName={profile.displayName}
            shopRequests={requests.filter((r) => r.targetType === 'shop')}
            onResolveShopRequest={(id, st) => void handleResolveRequest(id, st)}
            onToast={showToast}
          />
        )}

        {tab === 'stamps' && !isInstructor && !isResort && (
          <>
            <div className="card card-paper">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <button type="button" className="pill" style={{ border: 'none', cursor: 'pointer', minHeight: 34 }} onClick={() => setTab('bubu')}>
                  <AppIcon name="back" size={13} /> Bubu
                </button>
                <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                  <AppIcon name="stamp" size={18} color="#C2621F" />
                  <strong style={{ fontSize: 16 }}>받은 도장 모아보기</strong>
                </div>
                <span className="pill">{stamps.filter((s) => s.state === 'issued').length}개</span>
              </div>

              <div style={{ fontSize: 12, color: 'var(--p-text-sub)', marginBottom: 10 }}>
                강사 {stamps.filter((s) => s.type === 'instructor' && s.state === 'issued').length} · 리조트 {stamps.filter((s) => s.type === 'shop' && s.state === 'issued').length} · 버디 {stamps.filter((s) => s.type === 'buddy' && s.state === 'issued').length} (탭하면 해당 다이브 로그로 이동)
              </div>

              <div style={{ display: 'flex', gap: 6, marginBottom: 12, overflowX: 'auto' }}>
                {([
                  ['all', '전체'],
                  ['instructor', '강사 도장'],
                  ['shop', '리조트 도장'],
                  ['buddy', '버디 도장'],
                ] as const).map(([k, lbl]) => (
                  <button
                    key={k}
                    type="button"
                    className="pill"
                    onClick={() => setStampTypeFilter(k)}
                    style={{
                      minHeight: 34,
                      cursor: 'pointer',
                      whiteSpace: 'nowrap',
                      border: '1.5px solid',
                      borderColor: stampTypeFilter === k ? '#C2621F' : 'var(--p-border)',
                      background: stampTypeFilter === k ? '#FFF3DF' : '#FFFDF8',
                      color: stampTypeFilter === k ? '#9B6207' : 'var(--p-text)',
                    }}
                  >
                    {lbl}
                  </button>
                ))}
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
                {stamps
                  .filter((st) => stampTypeFilter === 'all' || st.type === stampTypeFilter)
                  .map((st) => (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => {
                        setSelectedDiveId(st.diveId);
                        setTab('detail');
                      }}
                      style={{
                        border: '1px solid var(--p-border)',
                        borderRadius: 14,
                        padding: '8px 5px',
                        textAlign: 'center',
                        background: '#FFFDF8',
                        opacity: st.state === 'revoked' ? 0.45 : 1,
                        filter: st.state === 'revoked' ? 'grayscale(1)' : 'none',
                        cursor: 'pointer',
                      }}
                    >
                      <StampSvg
                        design={{
                          shape: st.shape,
                          border: st.border,
                          ink: st.ink,
                          emblem: st.emblem,
                          topText: st.issuer.slice(0, 14).toUpperCase(),
                          bottomText: st.type === 'shop' ? 'RESORT' : st.country,
                          texture: 2,
                          signature: false,
                          sigPath: '',
                        }}
                        size={74}
                      />
                      <div style={{ fontSize: 10, fontWeight: 800, color: 'var(--p-text)', marginTop: 2 }}>
                        {st.state === 'revoked' ? '회수됨' : st.issuer.slice(0, 11)}
                      </div>
                      <div style={{ fontSize: 9, fontWeight: 700, color: st.type === 'shop' ? '#0D9E88' : '#C2621F' }}>
                        {st.type === 'shop' ? '리조트' : st.type === 'buddy' ? '버디' : '강사'} · {st.site.slice(0, 8)}
                      </div>
                    </button>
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
                <span>도장 발급 보안 검증</span>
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

        {/* 8. DUOLINGO-STYLE MY PAGE (Bubu Growth, Profile/Licenses, Settings/Computer & Badges) */}
        {tab === 'bubu' && (
          <BubuGrowAndBadgesScreen
            profile={profile}
            settings={settings}
            locale={locale}
            diveCount={dives.length}
            stampCount={stamps.filter((s) => s.state === 'issued').length}
            xp={xp}
            pearls={pearls}
            cosmetics={cosmetics}
            ownedCosmetics={ownedCosmetics}
            completedActivities={completedActivities}
            earnedBadgeCodes={earnedBadgeCodes}
            justLeveledUp={justLeveledUp}
            contributions={contributions}
            subscriptionPlan={subscriptionPlan}
            onChangePlan={handleChangePlan}
            onReviewContribution={handleReviewContribution}
            onClaimXpActivity={handleClaimXpActivity}
            onEquipOrBuyCosmetic={handleEquipOrBuyCosmetic}
            onUpdateProfile={handleUpdateProfile}
            onChangeLocale={handleChangeLocale}
            onSaveSettings={(next) => {
              setSettings(next);
              saveUserDiveSettings(profile.id, next);
            }}
            onImportToNewLog={(imp) => {
              setPendingComputerImport(imp);
              setTab('log');
            }}
            onLogout={async () => {
              await signOutAll();
              setSession(null);
            }}
            onGoStamps={() => setTab('stamps')}
            onGoWorld={() => setTab('world')}
            onGoSettings={() => setTab('settings')}
            onToast={showToast}
          />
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
                      setCompletedActivities((prev) => new Set(prev).add('act-quiz'));
                      awardSafeXpAndPearls(35, 'quiz_complete', 15, '오늘의 오션 퀴즈 완료!');
                      setTab('bubu');
                    }
                  }}
                >
                  {quizIdx + 1 < QUIZ_ITEMS.length ? '다음 문항' : '피드로 돌아가기'}
                </button>
              </div>
            )}
          </div>
        )}

        {/* 10. FREEDIVING TRAINING GOALS & COMPETITIONS HUB */}
        {tab === 'freedive' && (
          <FreediveHubScreen
            dives={dives}
            locale={locale}
            onLogNewFreedive={() => {
              setMode('freedive');
              setComposerContext({});
              setTab('log');
            }}
            onNotify={showToast}
            onRewardXp={(amt, reason) => awardSafeXpAndPearls(amt, 'community_verify', Math.max(5, Math.round(amt / 2)), `${reason} (+${amt} XP)`)}
          />
        )}

        {/* 11. TOGETHER COMMUNITY (함께가요 · 투어모집 · 게시판) */}
        {tab === 'together' && (
          <TogetherCommunityScreen
            profile={profile}
            locale={locale}
            diveCount={dives.length}
            onUpdateProfile={handleUpdateProfile}
            onNotify={showToast}
            onRewardXp={(amt, reason) => awardSafeXpAndPearls(amt, 'community_verify', Math.max(5, Math.round(amt / 2)), `${reason} (+${amt} XP)`)}
          />
        )}
      </main>

      {/* Linked Buddy Dive Log Modal (Instagram-style Mention -> Friend Log Cross-View) */}
      {buddyModal && (
        <div
          style={{ position: 'fixed', inset: 0, background: 'rgba(12,24,31,.6)', display: 'flex', alignItems: 'flex-end', justifyContent: 'center', zIndex: 55, padding: 14 }}
          onClick={(e) => { if (e.target === e.currentTarget) setBuddyModal(null); }}
        >
          <div className="card card-paper" style={{ width: '100%', maxWidth: 410, margin: 0, maxHeight: '85vh', overflowY: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <span className="pill" style={{ background: '#EAFAF7', color: '#0D9E88' }}>버디 로그 상호 연계됨</span>
              <button type="button" className="pill" style={{ border: 'none', cursor: 'pointer' }} onClick={() => setBuddyModal(null)}>닫기</button>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
              <div style={{ width: 42, height: 42, borderRadius: '50%', background: '#17323D', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900, fontSize: 15 }}>
                {buddyModal.buddy.displayName.slice(0, 1)}
              </div>
              <div>
                <div style={{ fontWeight: 800, fontSize: 15 }}>
                  {buddyModal.buddy.displayName} <span style={{ color: 'var(--c-primary-deep)', fontSize: 13 }}>{buddyModal.buddy.handle}</span>
                </div>
                <div style={{ fontSize: 11, color: 'var(--p-text-sub)', fontWeight: 700 }}>
                  {buddyModal.buddy.agency ?? 'PADI'} {buddyModal.buddy.level ?? 'AOW'} · #{buddyModal.buddy.linkedDiveSummary?.diveNum ?? buddyModal.dive.num + 12} · {buddyModal.dive.site}
                </div>
              </div>
            </div>

            {buddyModal.buddy.linkedDiveSummary?.photoPreviewUrl && (
              <img
                src={buddyModal.buddy.linkedDiveSummary.photoPreviewUrl}
                alt={buddyModal.buddy.displayName}
                style={{ width: '100%', borderRadius: 14, maxHeight: 175, objectFit: 'cover', marginBottom: 10 }}
              />
            )}

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6, textAlign: 'center', background: '#FFFFFF', borderRadius: 12, padding: 8, border: '1px solid var(--p-border)', marginBottom: 10 }}>
              <div><strong>{buddyModal.buddy.linkedDiveSummary?.depthM ?? buddyModal.dive.depthM}m</strong><div style={{ fontSize: 10, opacity: 0.75 }}>친구 최대수심</div></div>
              <div><strong>{buddyModal.buddy.linkedDiveSummary?.durationMin ?? buddyModal.dive.durationMin}분</strong><div style={{ fontSize: 10, opacity: 0.75 }}>함께한 시간</div></div>
              <div><strong>{buddyModal.dive.date}</strong><div style={{ fontSize: 10, opacity: 0.75 }}>동일 투어</div></div>
            </div>

            <div className="handwrite" style={{ background: '#FFFFFF', borderRadius: 12, padding: '8px 10px', border: '1px dashed var(--p-border)', marginBottom: 10 }}>
              “{buddyModal.buddy.linkedDiveSummary?.note ?? `${buddyModal.dive.site}에서 함께한 멋진 다이빙!`}”
            </div>

            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 10 }}>
              {(buddyModal.buddy.linkedDiveSummary?.species ?? buddyModal.dive.species).map((sp) => (
                <span key={sp} className="pill" style={{ padding: '2px 8px 2px 4px' }}>
                  <SpeciesIcon speciesName={sp} size={16} /> {sp}
                </span>
              ))}
            </div>

            {buddyModal.buddy.linkedDiveSummary?.stampedBy && (
              <div style={{ fontSize: 11, fontWeight: 700, color: '#9B6207', marginBottom: 10 }}>
                공동 투어 도장: {buddyModal.buddy.linkedDiveSummary.stampedBy}
              </div>
            )}

            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                awardSafeXpAndPearls(15, 'buddy_tag', 5, `${buddyModal.buddy.handle} 버디와 상호 하이파이브 완료!`);
                setBuddyModal(null);
              }}
            >
              버디 로그에 하이파이브 (+15 XP)
            </button>
          </div>
        </div>
      )}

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
            <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
              <div style={{ fontSize: 11, fontWeight: 800, color: 'var(--c-text-sub)' }}>구독 플랜별 테스트 계정</div>
              <button className="btn btn-white btn-sm" style={{ width: '100%', justifyContent: 'space-between', padding: '0 14px' }} onClick={() => { setSession(loginAsDevAccount('diver')); navigateTab('feed'); setAccountModal(false); }}>
                <span>다이버 · 무료 (프리)</span>
                <span className="pill" style={{ background: '#F0F5F7', color: '#536E7A' }}>Free</span>
              </button>
              <button className="btn btn-primary btn-sm" style={{ width: '100%', justifyContent: 'space-between', padding: '0 14px' }} onClick={() => { setSession(loginAsDevAccount('diver_openwater')); navigateTab('feed'); setAccountModal(false); }}>
                <span>다이버 · 오픈워터 (기본플랜)</span>
                <span className="pill" style={{ background: 'rgba(255,255,255,0.25)', color: '#fff' }}>OW 월구독</span>
              </button>
              <button className="btn btn-sm" style={{ width: '100%', justifyContent: 'space-between', padding: '0 14px', background: '#7B4FD6', color: '#fff', boxShadow: '0 4px 0 #5B35AD' }} onClick={() => { setSession(loginAsDevAccount('diver_advanced')); navigateTab('feed'); setAccountModal(false); }}>
                <span>다이버 · 어드밴스드 (고급플랜)</span>
                <span className="pill" style={{ background: 'rgba(255,255,255,0.22)', color: '#fff' }}>ADV 연구독</span>
              </button>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 7, marginTop: 2 }}>
                <button className="btn btn-white btn-sm" style={{ width: '100%' }} onClick={() => { setSession(loginAsDevAccount('instructor')); navigateTab('stamps'); setAccountModal(false); }}>
                  <AppIcon name="stamp" size={16} color="#C2621F" />
                  <span>강사</span>
                </button>
                <button className="btn btn-white btn-sm" style={{ width: '100%' }} onClick={() => { setSession(loginAsDevAccount('resort')); navigateTab('stamps'); setAccountModal(false); }}>
                  <AppIcon name="resort" size={16} color="#0D9E88" />
                  <span>리조트</span>
                </button>
              </div>
              <button className="btn btn-white btn-sm" style={{ width: '100%' }} onClick={() => { navigateTab('bubu'); setAccountModal(false); }}>
                <AppIcon name="settings" size={16} />
                <span>마이 · 프로필 · 설정</span>
              </button>
              <button
                className="btn btn-white btn-sm"
                style={{ width: '100%', color: 'var(--c-danger)', borderColor: 'var(--c-danger)' }}
                onClick={async () => { await signOutAll(); setSession(null); setAccountModal(false); }}
              >
                <AppIcon name="logout" size={16} color="#E05A63" />
                <span>로그아웃</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Floating Action Button for Instant New Dive Log */}
      {tab !== 'log' && (
        <button
          type="button"
          className="tab-fab"
          aria-label="New Dive Log"
          onClick={() => {
            setComposerContext({});
            navigateTab('log');
          }}
        >
          <AppIcon name="plus" size={26} color="#fff" />
        </button>
      )}

      {/* 5-Tab Bottom Navigation: 로그북 · 다이브맵 · 함께가요 · 도감 · 마이 (탭 클릭 시 항상 최상단 스크롤!) */}
      <nav className="tab-bar" aria-label="Main Tabs">
        <button className={`tab-btn ${tab === 'feed' || tab === 'tours' || tab === 'detail' ? 'active' : ''}`} onClick={() => navigateTab('feed')}>
          <AppIcon name="feed" size={20} />
          <span style={{ marginTop: 2 }}>{ui('nav.feed')}</span>
        </button>
        <button className={`tab-btn ${tab === 'world' ? 'active' : ''}`} onClick={() => navigateTab('world')}>
          <AppIcon name="world" size={20} />
          <span style={{ marginTop: 2 }}>{ui('nav.world')}</span>
        </button>
        <button className={`tab-btn ${tab === 'together' ? 'active' : ''}`} onClick={() => navigateTab('together')}>
          <AppIcon name="users" size={20} />
          <span style={{ marginTop: 2 }}>{ui('nav.together')}</span>
        </button>
        <button
          className={`tab-btn ${(isInstructor || isResort ? tab === 'stamps' || tab === 'stampEditor' : tab === 'species') ? 'active' : ''}`}
          onClick={() => navigateTab(isInstructor || isResort ? 'stamps' : 'species')}
        >
          <AppIcon name={isResort ? 'resort' : isInstructor ? 'stamp' : 'species'} size={20} />
          <span style={{ marginTop: 2 }}>{isResort ? ui('nav.resort') : isInstructor ? ui('nav.issue') : ui('nav.species')}</span>
        </button>
        <button className={`tab-btn ${tab === 'bubu' || tab === 'quiz' ? 'active' : ''}`} onClick={() => navigateTab('bubu')}>
          <AppIcon name="bubu" size={22} />
          <span style={{ marginTop: 2 }}>{ui('nav.bubu')}</span>
        </button>
      </nav>
    </div>
  );
}
