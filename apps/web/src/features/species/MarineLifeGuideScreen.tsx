import { useEffect, useMemo, useState } from 'react';
import {
  getAllBookSpecies,
  isBookSpeciesEncountered,
  MARINE_GUIDE_BOOKS,
  WORLD_DIVE_REGIONS,
  type DiveRecord,
  type Locale,
  type MarineBookSpecies,
  type MarineGuideBook,
} from '@divebook/domain';
import { AppIcon } from '../../components/AppIcon';
import { FriendSvg } from '../../components/BubuSvg';
import { SpeciesIcon, inferSpeciesIconKey } from '../../components/SpeciesIcon';
import {
  fetchOpenPhoto,
  fetchOpenSpeciesCatalog,
  type OpenPhotoResult,
  type OpenSpeciesItem,
} from '../../lib/open-atlas-api';

interface MarineLifeGuideScreenProps {
  locale: Locale;
  dives: DiveRecord[];
  onJumpToRegion: (regionId: string) => void;
  onStudySpeciesXp?: (speciesName: string) => void;
}

type MainGuideTab = 'all' | 'mine';
type DisplayStyle = 'grid' | 'list';

export function MarineLifeGuideScreen({
  locale,
  dives,
  onJumpToRegion,
  onStudySpeciesXp,
}: MarineLifeGuideScreenProps) {
  const [mainTab, setMainTab] = useState<MainGuideTab>('all');
  const [activeBookId, setActiveBookId] = useState<string | null>(null);
  const [viewAllFlat, setViewAllFlat] = useState(false);
  const [displayStyle, setDisplayStyle] = useState<DisplayStyle>('grid');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [searchInput, setSearchInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  // Cached CC-licensed real photos from iNaturalist / Wikimedia
  const [photoMap, setPhotoMap] = useState<Record<string, OpenPhotoResult>>({});
  // Live Open-DB extra species (iNaturalist / OBIS / GBIF)
  const [openExtra, setOpenExtra] = useState<OpenSpeciesItem[]>([]);
  const [openSource, setOpenSource] = useState('iNaturalist Public API · OBIS/GBIF (CC)');
  const [openPage, setOpenPage] = useState(1);
  const [loadingOpen, setLoadingOpen] = useState(false);

  const allSpecies = useMemo(() => getAllBookSpecies(), []);

  // Logged species extracted strictly from user's dive logs (+ counts per logged token)
  const loggedInfo = useMemo(() => {
    const rawList: string[] = [];
    const diveCountsByName = new Map<string, number>();
    for (const d of dives) {
      for (const s of d.species) {
        const lower = s.trim().toLowerCase();
        if (!lower) continue;
        rawList.push(lower);
        diveCountsByName.set(lower, (diveCountsByName.get(lower) ?? 0) + 1);
      }
    }
    return { rawList, diveCountsByName };
  }, [dives]);

  const encounteredSet = useMemo(() => {
    const set = new Set<string>();
    for (const sp of allSpecies) {
      if (isBookSpeciesEncountered(sp, loggedInfo.rawList)) set.add(sp.id);
    }
    return set;
  }, [allSpecies, loggedInfo.rawList]);

  // Also capture custom/manual logged species that aren't in the curated catalog
  const customLoggedSpecies = useMemo(() => {
    const uniqueRaw = Array.from(loggedInfo.diveCountsByName.keys());
    return uniqueRaw.filter(
      (raw) => !allSpecies.some((sp) => isBookSpeciesEncountered(sp, [raw])),
    );
  }, [allSpecies, loggedInfo.diveCountsByName]);

  const overallSeenCount = encounteredSet.size;
  const overallPct = Math.round((overallSeenCount / Math.max(1, allSpecies.length)) * 100);

  const activeBook: MarineGuideBook | null = useMemo(
    () => (activeBookId ? MARINE_GUIDE_BOOKS.find((b) => b.id === activeBookId) ?? null : null),
    [activeBookId],
  );

  // Species list currently on screen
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

  // Automatically hydrate CC-licensed photos for currently visible species (progressive & cached)
  useEffect(() => {
    let cancelled = false;
    const shouldHydrate = mainTab === 'mine' || Boolean(activeBook) || viewAllFlat || Boolean(searchQuery);
    if (!shouldHydrate) return;

    async function hydrate() {
      const targets = visibleSpecies.slice(0, 18);
      for (const sp of targets) {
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

  // Load live open-DB species from iNaturalist when searching or clicking "오픈 DB 더 보기"
  async function loadMoreFromOpenDb(opts?: { reset?: boolean; q?: string; book?: MarineGuideBook | null }) {
    const reset = opts?.reset ?? false;
    const nextPage = reset ? 1 : openPage + 1;
    const q = opts?.q !== undefined ? opts.q : searchQuery;
    const b = opts?.book !== undefined ? opts.book : activeBook;

    setLoadingOpen(true);
    try {
      const group =
        b?.id === 'book-nudibranch'
          ? 'macro'
          : b?.id === 'book-pelagic-giants'
            ? 'ray'
            : b?.id === 'book-reef-creatures'
              ? 'cephalopod'
              : b?.id === 'book-coral-triangle'
                ? 'coral'
                : 'all';
      const res = await fetchOpenSpeciesCatalog({
        q: q || undefined,
        group,
        page: nextPage,
        locale: locale === 'ko' ? 'ko' : 'en',
      });
      setOpenSource(res.source);
      setOpenPage(nextPage);
      setOpenExtra((prev) => (reset ? res.items : [...prev, ...res.items]));
    } finally {
      setLoadingOpen(false);
    }
  }

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    const q = searchInput.trim();
    setSearchQuery(q);
    if (q) {
      setViewAllFlat(true);
      void loadMoreFromOpenDb({ reset: true, q });
    } else {
      setOpenExtra([]);
    }
  }

  const getBookStats = (b: MarineGuideBook) => {
    const seen = b.species.filter((sp) => encounteredSet.has(sp.id)).length;
    const pct = Math.round((seen / Math.max(1, b.species.length)) * 100);
    return { seen, total: b.species.length, pct };
  };

  // Helper: always render bilingual (Selected Language + English) cleanly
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
    const photo = photoMap[sp.scientificName];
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
          <div style={{ position: 'relative', width: 64, height: 64, borderRadius: 12, overflow: 'hidden', flexShrink: 0, background: 'linear-gradient(145deg, #0D4B6E, #1E8A94)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            {photo?.photoUrl ? (
              <img src={photo.photoUrl} alt={sp.commonEn} style={{ width: '100%', height: '100%', objectFit: 'cover' }} loading="lazy" />
            ) : (
              <SpeciesIcon iconKey={sp.iconKey} size={42} />
            )}
            <div style={{ position: 'absolute', bottom: 3, right: 3, background: 'rgba(255,255,255,0.92)', borderRadius: '50%', padding: 1 }}>
              <SpeciesIcon iconKey={sp.iconKey} size={16} />
            </div>
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 5, flexWrap: 'wrap' }}>
              {seen && (
                <span style={{ fontSize: 9, fontWeight: 900, background: '#14C7AB', color: '#fff', borderRadius: 99, padding: '1px 6px' }}>
                  만남
                </span>
              )}
              {sp.family && (
                <span style={{ fontSize: 9, fontWeight: 700, background: '#F0F6F8', color: '#4A6B7C', borderRadius: 6, padding: '1px 5px' }}>
                  {sp.family}
                </span>
              )}
              {sp.isHazardous && (
                <span style={{ fontSize: 9, fontWeight: 900, background: '#FDEEEF', color: '#C94F3D', borderRadius: 6, padding: '1px 5px' }}>
                  주의종
                </span>
              )}
            </div>
            {renderBilingualNames(sp)}
            <div style={{ display: 'flex', gap: 5, marginTop: 4, flexWrap: 'wrap' }}>
              {sp.regions.slice(0, 2).map((rn) => (
                <button
                  key={rn}
                  type="button"
                  onClick={jumpRegion}
                  style={{ border: 'none', background: '#F0F6F8', color: '#17323D', borderRadius: 6, padding: '1px 6px', fontSize: 10, fontWeight: 700, cursor: 'pointer' }}
                >
                  {rn}
                </button>
              ))}
              {onStudySpeciesXp && (
                <button
                  type="button"
                  onClick={() => onStudySpeciesXp(sp.commonKo)}
                  style={{ border: 'none', background: '#EAFAF7', color: '#0D9E88', borderRadius: 6, padding: '1px 6px', fontSize: 10, fontWeight: 800, cursor: 'pointer' }}
                >
                  +10XP
                </button>
              )}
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
        <div style={{ position: 'relative', height: 102, background: 'linear-gradient(145deg, #0E4B68, #1A7F9B)', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
          {photo?.photoUrl ? (
            <img src={photo.photoUrl} alt={sp.commonEn} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} loading="lazy" />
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
          {sp.isHazardous && (
            <span style={{ position: 'absolute', bottom: 5, left: 6, background: 'rgba(201,79,61,0.9)', color: '#fff', fontSize: 9, fontWeight: 900, padding: '1px 5px', borderRadius: 6 }}>
              주의종
            </span>
          )}
        </div>
        <div style={{ padding: 9, flex: 1, display: 'flex', flexDirection: 'column', gap: 3 }}>
          {renderBilingualNames(sp)}
          <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', marginTop: 'auto', paddingTop: 5 }}>
            {sp.regions.slice(0, 1).map((rn) => (
              <button
                key={rn}
                type="button"
                onClick={jumpRegion}
                style={{ border: 'none', background: '#F0F6F8', color: '#17323D', borderRadius: 7, padding: '2px 6px', fontSize: 10, fontWeight: 700, cursor: 'pointer' }}
              >
                {rn}
              </button>
            ))}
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
      <div className="card card-mint" style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <FriendSvg name="mochi" size={60} />
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <strong style={{ fontSize: 16 }}>Mochi 다이빙 생물 도감</strong>
            <span className="pill" style={{ background: '#14C7AB', color: '#fff' }}>
              전체 {overallPct}% ({overallSeenCount}/{allSpecies.length})
            </span>
          </div>
          <div style={{ fontSize: 11, color: 'var(--c-text-sub)', fontWeight: 700, margin: '3px 0 7px' }}>
            전세계 8권의 다이빙 도감 북 + 오픈 DB(iNaturalist·OBIS) 실사 연동 · 로그 기록 자동 체크
          </div>
          <div style={{ height: 7, borderRadius: 99, background: '#D4EFEA', overflow: 'hidden' }}>
            <div style={{ width: `${overallPct}%`, height: '100%', background: 'linear-gradient(90deg, #14C7AB, #FFB02E)', borderRadius: 99 }} />
          </div>
        </div>
      </div>

      {/* 2. Primary 2-Tab Switch: 전체 도감 vs 내 도감 (만난 생물만) */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, marginBottom: 10 }}>
        <button
          type="button"
          className="pill"
          onClick={() => {
            setMainTab('all');
          }}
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
          <span>전체 도감 ({MARINE_GUIDE_BOOKS.length}권)</span>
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

      {/* 3. Global Search + View Style Switcher */}
      <form onSubmit={handleSearchSubmit} style={{ display: 'flex', gap: 6, marginBottom: 10 }}>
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
      {/* VIEW A: 전체 도감 — BOOKSHELF (When no book selected & not flat)  */}
      {/* ================================================================= */}
      {mainTab === 'all' && !activeBook && !viewAllFlat && !searchQuery && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
            <strong style={{ fontSize: 14 }}>전세계 다이빙 도감 북 ({MARINE_GUIDE_BOOKS.length}권)</strong>
            <button
              type="button"
              className="pill"
              style={{ border: '1px solid var(--c-border)', background: '#fff', cursor: 'pointer' }}
              onClick={() => {
                setViewAllFlat(true);
                setCategoryFilter('all');
              }}
            >
              전체 {allSpecies.length}종 한눈에 보기 ▸
            </button>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 12 }}>
            {MARINE_GUIDE_BOOKS.map((book) => {
              const st = getBookStats(book);
              return (
                <button
                  key={book.id}
                  type="button"
                  onClick={() => {
                    setActiveBookId(book.id);
                    setCategoryFilter('all');
                    setOpenExtra([]);
                    setOpenPage(0);
                  }}
                  style={{
                    border: 'none',
                    borderRadius: 18,
                    overflow: 'hidden',
                    padding: 0,
                    textAlign: 'left',
                    cursor: 'pointer',
                    background: '#FFFFFF',
                    boxShadow: '0 6px 16px rgba(23,50,61,0.08)',
                    borderWidth: 1,
                    borderStyle: 'solid',
                    borderColor: 'var(--c-border)',
                    display: 'flex',
                    flexDirection: 'column',
                  }}
                >
                  {/* Illustrated Book Cover */}
                  <div style={{ background: book.coverGradient, padding: '12px 10px 10px', color: '#FFFFFF', position: 'relative' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 6 }}>
                      <div style={{ background: 'rgba(255,255,255,0.92)', borderRadius: 12, padding: 5 }}>
                        <SpeciesIcon iconKey={book.coverIcon} size={30} />
                      </div>
                      <span style={{ fontSize: 10, fontWeight: 900, background: 'rgba(0,0,0,0.28)', borderRadius: 99, padding: '2px 7px' }}>
                        {st.pct}%
                      </span>
                    </div>
                    <div style={{ fontSize: 13, fontWeight: 900, lineHeight: '16px', marginBottom: 2 }}>{book.titleKo}</div>
                    <div style={{ fontSize: 10, opacity: 0.9, fontWeight: 700, lineHeight: '13px' }}>{book.titleEn}</div>
                  </div>
                  <div style={{ padding: '8px 10px 10px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10, fontWeight: 800, color: 'var(--c-text-sub)', marginBottom: 4 }}>
                      <span>{book.regionTag}</span>
                      <span style={{ color: 'var(--c-primary-deep)' }}>{st.seen}/{st.total}종</span>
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
      {/* VIEW B: INSIDE A BOOK / FLAT ALL / SEARCH / MY ENCOUNTERED GUIDE  */}
      {/* ================================================================= */}
      {(mainTab === 'mine' || Boolean(activeBook) || viewAllFlat || Boolean(searchQuery)) && (
        <div>
          {/* Context Header Bar */}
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
                  <button
                    type="button"
                    className="pill"
                    onClick={() => setDisplayStyle('grid')}
                    style={{ cursor: 'pointer', border: '1px solid var(--c-border)', background: displayStyle === 'grid' ? '#17323D' : '#fff', color: displayStyle === 'grid' ? '#fff' : '#17323D' }}
                  >
                    그리드
                  </button>
                  <button
                    type="button"
                    className="pill"
                    onClick={() => setDisplayStyle('list')}
                    style={{ cursor: 'pointer', border: '1px solid var(--c-border)', background: displayStyle === 'list' ? '#17323D' : '#fff', color: displayStyle === 'list' ? '#fff' : '#17323D' }}
                  >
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
                  {searchQuery ? `“${searchQuery}” 통합 검색 결과` : `전체 해양생물 통합 도감 (${allSpecies.length}종 + 오픈 DB)`}
                </div>
              )}
            </div>
          )}

          {/* My Collection Header (Encountered Only) */}
          {mainTab === 'mine' && (
            <div className="card" style={{ padding: 12, marginBottom: 10 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                <strong style={{ fontSize: 14 }}>내가 로그에서 만난 해양생물 ({visibleSpecies.length + customLoggedSpecies.length}종)</strong>
                <div style={{ display: 'flex', gap: 4 }}>
                  <button
                    type="button"
                    className="pill"
                    onClick={() => setDisplayStyle('grid')}
                    style={{ cursor: 'pointer', border: '1px solid var(--c-border)', background: displayStyle === 'grid' ? '#17323D' : '#fff', color: displayStyle === 'grid' ? '#fff' : '#17323D' }}
                  >
                    그리드
                  </button>
                  <button
                    type="button"
                    className="pill"
                    onClick={() => setDisplayStyle('list')}
                    style={{ cursor: 'pointer', border: '1px solid var(--c-border)', background: displayStyle === 'list' ? '#17323D' : '#fff', color: displayStyle === 'list' ? '#fff' : '#17323D' }}
                  >
                    리스트
                  </button>
                </div>
              </div>
              <div style={{ fontSize: 11, color: 'var(--c-text-sub)', fontWeight: 700 }}>
                다이빙 로그에 생물을 기록하면 내 도감에 자동으로 수집됩니다.
              </div>
            </div>
          )}

          {/* Category / Family Sub-Filter Chips */}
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

          {/* Species Grid or List */}
          {visibleSpecies.length === 0 ? (
            <div className="card" style={{ textAlign: 'center', padding: 24, color: 'var(--c-text-sub)', fontWeight: 700 }}>
              {mainTab === 'mine'
                ? '아직 이 분류에서 만난 생물이 없어요. 로그를 기록하면 자동으로 채워집니다!'
                : '내장 도감에 일치하는 생물이 없어요. 아래 전세계 오픈 DB 결과를 확인해보세요.'}
            </div>
          ) : (
            <div
              style={
                displayStyle === 'grid'
                  ? { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }
                  : { display: 'flex', flexDirection: 'column', gap: 8 }
              }
            >
              {visibleSpecies.map(renderSpeciesCard)}
            </div>
          )}

          {/* Custom / Manual Logged Species inside "내 도감" */}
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

          {/* Live Open-DB (iNaturalist / OBIS / GBIF) Real-Time Expansion inside All Guide */}
          {mainTab === 'all' && (
            <div style={{ marginTop: 14 }}>
              {openExtra.length > 0 && (
                <>
                  <div style={{ fontSize: 12, fontWeight: 800, color: '#5B35AD', marginBottom: 8 }}>
                    전세계 오픈 DB 실시간 확장 결과 ({openExtra.length}종 · {openSource})
                  </div>
                  <div
                    style={
                      displayStyle === 'grid'
                        ? { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 10 }
                        : { display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 10 }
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
                              관찰 {item.observationsCount.toLocaleString()} · {item.attribution.slice(0, 26)}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </>
              )}

              <button
                type="button"
                className="btn btn-white"
                disabled={loadingOpen}
                onClick={() => void loadMoreFromOpenDb({ reset: openExtra.length === 0 })}
              >
                <AppIcon name="world" size={16} />
                <span>
                  {loadingOpen
                    ? '전세계 오픈 DB에서 사진·종 정보 불러오는 중…'
                    : openExtra.length === 0
                      ? '전세계 오픈 DB(iNaturalist) 생물 + 실사 사진 더 불러오기'
                      : `오픈 DB 24종 더 불러오기 (현재 +${openExtra.length}종)`}
                </span>
              </button>
            </div>
          )}
        </div>
      )}

      <div className="legal-note">
        도감 사진·분류 데이터: iNaturalist Public API · Wikimedia Commons · OBIS/GBIF (CC 라이선스 준수). 보호종·위험종 판단은 현지 강사·전문가에게 확인하세요.
      </div>
    </div>
  );
}
