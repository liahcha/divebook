import { useEffect, useMemo, useState } from 'react';
import {
  getAllBookSpecies,
  getAllThemedMarineBooks,
  isBookSpeciesEncountered,
  MARINE_REFERENCE_SOURCES,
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
  onUploadSpeciesPhoto: (payload: { targetId: string; targetName: string; imageUrl: string; note: string; depthNote: string }) => void;
  onJumpToRegion: (regionId: string) => void;
  onStudySpeciesXp?: (speciesName: string) => void;
}

type MainGuideTab = 'all' | 'mine';
type DisplayStyle = 'grid' | 'list';

export function MarineLifeGuideScreen({
  locale,
  dives,
  contributions,
  onUploadSpeciesPhoto,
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
  const [showRefs, setShowRefs] = useState(false);

  // User Photo Upload Modal State
  const [uploadTarget, setUploadTarget] = useState<MarineBookSpecies | null>(null);
  const [uploadPreview, setUploadPreview] = useState<string>('');
  const [uploadNote, setUploadNote] = useState<string>('');
  const [uploadDepth, setUploadDepth] = useState<string>('15m');

  const [photoMap, setPhotoMap] = useState<Record<string, OpenPhotoResult>>({});
  const [openExtra, setOpenExtra] = useState<OpenSpeciesItem[]>([]);
  const [openSource, setOpenSource] = useState('iNaturalist Public API · OBIS/GBIF · WoRMS');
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
            : activeBook?.id === 'book-pelagic-giants' || activeBook?.id === 'book-ocean-indian'
              ? 'ray'
              : activeBook?.id === 'book-reef-creatures'
                ? 'cephalopod'
                : activeBook?.id === 'book-coral-triangle'
                  ? 'coral'
                  : 'all';
        const res = await fetchOpenSpeciesCatalog({
          q: searchQuery || undefined,
          group,
          page: 1,
          locale: locale === 'ko' ? 'ko' : 'en',
        });
        if (!cancelled) {
          setOpenSource(res.source);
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

  return (
    <div>
      {/* 1. Overall Marine Library Completion Header */}
      <div className="card card-mint" style={{ display: 'flex', alignItems: 'center', gap: 12, boxShadow: '0 4px 0 #CFEAE5' }}>
        <FriendSvg name="mochi" size={58} />
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <strong style={{ fontSize: 16 }}>해양생물 도감 ({allBooks.length}권)</strong>
            <span className="pill" style={{ background: '#14C7AB', color: '#fff' }}>
              전체 {overallPct}% ({overallSeenCount}/{allSpecies.length})
            </span>
          </div>
          <div style={{ fontSize: 11, color: 'var(--c-text-sub)', fontWeight: 700, margin: '3px 0 7px' }}>
            전세계 오픈 DB(WoRMS·FishBase·iNaturalist) 자동 연동 · 직접 사진 올리고 +50 XP!
          </div>
          <div style={{ height: 8, borderRadius: 99, background: '#D4EFEA', overflow: 'hidden' }}>
            <div style={{ width: `${overallPct}%`, height: '100%', background: 'linear-gradient(90deg, #14C7AB, #FFB02E)', borderRadius: 99 }} />
          </div>
        </div>
      </div>

      {/* 2. Primary 2-Tab Switch: 전체 도감 vs 내 도감 */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, marginBottom: 10 }}>
        <button
          type="button"
          className="pill"
          onClick={() => setMainTab('all')}
          style={{
            justifyContent: 'center',
            minHeight: 42,
            cursor: 'pointer',
            border: '1.5px solid',
            borderColor: mainTab === 'all' ? 'var(--c-primary)' : 'var(--c-border)',
            background: mainTab === 'all' ? 'var(--c-primary-soft)' : 'var(--c-surface)',
            color: mainTab === 'all' ? 'var(--c-primary-deep)' : 'var(--c-text)',
          }}
        >
          <AppIcon name="book" size={15} />
          <span>전체 도감 ({allBooks.length}권)</span>
        </button>
        <button
          type="button"
          className="pill"
          onClick={() => {
            setMainTab('mine');
            setActiveBookId(null);
            setCategoryFilter('all');
          }}
          style={{
            justifyContent: 'center',
            minHeight: 42,
            cursor: 'pointer',
            border: '1.5px solid',
            borderColor: mainTab === 'mine' ? 'var(--c-primary)' : 'var(--c-border)',
            background: mainTab === 'mine' ? 'var(--c-primary-soft)' : 'var(--c-surface)',
            color: mainTab === 'mine' ? 'var(--c-primary-deep)' : 'var(--c-text)',
          }}
        >
          <AppIcon name="check" size={15} />
          <span>내 도감 ({overallSeenCount + customLoggedSpecies.length}종)</span>
        </button>
      </div>

      {/* 3. Integrated Search Bar (Searches Local + Open DB automatically) */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const q = searchInput.trim();
          setSearchQuery(q);
          if (q) setViewAllFlat(true);
        }}
        style={{ display: 'flex', gap: 6, marginBottom: 10 }}
      >
        <input
          className="input-box"
          style={{ minHeight: 42, fontSize: 13 }}
          placeholder="영어·한국어·학명 통합 검색 (예: 피카츄, manta, nudibranch)"
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
        />
        <button type="submit" className="btn btn-primary btn-sm" style={{ minHeight: 42 }}>
          검색
        </button>
      </form>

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
      {(mainTab === 'mine' || Boolean(activeBook) || viewAllFlat || Boolean(searchQuery)) && (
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

          {/* Automatic Seamless Worldwide Open-DB Species Stream (No Manual Load Button Needed!) */}
          {mainTab === 'all' && (loadingOpen || openExtra.length > 0) && (
            <div style={{ marginTop: 14 }}>
              <div style={{ fontSize: 12, fontWeight: 800, color: '#5B35AD', marginBottom: 8 }}>
                {loadingOpen
                  ? '전세계 오픈 DB(iNaturalist·OBIS) 실사 종 자동 통합 중…'
                  : `전세계 오픈 DB 자동 연동 종 (+${openExtra.length}종 · ${openSource})`}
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
                    return (
                      <div
                        key={`open-${item.id}-${item.scientificName}`}
                        style={{ borderRadius: 16, overflow: 'hidden', border: '1px solid #D8C7F7', background: '#FFFFFF', display: 'flex', flexDirection: displayStyle === 'list' ? 'row' : 'column' }}
                      >
                        <div style={{ position: 'relative', width: displayStyle === 'list' ? 76 : '100%', height: displayStyle === 'list' ? 76 : 98, flexShrink: 0, background: '#0E4B68' }}>
                          <img src={item.photoUrl} alt={item.commonEn} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} loading="lazy" />
                          <div style={{ position: 'absolute', top: 4, left: 4, background: 'rgba(255,255,255,0.9)', borderRadius: '50%', padding: 1 }}>
                            <SpeciesIcon iconKey={iconKey} size={17} />
                          </div>
                        </div>
                        <div style={{ padding: 8, flex: 1 }}>
                          {renderBilingualNames(item)}
                          <div style={{ fontSize: 9, color: 'var(--c-text-sub)', marginTop: 3 }}>
                            관찰 {item.observationsCount.toLocaleString()} · CC Open DB
                          </div>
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

      {/* Authoritative Open Marine References Toggle */}
      <div className="legal-note">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span>참고 오픈 DB: WoRMS · FishBase · OBIS · iNaturalist · Sea Slug Forum</span>
          <button type="button" style={{ border: 'none', background: 'none', color: '#0D9E88', fontWeight: 800, fontSize: 11, cursor: 'pointer' }} onClick={() => setShowRefs((v) => !v)}>
            {showRefs ? '접기' : '출처 상세'}
          </button>
        </div>
        {showRefs && (
          <ul style={{ margin: '6px 0 0', paddingLeft: 16, fontSize: 10.5, lineHeight: '16px' }}>
            {MARINE_REFERENCE_SOURCES.map((r) => (
              <li key={r.name}><strong>{r.name}</strong>: {r.desc}</li>
            ))}
          </ul>
        )}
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
              P5 품질 가드: 등록된 사진은 마이페이지 <strong>커뮤니티 검증실</strong>에서 다이버 3점 이상 승인 시 대표 도감 사진으로 공식 승격됩니다.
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
