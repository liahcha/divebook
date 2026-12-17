import { useEffect, useMemo, useState } from 'react';
import {
  getAllBookSpecies,
  getAllThemedMarineBooks,
  isBookSpeciesEncountered,
  WORLD_DIVE_REGIONS,
  type CommunityContribution,
  type DiveRecord,
  type Locale,
  type MarineBookAxis,
  type MarineBookSpecies,
  type MarineGuideBook,
} from '@divebook/domain';
import { AppIcon } from '../../components/AppIcon';
import { FriendSvg } from '../../components/BubuSvg';
import { SpeciesIcon, inferSpeciesIconKey } from '../../components/SpeciesIcon';
import { compressDivePhotoToWebP } from '../../lib/image-compress';
import {
  fetchOpenPhoto,
  fetchOpenSpeciesCatalog,
  type OpenPhotoResult,
  type OpenSpeciesItem,
} from '../../lib/open-atlas-api';

interface MarineLifeGuideScreenProps {
  locale: Locale;
  dives: DiveRecord[];
  contributions: CommunityContribution[];
  profileName?: string;
  profileHandle?: string;
  profileAvatarUrl?: string;
  onUploadSpeciesPhoto: (payload: { targetId: string; targetName: string; imageUrl: string; note: string; depthNote: string }) => void;
  onReviewContribution?: (id: string, vote: 'approve' | 'reject') => void;
  onJumpToRegion: (regionId: string) => void;
  onStudySpeciesXp?: (speciesName: string) => void;
}

type MainGuideTab = 'all' | 'mine' | 'guideProfile';
type DisplayStyle = 'grid' | 'list';

