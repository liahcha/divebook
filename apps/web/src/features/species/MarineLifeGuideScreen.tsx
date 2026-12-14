import { useEffect, useMemo, useState } from 'react';
import { getAllUniqueSpecies, WORLD_DIVE_REGIONS, type DiveRecord, type Locale } from '@divebook/domain';
import { AppIcon } from '../../components/AppIcon';
import { FriendSvg } from '../../components/BubuSvg';
import { SpeciesIcon } from '../../components/SpeciesIcon';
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

const BIG_FIVE = [
  { key: 'manta', label: '만타가오리', match: ['manta', '만타'] },
  { key: 'whale_shark', label: '고래상어', match: ['whale shark', '고래상어'] },
  { key: 'mola', label: '몰라몰라', match: ['sunfish', 'mola', '몰라'] },
  { key: 'turtle', label: '바다거북', match: ['turtle', '거북'] },
  { key: 'hammerhead', label: '해머헤드', match: ['hammerhead', '귀상어', '해머헤드'] },
] as const;

export function MarineLifeGuideScreen({
  locale,
  dives,
  onJumpToRegion,
  onStudySpeciesXp,
}: MarineLifeGuideScreenProps) {
  const [sourceTab, setSourceTab] = useState<'curated' | 'open_db'>('curated');
  const [filter, setFilter] = useState<'all' | 'seen'>('all');
  const [cat, setCat] = useState<string>('all');

  // Curated photo cache
  const [curatedPhotos, setCuratedPhotos] = useState<Record<string, OpenPhotoResult>>({});

  // Live Open-DB (iNaturalist / OBIS / GBIF) state
  const [openGroup, setOpenGroup] = useState<string>('all');
  const [searchInput, setSearchInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [openItems, setOpenItems] = useState<OpenSpeciesItem[]>([]);
  const [openTotal, setOpenTotal] = useState(0);
  const [openPage, setOpenPage] = useState(1);
  const [openSourceLabel, setOpenSourceLabel] = useState('iNaturalist Open Taxa API · GBIF/OBIS (CC)');
  const [loadingOpen, setLoadingOpen] = useState(false);

  const allSpecies = useMemo(() => getAllUniqueSpecies(), []);

  const seenRaw = useMemo(() => {
    const arr: string[] = [];
    for (const d of dives) {
      for (const s of d.species) arr.push(s.toLowerCase());
    }
    return arr;
  }, [dives]);

  const isSpeciesSeen = (commonEn: string, commonKo: string) => {
    const en = commonEn.toLowerCase();
    const ko = commonKo.toLowerCase();
    return seenRaw.some((s) => s.includes(en) || en.includes(s) || s.includes(ko));
  };

  const seenCount = useMemo(
    () => allSpecies.filter((sp) => isSpeciesSeen(sp.commonEn, sp.commonKo)).length,
    [allSpecies, seenRaw],
  );

  const visibleCurated = useMemo(() => {
    return allSpecies.filter((sp) => {
      if (cat !== 'all' && sp.category !== cat) return false;
      if (filter === 'seen' && !isSpeciesSeen(sp.commonEn, sp.commonKo)) return false;
      return true;
    });
  }, [allSpecies, cat, filter, seenRaw]);

  // Progressive CC-licensed real photo loader for visible curated species
  useEffect(() => {
    if (sourceTab !== 'curated') return;
    let cancelled = false;
    async function hydratePhotos() {
      const batch = visibleCurated.slice(0, 14);
      for (const sp of batch) {
        if (cancelled) return;
        if (curatedPhotos[sp.scientificName]?.photoUrl) continue;
        const res = await fetchOpenPhoto('species', sp.scientificName);
        if (!cancelled && res.photoUrl) {
          setCuratedPhotos((prev) => ({ ...prev, [sp.scientificName]: res }));
        }
      }
    }
    void hydratePhotos();
    return () => {
      cancelled = true;
    };
  }, [sourceTab, visibleCurated]);

  // Live Open-DB catalog loader
  useEffect(() => {
    if (sourceTab !== 'open_db') return;
    let cancelled = false;
    async function loadOpen() {
      setLoadingOpen(true);
      try {
        const res = await fetchOpenSpeciesCatalog({
          q: searchQuery || undefined,
          group: openGroup,
          page: openPage,
          locale: locale === 'ko' ? 'ko' : 'en',
        });
        if (cancelled) return;
        setOpenTotal(res.total);
        setOpenSourceLabel(res.source);
        setOpenItems((prev) => (openPage === 1 ? res.items : [...prev, ...res.items]));
      } finally {
        if (!cancelled) setLoadingOpen(false);
      }
    }
    void loadOpen();
    return () => {
      cancelled = true;
    };
  }, [sourceTab, openGroup, searchQuery, openPage, locale]);

  const pct = Math.round((seenCount / Math.max(1, allSpecies.length)) * 100);

  return (
    <div>
      {/* 1. Mochi Encyclopedia Header */}
      <div className="card card-mint" style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <FriendSvg name="mochi" size={62} />
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <strong style={{ fontSize: 16 }}>Mochi 해양생물 도감</strong>
            <span className="pill" style={{ background: '#14C7AB', color: '#fff' }}>
              {seenCount} / {allSpecies.length}종 ({pct}%)
            </span>
          </div>
          <div style={{ fontSize: 12, color: 'var(--c-text-sub)', fontWeight: 700, margin: '3px 0 8px' }}>
            무료 오픈 생태 DB(iNaturalist·OBIS) 실사 사진과 아이콘으로 전세계 해양생물을 탐험하세요!
          </div>
          <div style={{ height: 7, borderRadius: 99, background: '#D4EFEA', overflow: 'hidden' }}>
            <div style={{ width: `${pct}%`, height: '100%', background: '#14C7AB', borderRadius: 99 }} />
          </div>
        </div>
      </div>

      {/* 2. Source Switcher: My Curated Guide vs Live Global Open DB */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, marginBottom: 10 }}>
        <button
          type="button"
          className="pill"
          onClick={() => setSourceTab('curated')}
          style={{
            justifyContent: 'center',
            minHeight: 42,
            cursor: 'pointer',
            border: '1.5px solid',
            borderColor: sourceTab === 'curated' ? 'var(--c-primary)' : 'var(--c-border)',
            background: sourceTab === 'curated' ? 'var(--c-primary-soft)' : 'var(--c-surface)',
            color: sourceTab === 'curated' ? 'var(--c-primary-deep)' : 'var(--c-text)',
          }}
        >
          <AppIcon name="species" size={15} />
          <span>내 도감 ({allSpecies.length}종)</span>
        </button>
        <button
          type="button"
          className="pill"
          onClick={() => {
            setSourceTab('open_db');
            setOpenPage(1);
          }}
          style={{
            justifyContent: 'center',
            minHeight: 42,
            cursor: 'pointer',
            border: '1.5px solid',
            borderColor: sourceTab === 'open_db' ? '#7B4FD6' : 'var(--c-border)',
            background: sourceTab === 'open_db' ? '#F2ECFC' : 'var(--c-surface)',
            color: sourceTab === 'open_db' ? '#5B35AD' : 'var(--c-text)',
          }}
        >
          <AppIcon name="world" size={15} />
          <span>전세계 오픈 DB (실사)</span>
        </button>
      </div>

      {/* VIEW A: CURATED GUIDE WITH REAL PHOTOS + BIG 5 + REGION JUMP */}
      {sourceTab === 'curated' && (
        <>
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <strong style={{ fontSize: 14 }}>Ocean Big 5 대물 트래커</strong>
              <span style={{ fontSize: 11, color: 'var(--c-text-sub)', fontWeight: 700 }}>로그 자동 연동</span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 6 }}>
              {BIG_FIVE.map((b) => {
                const caught = seenRaw.some((s) => b.match.some((m) => s.includes(m)));
                return (
                  <div
                    key={b.key}
                    style={{
                      textAlign: 'center',
                      padding: '8px 4px',
                      borderRadius: 14,
                      border: caught ? '1.5px solid #14C7AB' : '1px dashed var(--c-border)',
                      background: caught ? '#EAFAF7' : '#F8FBFC',
                      opacity: caught ? 1 : 0.55,
                    }}
                  >
                    <SpeciesIcon iconKey={b.key} size={34} />
                    <div style={{ fontSize: 10, fontWeight: 800, marginTop: 4 }}>{b.label}</div>
                    <div style={{ fontSize: 9, fontWeight: 700, color: caught ? '#0D9E88' : 'var(--c-text-sub)' }}>
                      {caught ? '만남' : '미발견'}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div style={{ display: 'flex', gap: 6, marginBottom: 8 }}>
            <button
              type="button"
              className="pill"
              onClick={() => setFilter('all')}
              style={{
                flex: 1,
                justifyContent: 'center',
                minHeight: 38,
                cursor: 'pointer',
                border: '1.5px solid',
                borderColor: filter === 'all' ? 'var(--c-primary)' : 'var(--c-border)',
                background: filter === 'all' ? 'var(--c-primary-soft)' : 'var(--c-surface)',
              }}
            >
              전체 ({allSpecies.length})
            </button>
            <button
              type="button"
              className="pill"
              onClick={() => setFilter('seen')}
              style={{
                flex: 1,
                justifyContent: 'center',
                minHeight: 38,
                cursor: 'pointer',
                border: '1.5px solid',
                borderColor: filter === 'seen' ? 'var(--c-primary)' : 'var(--c-border)',
                background: filter === 'seen' ? 'var(--c-primary-soft)' : 'var(--c-surface)',
              }}
            >
              내가 만난 종 ({seenCount})
            </button>
          </div>

          <div style={{ display: 'flex', gap: 6, overflowX: 'auto', paddingBottom: 8, marginBottom: 8 }}>
            {([
              ['all', '전체'],
              ['ray', '가오리'],
              ['shark', '상어'],
              ['turtle', '거북'],
              ['fish', '어류'],
              ['macro', '마크로'],
              ['cephalopod', '두족류'],
              ['mammal', '고래·포유류'],
            ] as const).map(([k, label]) => (
              <button
                key={k}
                type="button"
                className="pill"
                onClick={() => setCat(k)}
                style={{
                  minHeight: 34,
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                  border: '1.5px solid',
                  borderColor: cat === k ? 'var(--c-primary)' : 'var(--c-border)',
                  background: cat === k ? 'var(--c-primary-soft)' : 'var(--c-surface)',
                }}
              >
                {label}
              </button>
            ))}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            {visibleCurated.map((sp) => {
              const seen = isSpeciesSeen(sp.commonEn, sp.commonKo);
              const photo = curatedPhotos[sp.scientificName];
              return (
                <div
                  key={sp.scientificName}
                  style={{
                    borderRadius: 16,
                    overflow: 'hidden',
                    border: seen ? '1.5px solid #14C7AB' : '1px solid var(--c-border)',
                    background: seen ? '#FFFFFF' : '#F8FBFC',
                    display: 'flex',
                    flexDirection: 'column',
                  }}
                >
                  {/* Real CC-licensed Photo + Fallback Icon Header */}
                  <div style={{ position: 'relative', height: 96, background: 'linear-gradient(145deg, #0E4B68, #1A7F9B)', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
                    {photo?.photoUrl ? (
                      <img
                        src={photo.photoUrl}
                        alt={sp.commonKo}
                        style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                        loading="lazy"
                      />
                    ) : (
                      <SpeciesIcon iconKey={sp.iconKey} size={52} />
                    )}
                    <div style={{ position: 'absolute', top: 6, left: 6, background: 'rgba(255,255,255,0.9)', borderRadius: '50%', padding: 2 }}>
                      <SpeciesIcon iconKey={sp.iconKey} size={20} />
                    </div>
                    {seen && (
                      <span style={{ position: 'absolute', top: 6, right: 6, background: '#14C7AB', color: '#fff', fontSize: 9, fontWeight: 900, padding: '2px 6px', borderRadius: 99 }}>
                        만남
                      </span>
                    )}
                  </div>

                  <div style={{ padding: 9, flex: 1, display: 'flex', flexDirection: 'column', gap: 4 }}>
                    <strong style={{ fontSize: 13, lineHeight: '16px' }}>
                      {locale === 'ko' ? sp.commonKo : sp.commonEn}
                    </strong>
                    <div style={{ fontSize: 10, color: 'var(--c-text-sub)', fontStyle: 'italic' }}>{sp.scientificName}</div>

                    <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', marginTop: 'auto', paddingTop: 4 }}>
                      {sp.regions.slice(0, 2).map((rName) => {
                        const match = WORLD_DIVE_REGIONS.find((r) => r.nameKo === rName);
                        return (
                          <button
                            key={rName}
                            type="button"
                            onClick={() => match && onJumpToRegion(match.id)}
                            style={{
                              border: 'none',
                              background: '#F0F6F8',
                              color: '#17323D',
                              borderRadius: 8,
                              padding: '2px 6px',
                              fontSize: 10,
                              fontWeight: 700,
                              cursor: 'pointer',
                            }}
                          >
                            {rName}
                          </button>
                        );
                      })}
                      {onStudySpeciesXp && (
                        <button
                          type="button"
                          onClick={() => onStudySpeciesXp(sp.commonKo)}
                          style={{
                            border: 'none',
                            background: '#EAFAF7',
                            color: '#0D9E88',
                            borderRadius: 8,
                            padding: '2px 6px',
                            fontSize: 10,
                            fontWeight: 800,
                            cursor: 'pointer',
                          }}
                        >
                          학습 +10XP
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}

      {/* VIEW B: LIVE GLOBAL OPEN MARINE SPECIES DB (iNaturalist · OBIS · GBIF) */}
      {sourceTab === 'open_db' && (
        <div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setOpenPage(1);
              setSearchQuery(searchInput.trim());
            }}
            style={{ display: 'flex', gap: 6, marginBottom: 8 }}
          >
            <input
              className="input-box"
              placeholder="전세계 해양생물 검색 (예: manta, nudibranch, seahorse, shark)"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
            />
            <button type="submit" className="btn btn-primary btn-sm" style={{ minHeight: 46 }}>
              검색
            </button>
          </form>

          <div style={{ display: 'flex', gap: 6, overflowX: 'auto', paddingBottom: 8, marginBottom: 8 }}>
            {([
              ['all', '전체 해양'],
              ['ray', '상어·가오리'],
              ['fish', '산호초 어류'],
              ['turtle', '바다거북'],
              ['cephalopod', '문어·오징어'],
              ['macro', '갯민숭·연체'],
              ['coral', '산호·말미잘'],
            ] as const).map(([g, label]) => (
              <button
                key={g}
                type="button"
                className="pill"
                onClick={() => {
                  setOpenGroup(g);
                  setSearchQuery('');
                  setSearchInput('');
                  setOpenPage(1);
                }}
                style={{
                  minHeight: 34,
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                  border: '1.5px solid',
                  borderColor: openGroup === g && !searchQuery ? '#7B4FD6' : 'var(--c-border)',
                  background: openGroup === g && !searchQuery ? '#F2ECFC' : 'var(--c-surface)',
                }}
              >
                {label}
              </button>
            ))}
          </div>

          <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--c-text-sub)', marginBottom: 8 }}>
            총 {openTotal.toLocaleString()}종 등록됨 · {openSourceLabel}
          </div>

          {loadingOpen && openItems.length === 0 ? (
            <div className="card" style={{ textAlign: 'center', padding: 28, fontWeight: 700, color: 'var(--c-text-sub)' }}>
              전세계 해양생물 오픈 DB에서 사진과 분류 정보를 불러오는 중…
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              {openItems.map((item) => (
                <div
                  key={`${item.id}-${item.scientificName}`}
                  style={{ borderRadius: 16, overflow: 'hidden', border: '1px solid var(--c-border)', background: '#FFFFFF', display: 'flex', flexDirection: 'column' }}
                >
                  <div style={{ position: 'relative', height: 108, background: '#0E4B68' }}>
                    <img
                      src={item.photoUrl}
                      alt={item.commonKo}
                      style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                      loading="lazy"
                    />
                    <span style={{ position: 'absolute', bottom: 4, right: 5, background: 'rgba(10,20,28,0.68)', color: '#fff', fontSize: 9, padding: '1px 5px', borderRadius: 6 }}>
                      관찰 {item.observationsCount.toLocaleString()}
                    </span>
                  </div>
                  <div style={{ padding: 9, flex: 1, display: 'flex', flexDirection: 'column', gap: 3 }}>
                    <strong style={{ fontSize: 13, lineHeight: '16px' }}>{item.commonKo}</strong>
                    <div style={{ fontSize: 10, color: 'var(--c-text-sub)', fontStyle: 'italic' }}>{item.scientificName}</div>
                    <div style={{ fontSize: 9, color: 'var(--c-text-sub)', marginTop: 2, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {item.attribution}
                    </div>
                    <div style={{ display: 'flex', gap: 4, marginTop: 'auto', paddingTop: 5 }}>
                      {onStudySpeciesXp && (
                        <button
                          type="button"
                          onClick={() => onStudySpeciesXp(item.commonKo)}
                          style={{ border: 'none', background: '#EAFAF7', color: '#0D9E88', borderRadius: 8, padding: '3px 7px', fontSize: 10, fontWeight: 800, cursor: 'pointer' }}
                        >
                          학습 +10XP
                        </button>
                      )}
                      {item.wikipediaUrl && (
                        <a
                          href={item.wikipediaUrl}
                          target="_blank"
                          rel="noreferrer"
                          style={{ textDecoration: 'none', background: '#F0F6F8', color: '#17323D', borderRadius: 8, padding: '3px 7px', fontSize: 10, fontWeight: 700 }}
                        >
                          백과 ↗
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {openItems.length > 0 && (
            <button
              type="button"
              className="btn btn-white"
              style={{ marginTop: 10 }}
              disabled={loadingOpen}
              onClick={() => setOpenPage((p) => p + 1)}
            >
              {loadingOpen ? '불러오는 중…' : `오픈 DB 해양생물 24종 더 불러오기 (현재 ${openItems.length}종)`}
            </button>
          )}
        </div>
      )}

      <div className="legal-note">
        해양생물 분류·사진 출처: iNaturalist Public API · Wikimedia Commons · OBIS/GBIF (CC 라이선스 준수). 보호종·위험종 판단은 현지 강사·전문가에게 확인하세요.
      </div>
    </div>
  );
}