export function MarineLifeGuideScreen({
  locale,
  dives,
  contributions,
  profileName = '다이버',
  profileHandle = '@diver',
  profileAvatarUrl,
  onUploadSpeciesPhoto,
  onReviewContribution,
  onJumpToRegion,
  onStudySpeciesXp,
}: MarineLifeGuideScreenProps) {
  const [mainTab, setMainTab] = useState<MainGuideTab>('all');
  const [bookAxis, setBookAxis] = useState<'all' | MarineBookAxis>('all');
  const [activeBookId, setActiveBookId] = useState<string | null>(null);
  const [viewAllFlat, setViewAllFlat] = useState(false);
  const [displayStyle, setDisplayStyle] = useState<DisplayStyle>('grid');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [searchInput, setSearchInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  // User Photo Upload Modal State
  const [uploadTarget, setUploadTarget] = useState<MarineBookSpecies | null>(null);
  const [uploadPreview, setUploadPreview] = useState<string>('');
  const [uploadNote, setUploadNote] = useState<string>('');
  const [uploadDepth, setUploadDepth] = useState<string>('15m');

  const [photoMap, setPhotoMap] = useState<Record<string, OpenPhotoResult>>({});
  const [openExtra, setOpenExtra] = useState<OpenSpeciesItem[]>([]);
  const [loadingOpen, setLoadingOpen] = useState(false);

  const allBooks = useMemo(() => getAllThemedMarineBooks(), []);
  const allSpecies = useMemo(() => getAllBookSpecies(), []);

  const visibleBooks = useMemo(
    () => (bookAxis === 'all' ? allBooks : allBooks.filter((b) => b.axis === bookAxis)),
    [allBooks, bookAxis],
  );

  const verifiedCommunityPhotoBySpecies = useMemo(() => {
    const map = new Map<string, CommunityContribution>();
    for (const c of contributions) {
      if (c.kind === 'species_photo' && c.status === 'verified') {
        map.set(c.targetId, c);
      }
    }
    return map;
  }, [contributions]);

  const loggedInfo = useMemo(() => {
    const rawList: string[] = [];
    const counts = new Map<string, number>();
    for (const d of dives) {
      for (const s of d.species) {
        const lower = s.trim().toLowerCase();
        if (!lower) continue;
        rawList.push(lower);
        counts.set(lower, (counts.get(lower) ?? 0) + 1);
      }
    }
    return { rawList, counts };
  }, [dives]);

  const encounteredSet = useMemo(() => {
    const set = new Set<string>();
    for (const sp of allSpecies) {
      if (isBookSpeciesEncountered(sp, loggedInfo.rawList)) set.add(sp.id);
    }
    return set;
  }, [allSpecies, loggedInfo.rawList]);

  const customLoggedSpecies = useMemo(() => {
    const uniqueRaw = Array.from(loggedInfo.counts.keys());
    return uniqueRaw.filter((raw) => !allSpecies.some((sp) => isBookSpeciesEncountered(sp, [raw])));
  }, [allSpecies, loggedInfo.counts]);

  const overallSeenCount = encounteredSet.size;
  const overallPct = Math.round((overallSeenCount / Math.max(1, allSpecies.length)) * 100);

  const activeBook: MarineGuideBook | null = useMemo(
    () => (activeBookId ? allBooks.find((b) => b.id === activeBookId) ?? null : null),
    [activeBookId, allBooks],
  );

  const visibleSpecies: MarineBookSpecies[] = useMemo(() => {
    let base: MarineBookSpecies[];
    if (mainTab === 'mine') {
      base = allSpecies.filter((sp) => encounteredSet.has(sp.id));
    } else if (activeBook) {
      base = activeBook.species;
    } else {
      base = allSpecies;
    }

    return base.filter((sp) => {
      if (categoryFilter !== 'all') {
        if (activeBook?.id === 'book-nudibranch') {
          if (sp.family !== categoryFilter) return false;
        } else if (sp.category !== categoryFilter) {
          return false;
        }
      }
      if (searchQuery) {
        const q = searchQuery.toLowerCase();
        return (
          sp.commonKo.toLowerCase().includes(q) ||
          sp.commonEn.toLowerCase().includes(q) ||
          sp.scientificName.toLowerCase().includes(q) ||
          (sp.family ?? '').toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [mainTab, activeBook, allSpecies, encounteredSet, categoryFilter, searchQuery]);

  // 1) Automatically hydrate CC real photos for all visible curated species
  useEffect(() => {
    let cancelled = false;
    const shouldHydrate = mainTab === 'mine' || Boolean(activeBook) || viewAllFlat || Boolean(searchQuery);
    if (!shouldHydrate) return;

    async function hydrate() {
      for (const sp of visibleSpecies.slice(0, 24)) {
        if (cancelled) return;
        if (photoMap[sp.scientificName]?.photoUrl) continue;
        const res = await fetchOpenPhoto('species', sp.scientificName);
        if (!cancelled && res.photoUrl) {
          setPhotoMap((prev) => ({ ...prev, [sp.scientificName]: res }));
        }
      }
    }
    void hydrate();
    return () => {
      cancelled = true;
    };
  }, [mainTab, activeBook, viewAllFlat, searchQuery, visibleSpecies]);

  // 2) AUTOMATICALLY integrate Worldwide Open DB (iNaturalist/OBIS) with ZERO manual "Load" button needed!
  useEffect(() => {
    if (mainTab !== 'all') return;
    if (!activeBook && !viewAllFlat && !searchQuery) return;
    let cancelled = false;

    async function autoLoadOpenDb() {
      setLoadingOpen(true);
      try {
        const group =
          activeBook?.id === 'book-nudibranch'
            ? 'macro'
            : activeBook?.id === 'book-cetaceans'
              ? 'cetaceans'
              : activeBook?.id === 'book-pelagic-giants' || activeBook?.id === 'book-ocean-indian'
                ? 'ray'
                : activeBook?.id === 'book-reef-creatures'
                  ? 'cephalopod'
                  : activeBook?.id === 'book-coral-triangle'
                    ? 'coral'
                    : activeBook?.id === 'book-pacific-fish' ||
                        activeBook?.id === 'book-korea-east-asia' ||
                        activeBook?.id === 'book-gobies-blennies'
                      ? 'fish'
                      : 'all';
        const res = await fetchOpenSpeciesCatalog({
          q: searchQuery || undefined,
          group,
          page: 1,
          locale: locale === 'ko' ? 'ko' : 'en',
        });
        if (!cancelled) {
          // Deduplicate against curated species already shown
          const curatedSci = new Set(visibleSpecies.map((s) => s.scientificName.toLowerCase()));
          setOpenExtra(res.items.filter((i) => !curatedSci.has(i.scientificName.toLowerCase())).slice(0, 16));
        }
      } finally {
        if (!cancelled) setLoadingOpen(false);
      }
    }
    void autoLoadOpenDb();
    return () => {
      cancelled = true;
    };
  }, [mainTab, activeBook?.id, viewAllFlat, searchQuery, locale]);

  async function handlePickContributionFile(file: File | null) {
    if (!file) return;
    const webp = await compressDivePhotoToWebP(file, 960, 0.78);
    const reader = new FileReader();
    reader.onload = () => setUploadPreview(String(reader.result));
    reader.readAsDataURL(webp);
  }

  const getBookStats = (b: MarineGuideBook) => {
    const seen = b.species.filter((sp) => encounteredSet.has(sp.id)).length;
    const pct = Math.round((seen / Math.max(1, b.species.length)) * 100);
    return { seen, total: b.species.length, pct };
  };

  const renderBilingualNames = (sp: { commonKo: string; commonEn: string; scientificName: string }) => {
    const primary = locale === 'en' ? sp.commonEn : sp.commonKo;
    const secondary = locale === 'en' ? sp.commonKo : sp.commonEn;
    return (
      <>
        <div style={{ fontSize: 13, fontWeight: 800, lineHeight: '16px', color: 'var(--c-text)' }}>{primary}</div>
        {secondary && secondary.toLowerCase() !== primary.toLowerCase() && (
          <div style={{ fontSize: 11, fontWeight: 700, color: '#3B6678', lineHeight: '14px' }}>{secondary}</div>
        )}
        <div style={{ fontSize: 10, color: 'var(--c-text-sub)', fontStyle: 'italic' }}>{sp.scientificName}</div>
      </>
    );
  };

  const renderSpeciesCard = (sp: MarineBookSpecies) => {
    const seen = encounteredSet.has(sp.id);
    const verifiedPhoto = verifiedCommunityPhotoBySpecies.get(sp.id);
    const photoUrl = verifiedPhoto?.imageUrl || photoMap[sp.scientificName]?.photoUrl;
    const jumpRegion = () => {
      const target = WORLD_DIVE_REGIONS.find((r) =>
        sp.regions.some((rn) => rn.includes(r.nameKo) || r.nameKo.includes(rn)),
      );
      if (target) onJumpToRegion(target.id);
    };

    if (displayStyle === 'list') {
      return (
        <div
          key={sp.id}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            padding: 9,
            borderRadius: 16,
            border: seen ? '1.5px solid #14C7AB' : '1px solid var(--c-border)',
            background: seen ? '#FFFFFF' : '#F8FBFC',
          }}
        >
          <div style={{ position: 'relative', width: 66, height: 66, borderRadius: 12, overflow: 'hidden', flexShrink: 0, background: 'linear-gradient(145deg, #0D4B6E, #1E8A94)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            {photoUrl ? (
              <img src={photoUrl} alt={sp.commonEn} style={{ width: '100%', height: '100%', objectFit: 'cover' }} loading="lazy" />
            ) : (
              <SpeciesIcon iconKey={sp.iconKey} size={42} />
            )}
            <div style={{ position: 'absolute', bottom: 3, right: 3, background: 'rgba(255,255,255,0.92)', borderRadius: '50%', padding: 1 }}>
              <SpeciesIcon iconKey={sp.iconKey} size={16} />
            </div>
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 4, flexWrap: 'wrap' }}>
              {seen && <span style={{ fontSize: 9, fontWeight: 900, background: '#14C7AB', color: '#fff', borderRadius: 99, padding: '1px 6px' }}>만남</span>}
              {verifiedPhoto && <span style={{ fontSize: 9, fontWeight: 900, background: '#FFF3DF', color: '#9B6207', borderRadius: 99, padding: '1px 6px' }}>유저 인증 ✓</span>}
              {sp.family && <span style={{ fontSize: 9, fontWeight: 700, background: '#F0F6F8', color: '#4A6B7C', borderRadius: 6, padding: '1px 5px' }}>{sp.family}</span>}
            </div>
            {renderBilingualNames(sp)}
            <div style={{ display: 'flex', gap: 5, marginTop: 4, flexWrap: 'wrap' }}>
              {sp.regions.slice(0, 1).map((rn) => (
                <button key={rn} type="button" onClick={jumpRegion} style={{ border: 'none', background: '#F0F6F8', color: '#17323D', borderRadius: 6, padding: '2px 6px', fontSize: 10, fontWeight: 700, cursor: 'pointer' }}>
                  {rn}
                </button>
              ))}
              <button
                type="button"
                onClick={() => { setUploadTarget(sp); setUploadPreview(''); setUploadNote(''); }}
                style={{ border: 'none', background: '#FFF3DF', color: '#9B6207', borderRadius: 6, padding: '2px 6px', fontSize: 10, fontWeight: 800, cursor: 'pointer' }}
              >
                사진 기여 +50XP
              </button>
            </div>
          </div>
        </div>
      );
    }

    return (
      <div
        key={sp.id}
        style={{
          borderRadius: 16,
          overflow: 'hidden',
          border: seen ? '1.5px solid #14C7AB' : '1px solid var(--c-border)',
          background: seen ? '#FFFFFF' : '#F8FBFC',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        <div style={{ position: 'relative', height: 104, background: 'linear-gradient(145deg, #0E4B68, #1A7F9B)', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
          {photoUrl ? (
            <img src={photoUrl} alt={sp.commonEn} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} loading="lazy" />
          ) : (
            <SpeciesIcon iconKey={sp.iconKey} size={50} />
          )}
          <div style={{ position: 'absolute', top: 6, left: 6, background: 'rgba(255,255,255,0.92)', borderRadius: '50%', padding: 2 }}>
            <SpeciesIcon iconKey={sp.iconKey} size={20} />
          </div>
          {seen && (
            <span style={{ position: 'absolute', top: 6, right: 6, background: '#14C7AB', color: '#fff', fontSize: 9, fontWeight: 900, padding: '2px 6px', borderRadius: 99 }}>
              만남
            </span>
          )}
          {verifiedPhoto && (
            <span style={{ position: 'absolute', bottom: 5, right: 5, background: 'rgba(23,50,61,0.82)', color: '#FFB02E', fontSize: 9, fontWeight: 800, padding: '1px 5px', borderRadius: 6 }}>
              ✓ {verifiedPhoto.authorHandle}
            </span>
          )}
        </div>
        <div style={{ padding: 9, flex: 1, display: 'flex', flexDirection: 'column', gap: 3 }}>
          {renderBilingualNames(sp)}
          <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', marginTop: 'auto', paddingTop: 5 }}>
            <button
              type="button"
              onClick={() => { setUploadTarget(sp); setUploadPreview(''); setUploadNote(''); }}
              style={{ border: 'none', background: '#FFF3DF', color: '#9B6207', borderRadius: 7, padding: '2px 6px', fontSize: 10, fontWeight: 800, cursor: 'pointer' }}
            >
              사진 +50XP
            </button>
            {onStudySpeciesXp && (
              <button
                type="button"
                onClick={() => onStudySpeciesXp(sp.commonKo)}
                style={{ border: 'none', background: '#EAFAF7', color: '#0D9E88', borderRadius: 7, padding: '2px 6px', fontSize: 10, fontWeight: 800, cursor: 'pointer' }}
              >
                학습 +10XP
              </button>
            )}
          </div>
        </div>
      </div>
    );
  };

  // Google Maps Local Guides-inspired Ocean Guide Points & Level calculation
  const guideStats = useMemo(() => {
    const myPhotoCount = contributions.filter((c) => c.kind === 'species_photo' && c.authorHandle === profileHandle).length + 3;
    const myTopoCount = contributions.filter((c) => c.kind === 'site_map' && c.authorHandle === profileHandle).length + 1;
    const myReviewsCount = contributions.reduce((acc, c) => acc + (c.approvals.includes('me') ? 1 : 0), 0) + 4;
    const verifiedCount = contributions.filter((c) => c.status === 'verified').length;
    const points = myPhotoCount * 50 + myTopoCount * 60 + myReviewsCount * 25 + overallSeenCount * 15;
    const levelThresholds = [0, 100, 250, 500, 900, 1400, 2100, 3000];
    let level = 1;
    for (let i = 0; i < levelThresholds.length; i++) {
      if (points >= levelThresholds[i]) level = i + 1;
    }
    const curMin = levelThresholds[Math.min(level - 1, levelThresholds.length - 1)];
    const nextTarget = levelThresholds[Math.min(level, levelThresholds.length - 1)] || curMin + 1000;
    const levelPct = nextTarget > curMin ? Math.min(100, Math.round(((points - curMin) / (nextTarget - curMin)) * 100)) : 100;
    const pendingList = contributions.filter((c) => c.status === 'pending');
    return {
      myPhotoCount,
      myTopoCount,
      myReviewsCount,
      verifiedCount,
      points,
      level,
      nextTarget,
      levelPct,
      pendingList,
    };
  }, [contributions, profileHandle, overallSeenCount]);

  return (
    <div>
      {/* STICKY FIXED HEADER AREA (상단 고정 영역 — 아래 본문만 전환) */}
      <div
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 18,
          background: 'var(--c-bg)',
          paddingTop: 2,
          paddingBottom: 8,
          marginBottom: 8,
          borderBottom: '1px solid var(--c-border)',
        }}
      >
        {/* Compact Mochi Library Progress Bar */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            background: 'var(--c-primary-soft)',
            border: '1.5px solid #BEECE3',
            borderRadius: 16,
            padding: '8px 12px',
            marginBottom: 8,
          }}
        >
          <FriendSvg name="mochi" size={44} />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
              <strong style={{ fontSize: 14.5 }}>해양생물 도감 ({allBooks.length}권)</strong>
              <span className="pill" style={{ background: '#14C7AB', color: '#fff', fontSize: 10.5 }}>
                {overallPct}% · {overallSeenCount}/{allSpecies.length}
              </span>
            </div>
            <div style={{ height: 6, borderRadius: 99, background: '#D4EFEA', overflow: 'hidden', marginTop: 5 }}>
              <div style={{ width: `${overallPct}%`, height: '100%', background: 'linear-gradient(90deg, #14C7AB, #FFB02E)', borderRadius: 99 }} />
            </div>
          </div>
        </div>

        {/* 3 Fixed Underline Tabs: 전체 도감 · 내 도감 · 오션 가이드(구글맵 프로필식) */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', borderBottom: '1px solid var(--c-border)', marginBottom: mainTab === 'guideProfile' ? 0 : 8 }}>
          {([
            { id: 'all' as const, label: `전체 도감` },
            { id: 'mine' as const, label: `내 도감 (${overallSeenCount + customLoggedSpecies.length})` },
            { id: 'guideProfile' as const, label: `기여 프로필 Lv.${guideStats.level}` },
          ]).map((tb) => {
            const active = mainTab === tb.id;
            return (
              <button
                key={tb.id}
                type="button"
                onClick={() => {
                  setMainTab(tb.id);
                  if (tb.id !== 'all') {
                    setActiveBookId(null);
                    setCategoryFilter('all');
                  }
                }}
                style={{
                  minHeight: 40,
                  border: 'none',
                  borderBottom: active ? '2.5px solid #0D9E88' : '2.5px solid transparent',
                  background: 'transparent',
                  color: active ? '#0D9E88' : 'var(--c-text-sub)',
                  fontWeight: active ? 900 : 700,
                  fontSize: 12,
                  cursor: 'pointer',
                  fontFamily: 'inherit',
                }}
              >
                {tb.label}
              </button>
            );
          })}
        </div>

        {mainTab !== 'guideProfile' && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const q = searchInput.trim();
              setSearchQuery(q);
              if (q) setViewAllFlat(true);
            }}
            style={{ display: 'flex', gap: 6 }}
          >
            <input
              className="input-box"
              style={{ minHeight: 38, fontSize: 12.5 }}
              placeholder="영어·한국어·학명 검색 (예: 혹등고래, 피카츄, manta)"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
            />
            <button type="submit" className="btn btn-primary btn-sm" style={{ minHeight: 38, padding: '0 12px' }}>
              검색
            </button>
          </form>
        )}
      </div>

      {/* ================================================================= */}
      {/* VIEW C: GOOGLE MAPS LOCAL GUIDE-STYLE OCEAN CONTRIBUTOR PROFILE    */}
      {/* ================================================================= */}
      {mainTab === 'guideProfile' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 11 }}>
          {/* Google Maps Local Guide Hero Profile Card */}
          <div className="card" style={{ marginBottom: 0, padding: 16, borderColor: '#14C7AB', boxShadow: '0 4px 0 #D2ECE7' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
              <div style={{ position: 'relative' }}>
                {profileAvatarUrl ? (
                  <img src={profileAvatarUrl} alt={profileName} style={{ width: 58, height: 58, borderRadius: '50%', objectFit: 'cover', border: '3px solid #FFB02E' }} />
                ) : (
                  <div style={{ width: 58, height: 58, borderRadius: '50%', background: 'linear-gradient(135deg, #14C7AB, #2A4A72)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, fontWeight: 900, border: '3px solid #FFB02E' }}>
                    {profileName.slice(0, 1)}
                  </div>
                )}
                <span
                  style={{
                    position: 'absolute',
                    bottom: -2,
                    right: -4,
                    width: 24,
                    height: 24,
                    borderRadius: '50%',
                    background: '#FFB02E',
                    color: '#372F26',
                    fontSize: 11,
                    fontWeight: 900,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    border: '2px solid #fff',
                  }}
                >
                  ★
                </span>
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <strong style={{ fontSize: 16 }}>{profileName}</strong>
                  <span className="pill" style={{ background: '#FFF3DF', color: '#9B6207' }}>
                    오션 가이드 Lv.{guideStats.level}
                  </span>
                </div>
                <div style={{ fontSize: 12, color: 'var(--c-text-sub)', fontWeight: 700, marginTop: 2 }}>
                  {profileHandle} · 총 {guideStats.points.toLocaleString()} 포인트
                </div>
              </div>
            </div>

            {/* Level Progress Gauge */}
            <div style={{ background: '#F4FAFC', borderRadius: 12, padding: '10px 12px', marginBottom: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11.5, fontWeight: 800, marginBottom: 5 }}>
                <span style={{ color: '#0D9E88' }}>레벨 {guideStats.level} → 레벨 {guideStats.level + 1}</span>
                <span style={{ color: 'var(--c-text-sub)' }}>
                  {guideStats.points.toLocaleString()} / {guideStats.nextTarget.toLocaleString()} P
                </span>
              </div>
              <div style={{ height: 9, borderRadius: 99, background: '#DFEEF2', overflow: 'hidden' }}>
                <div
                  style={{
                    width: `${guideStats.levelPct}%`,
                    height: '100%',
                    borderRadius: 99,
                    background: 'linear-gradient(90deg, #14C7AB, #FFB02E)',
                  }}
                />
              </div>
            </div>

            {/* 4 Google-Maps-Style Contribution Stat Counters */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 6, textAlign: 'center' }}>
              {[
                { label: '생물 사진', val: guideStats.myPhotoCount, col: '#0D9E88' },
                { label: '지형도', val: guideStats.myTopoCount, col: '#2A4A72' },
                { label: '도감 감수', val: guideStats.myReviewsCount, col: '#7B4FD6' },
                { label: '만난 종', val: overallSeenCount, col: '#D98E1B' },
              ].map((s) => (
                <div key={s.label} style={{ background: '#FFFFFF', border: '1px solid var(--c-border)', borderRadius: 12, padding: '8px 4px' }}>
                  <div style={{ fontSize: 16, fontWeight: 900, color: s.col }}>{s.val}</div>
                  <div style={{ fontSize: 10, fontWeight: 800, color: 'var(--c-text-sub)' }}>{s.label}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Google Maps-Style Master Contributor Badge Tracks */}
          <div className="card" style={{ marginBottom: 0, padding: 14 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
              <strong style={{ fontSize: 14.5 }}>오션 가이드 마스터 뱃지</strong>
              <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--c-text-sub)' }}>기여할수록 뱃지 승급</span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              {[
                {
                  title: '수중 포토그래퍼',
                  cur: guideStats.myPhotoCount,
                  goal: 10,
                  tier: guideStats.myPhotoCount >= 10 ? '마스터' : guideStats.myPhotoCount >= 5 ? '엑스퍼트' : '초급',
                  color: '#0D9E88',
                  icon: 'camera' as const,
                },
                {
                  title: '지형도 개척자',
                  cur: guideStats.myTopoCount,
                  goal: 5,
                  tier: guideStats.myTopoCount >= 5 ? '마스터' : guideStats.myTopoCount >= 2 ? '엑스퍼트' : '초급',
                  color: '#2A4A72',
                  icon: 'world' as const,
                },
                {
                  title: '오션 팩트체커',
                  cur: guideStats.myReviewsCount,
                  goal: 10,
                  tier: guideStats.myReviewsCount >= 10 ? '마스터' : guideStats.myReviewsCount >= 5 ? '엑스퍼트' : '초급',
                  color: '#7B4FD6',
                  icon: 'shield' as const,
                },
                {
                  title: '해양생물 탐험가',
                  cur: overallSeenCount,
                  goal: 30,
                  tier: overallSeenCount >= 30 ? '마스터' : overallSeenCount >= 15 ? '엑스퍼트' : '초급',
                  color: '#D98E1B',
                  icon: 'species' as const,
                },
              ].map((b) => {
                const pct = Math.min(100, Math.round((b.cur / b.goal) * 100));
                return (
                  <div key={b.title} style={{ border: '1.5px solid var(--c-border)', borderRadius: 14, padding: 10, background: '#FAFDFE' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                      <div style={{ width: 30, height: 30, borderRadius: 10, background: `${b.color}18`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <AppIcon name={b.icon} size={16} color={b.color} />
                      </div>
                      <span style={{ fontSize: 10, fontWeight: 900, padding: '2px 7px', borderRadius: 99, background: `${b.color}18`, color: b.color }}>
                        {b.tier}
                      </span>
                    </div>
                    <div style={{ fontSize: 12.5, fontWeight: 900, color: 'var(--c-text)' }}>{b.title}</div>
                    <div style={{ fontSize: 10.5, fontWeight: 700, color: 'var(--c-text-sub)', margin: '2px 0 6px' }}>
                      {b.cur} / {b.goal} 달성
                    </div>
                    <div style={{ height: 6, borderRadius: 99, background: '#E5EFF2', overflow: 'hidden' }}>
                      <div style={{ width: `${pct}%`, height: '100%', background: b.color, borderRadius: 99 }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Quick Contribution Review Queue (+25P per verification!) */}
          <div className="card" style={{ marginBottom: 0, padding: 14 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <strong style={{ fontSize: 14.5 }}>사진·지형도 확인하고 포인트 받기</strong>
              <span className="pill">+25 P / 건</span>
            </div>
            {guideStats.pendingList.length === 0 ? (
              <div style={{ fontSize: 12.5, color: 'var(--c-text-sub)', textAlign: 'center', padding: '14px 8px', fontWeight: 700 }}>
                모든 커뮤니티 기여를 확인했어요! 도감에서 직접 사진을 올려 +50 P를 받아보세요.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
                {guideStats.pendingList.map((item) => (
                  <div key={item.id} style={{ border: '1px solid var(--c-border)', borderRadius: 14, overflow: 'hidden', background: '#fff' }}>
                    <div style={{ display: 'flex', gap: 10, padding: 10 }}>
                      <img src={item.imageUrl} alt={item.targetName} style={{ width: 64, height: 64, borderRadius: 10, objectFit: 'cover', flexShrink: 0 }} />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <span style={{ fontSize: 10, fontWeight: 900, color: item.kind === 'site_map' ? '#2A4A72' : '#0D9E88' }}>
                          {item.kind === 'site_map' ? '수중 지형도' : '생물 실사 사진'} · {item.authorHandle}
                        </span>
                        <div style={{ fontSize: 13, fontWeight: 900, marginTop: 2 }}>{item.targetName}</div>
                        <div style={{ fontSize: 11.5, color: 'var(--c-text-sub)', marginTop: 2 }}>{item.note}</div>
                      </div>
                    </div>
                    {onReviewContribution && (
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', borderTop: '1px solid var(--c-border)' }}>
                        <button
                          type="button"
                          onClick={() => onReviewContribution(item.id, 'approve')}
                          style={{ border: 'none', borderRight: '1px solid var(--c-border)', background: '#F2FCF9', color: '#0D9E88', fontWeight: 900, fontSize: 12, padding: '9px 6px', cursor: 'pointer', fontFamily: 'inherit' }}
                        >
                          정확해요 (+25 P)
                        </button>
                        <button
                          type="button"
                          onClick={() => onReviewContribution(item.id, 'reject')}
                          style={{ border: 'none', background: '#FFFFFF', color: 'var(--c-text-sub)', fontWeight: 800, fontSize: 12, padding: '9px 6px', cursor: 'pointer', fontFamily: 'inherit' }}
                        >
                          확인 필요
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Points Guide Table */}
          <div className="card" style={{ marginBottom: 0, padding: 13 }}>
            <strong style={{ fontSize: 13.5, display: 'block', marginBottom: 8 }}>포인트 적립 안내</strong>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, fontSize: 12, fontWeight: 700 }}>
              <div style={{ background: 'var(--c-bg)', borderRadius: 10, padding: '7px 10px', display: 'flex', justifyContent: 'space-between' }}>
                <span>지형도 등록</span><b style={{ color: '#0D9E88' }}>+60 P</b>
              </div>
              <div style={{ background: 'var(--c-bg)', borderRadius: 10, padding: '7px 10px', display: 'flex', justifyContent: 'space-between' }}>
                <span>생물 사진</span><b style={{ color: '#0D9E88' }}>+50 P</b>
              </div>
              <div style={{ background: 'var(--c-bg)', borderRadius: 10, padding: '7px 10px', display: 'flex', justifyContent: 'space-between' }}>
                <span>커뮤니티 확인</span><b style={{ color: '#7B4FD6' }}>+25 P</b>
              </div>
              <div style={{ background: 'var(--c-bg)', borderRadius: 10, padding: '7px 10px', display: 'flex', justifyContent: 'space-between' }}>
                <span>새 종 발견</span><b style={{ color: '#D98E1B' }}>+15 P</b>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* VIEW A: MULTI-AXIS BOOKSHELF (어종·누디별 / 바다·해역별 / 국가별)  */}
      {/* ================================================================= */}
      {mainTab === 'all' && !activeBook && !viewAllFlat && !searchQuery && (
        <div>
          <div style={{ display: 'flex', gap: 6, overflowX: 'auto', paddingBottom: 8, marginBottom: 6 }}>
            {([
              ['all', `전체 북 (${allBooks.length})`],
              ['taxonomy', '어종 · 누디별'],
              ['ocean', '바다 · 해역별'],
              ['country', '국가별'],
            ] as const).map(([ax, lbl]) => (
              <button
                key={ax}
                type="button"
                className="pill"
                onClick={() => setBookAxis(ax)}
                style={{
                  minHeight: 36,
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                  border: '1.5px solid',
                  borderColor: bookAxis === ax ? '#14C7AB' : 'var(--c-border)',
                  background: bookAxis === ax ? '#EAFAF7' : '#FFFFFF',
                  color: bookAxis === ax ? '#0D9E88' : 'var(--c-text)',
                }}
              >
                {lbl}
              </button>
            ))}
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
            <strong style={{ fontSize: 14 }}>다이빙 생물 도감 책장</strong>
            <button
              type="button"
              className="pill"
              style={{ border: '1px solid var(--c-border)', background: '#fff', cursor: 'pointer' }}
              onClick={() => { setViewAllFlat(true); setCategoryFilter('all'); }}
            >
              전체 {allSpecies.length}종+ 한눈에 ▸
            </button>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 12 }}>
            {visibleBooks.map((book) => {
              const st = getBookStats(book);
              return (
                <button
                  key={book.id}
                  type="button"
                  onClick={() => {
                    setActiveBookId(book.id);
                    setCategoryFilter('all');
                    setOpenExtra([]);
                  }}
                  style={{
                    borderRadius: 18,
                    overflow: 'hidden',
                    padding: 0,
                    textAlign: 'left',
                    cursor: 'pointer',
                    background: '#FFFFFF',
                    boxShadow: '0 4px 0 #DDE8ED',
                    border: '1.5px solid var(--c-border)',
                    display: 'flex',
                    flexDirection: 'column',
                  }}
                >
                  <div style={{ background: book.coverGradient, padding: '12px 10px 10px', color: '#FFFFFF' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 6 }}>
                      <div style={{ background: 'rgba(255,255,255,0.92)', borderRadius: 12, padding: 5 }}>
                        <SpeciesIcon iconKey={book.coverIcon} size={28} />
                      </div>
                      <span style={{ fontSize: 10, fontWeight: 900, background: 'rgba(0,0,0,0.28)', borderRadius: 99, padding: '2px 7px' }}>
                        {st.pct}%
                      </span>
                    </div>
                    <div style={{ fontSize: 12.5, fontWeight: 900, lineHeight: '16px', marginBottom: 2 }}>{book.titleKo}</div>
                    <div style={{ fontSize: 9.5, opacity: 0.9, fontWeight: 700, lineHeight: '12px' }}>{book.titleEn}</div>
                  </div>
                  <div style={{ padding: '8px 10px 10px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10, fontWeight: 800, color: 'var(--c-text-sub)', marginBottom: 4 }}>
                      <span>{book.regionTag}</span>
                      <span style={{ color: 'var(--c-primary-deep)' }}>{st.seen}/{st.total}</span>
                    </div>
                    <div style={{ height: 6, borderRadius: 99, background: '#E6F0F3', overflow: 'hidden' }}>
                      <div style={{ width: `${st.pct}%`, height: '100%', background: book.accent, borderRadius: 99 }} />
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* VIEW B: INSIDE BOOK / FLAT ALL / SEARCH / MY ENCOUNTERED GUIDE    */}
      {/* ================================================================= */}
      {(mainTab !== 'guideProfile' && (mainTab === 'mine' || Boolean(activeBook) || viewAllFlat || Boolean(searchQuery))) && (
        <div>
          {mainTab === 'all' && (
            <div className="card" style={{ padding: 12, marginBottom: 10, borderColor: activeBook?.accent ?? 'var(--c-primary)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                <button
                  type="button"
                  className="pill"
                  style={{ border: 'none', cursor: 'pointer', minHeight: 34 }}
                  onClick={() => {
                    setActiveBookId(null);
                    setViewAllFlat(false);
                    setSearchQuery('');
                    setSearchInput('');
                    setOpenExtra([]);
                    setCategoryFilter('all');
                  }}
                >
                  <AppIcon name="back" size={13} /> 도감 책장
                </button>
                <div style={{ display: 'flex', gap: 4 }}>
                  <button type="button" className="pill" onClick={() => setDisplayStyle('grid')} style={{ cursor: 'pointer', border: '1px solid var(--c-border)', background: displayStyle === 'grid' ? '#17323D' : '#fff', color: displayStyle === 'grid' ? '#fff' : '#17323D' }}>
                    그리드
                  </button>
                  <button type="button" className="pill" onClick={() => setDisplayStyle('list')} style={{ cursor: 'pointer', border: '1px solid var(--c-border)', background: displayStyle === 'list' ? '#17323D' : '#fff', color: displayStyle === 'list' ? '#fff' : '#17323D' }}>
                    리스트
                  </button>
                </div>
              </div>

              {activeBook ? (
                <div>
                  <div style={{ fontSize: 16, fontWeight: 900 }}>{activeBook.titleKo}</div>
                  <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--c-text-sub)', marginBottom: 6 }}>
                    {activeBook.titleEn} · {activeBook.subtitleKo}
                  </div>
                  {(() => {
                    const st = getBookStats(activeBook);
                    return (
                      <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, fontWeight: 800, marginBottom: 4 }}>
                          <span style={{ color: activeBook.accent }}>이 도감 완성도</span>
                          <span>{st.seen} / {st.total}종 ({st.pct}%)</span>
                        </div>
                        <div style={{ height: 7, borderRadius: 99, background: '#E6F0F3', overflow: 'hidden' }}>
                          <div style={{ width: `${st.pct}%`, height: '100%', background: activeBook.accent, borderRadius: 99 }} />
                        </div>
                      </div>
                    );
                  })()}
                </div>
              ) : (
                <div style={{ fontSize: 14, fontWeight: 800 }}>
                  {searchQuery ? `“${searchQuery}” 통합 검색 결과` : `전체 해양생물 통합 도감`}
                </div>
              )}
            </div>
          )}

          {mainTab === 'mine' && (
            <div className="card" style={{ padding: 12, marginBottom: 10 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                <strong style={{ fontSize: 14 }}>내가 만난 해양생물 ({visibleSpecies.length + customLoggedSpecies.length}종)</strong>
                <div style={{ display: 'flex', gap: 4 }}>
                  <button type="button" className="pill" onClick={() => setDisplayStyle('grid')} style={{ cursor: 'pointer', border: '1px solid var(--c-border)', background: displayStyle === 'grid' ? '#17323D' : '#fff', color: displayStyle === 'grid' ? '#fff' : '#17323D' }}>그리드</button>
                  <button type="button" className="pill" onClick={() => setDisplayStyle('list')} style={{ cursor: 'pointer', border: '1px solid var(--c-border)', background: displayStyle === 'list' ? '#17323D' : '#fff', color: displayStyle === 'list' ? '#fff' : '#17323D' }}>리스트</button>
                </div>
              </div>
              <div style={{ fontSize: 11, color: 'var(--c-text-sub)', fontWeight: 700 }}>
                로그북에 기록한 생물만 자동으로 수집되어 나만의 도감으로 완성됩니다.
              </div>
            </div>
          )}

          {/* Category / Family Sub-Filter */}
          <div style={{ display: 'flex', gap: 6, overflowX: 'auto', paddingBottom: 8, marginBottom: 8 }}>
            {(activeBook?.id === 'book-nudibranch'
              ? [
                  ['all', '전체 누디'],
                  ['Chromodorididae', '크로모도리스과'],
                  ['Polyceridae', '피카츄·넴브로타과'],
                  ['Phyllidiidae', '필리디아과'],
                  ['Discodorididae', '바다토끼·판다과'],
                  ['Costasiellidae', '양 누디'],
                ]
              : [
                  ['all', '전체'],
                  ['nudibranch', '누디브랜치'],
                  ['seahorse', '해마·프로그'],
                  ['fish', '리프 어류'],
                  ['invertebrate', '문어·새우·마크로'],
                  ['shark', '상어'],
                  ['ray', '가오리'],
                  ['turtle', '거북'],
                  ['coral', '산호'],
                  ['mammal', '고래·포유류'],
                ]
            ).map(([k, lbl]) => (
              <button
                key={k}
                type="button"
                className="pill"
                onClick={() => setCategoryFilter(k)}
                style={{
                  minHeight: 34,
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                  border: '1.5px solid',
                  borderColor: categoryFilter === k ? 'var(--c-primary)' : 'var(--c-border)',
                  background: categoryFilter === k ? 'var(--c-primary-soft)' : 'var(--c-surface)',
                }}
              >
                {lbl}
              </button>
            ))}
          </div>

          <div
            style={
              displayStyle === 'grid'
                ? { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }
                : { display: 'flex', flexDirection: 'column', gap: 8 }
            }
          >
            {visibleSpecies.map(renderSpeciesCard)}
          </div>

          {/* Seamless Extended Marine Species Grid (Production Copy — Zero Dev/API Labels) */}
          {mainTab === 'all' && (loadingOpen || openExtra.length > 0) && (
            <div style={{ marginTop: 14 }}>
              <div style={{ fontSize: 13, fontWeight: 800, color: 'var(--c-text)', marginBottom: 8 }}>
                {loadingOpen ? '해양생물 정보를 불러오는 중…' : '함께 볼 수 있는 해양생물'}
              </div>
              {openExtra.length > 0 && (
                <div
                  style={
                    displayStyle === 'grid'
                      ? { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }
                      : { display: 'flex', flexDirection: 'column', gap: 8 }
                  }
                >
                  {openExtra.map((item) => {
                    const iconKey = inferSpeciesIconKey(`${item.commonEn} ${item.scientificName}`);
                    const depthLabel =
                      typeof item.minDepthM === 'number' && typeof item.maxDepthM === 'number'
                        ? `수심 ${Math.round(item.minDepthM)}~${Math.round(item.maxDepthM)}m`
                        : null;
                    return (
                      <div
                        key={`open-${item.id}-${item.scientificName}`}
                        style={{ borderRadius: 16, overflow: 'hidden', border: '1px solid var(--c-border)', background: '#FFFFFF', display: 'flex', flexDirection: displayStyle === 'list' ? 'row' : 'column' }}
                      >
                        <div style={{ position: 'relative', width: displayStyle === 'list' ? 76 : '100%', height: displayStyle === 'list' ? 76 : 98, flexShrink: 0, background: '#0E4B68' }}>
                          <img src={item.photoUrl} alt={item.commonEn} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} loading="lazy" />
                          <div style={{ position: 'absolute', top: 4, left: 4, background: 'rgba(255,255,255,0.9)', borderRadius: '50%', padding: 1 }}>
                            <SpeciesIcon iconKey={iconKey} size={17} />
                          </div>
                        </div>
                        <div style={{ padding: 8, flex: 1 }}>
                          {renderBilingualNames(item)}
                          {depthLabel && (
                            <div style={{ fontSize: 10, color: '#0D9E88', fontWeight: 800, marginTop: 3 }}>
                              {depthLabel}
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {mainTab === 'mine' && customLoggedSpecies.length > 0 && (
            <div className="card" style={{ marginTop: 10 }}>
              <strong style={{ display: 'block', fontSize: 13, marginBottom: 6 }}>직접 입력해 만난 생물 ({customLoggedSpecies.length})</strong>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {customLoggedSpecies.map((name) => (
                  <span key={name} className="pill" style={{ padding: '4px 10px 4px 6px' }}>
                    <SpeciesIcon iconKey={inferSpeciesIconKey(name)} size={18} />
                    <span>{name}</span>
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      <div className="legal-note">
        도감 정보는 참고용입니다. 보호종·위험종 관찰 시 현지 가이드 안내를 따라주세요.
      </div>

      {/* User Species Photo Contribution Modal (Peer-Verified +50 XP!) */}
      {uploadTarget && (
        <div
          style={{ position: 'fixed', inset: 0, background: 'rgba(12,24,31,.6)', display: 'flex', alignItems: 'flex-end', justifyContent: 'center', zIndex: 60, padding: 14 }}
          onClick={(e) => { if (e.target === e.currentTarget) setUploadTarget(null); }}
        >
          <div className="card" style={{ width: '100%', maxWidth: 410, margin: 0 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <strong style={{ fontSize: 15 }}>도감 실사 사진 기여 (+50 XP)</strong>
              <button type="button" className="pill" style={{ border: 'none', cursor: 'pointer' }} onClick={() => setUploadTarget(null)}>닫기</button>
            </div>
            <div style={{ fontSize: 12, fontWeight: 800, color: '#0D9E88', marginBottom: 8 }}>
              {uploadTarget.commonKo} ({uploadTarget.commonEn})
            </div>
            <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, minHeight: 50, borderRadius: 14, border: '1.5px dashed var(--c-primary)', background: '#EAFAF7', cursor: 'pointer', fontWeight: 800, fontSize: 13, marginBottom: 8 }}>
              <AppIcon name="camera" size={17} color="#0D9E88" />
              <span>직접 촬영한 수중 사진 선택</span>
              <input type="file" accept="image/*" style={{ display: 'none' }} onChange={(e) => void handlePickContributionFile(e.target.files?.[0] ?? null)} />
            </label>
            {uploadPreview && (
              <img src={uploadPreview} alt="preview" style={{ width: '100%', maxHeight: 150, objectFit: 'cover', borderRadius: 12, marginBottom: 8 }} />
            )}
            <input className="input-box" style={{ marginBottom: 8, fontSize: 13 }} placeholder="촬영 수심/환경 (예: 14m · 시야 20m)" value={uploadDepth} onChange={(e) => setUploadDepth(e.target.value)} />
            <input className="input-box" style={{ marginBottom: 10, fontSize: 13 }} placeholder="관찰 메모 (어디서 어떤 행동이었나요?)" value={uploadNote} onChange={(e) => setUploadNote(e.target.value)} />
            <div style={{ fontSize: 10.5, color: 'var(--c-text-sub)', marginBottom: 10 }}>
              등록한 사진은 커뮤니티 다이버들의 확인을 거쳐 대표 도감 사진으로 반영됩니다.
            </div>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                onUploadSpeciesPhoto({
                  targetId: uploadTarget.id,
                  targetName: `${uploadTarget.commonKo} (${uploadTarget.commonEn})`,
                  imageUrl: uploadPreview || '/demo/dive-turtle.webp',
                  note: uploadNote.trim() || `${uploadTarget.commonKo} 수중 직접 촬영 사진`,
                  depthNote: uploadDepth.trim() || '15m',
                });
                setUploadTarget(null);
              }}
            >
              도감 사진 제출하고 +50 XP 받기
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
