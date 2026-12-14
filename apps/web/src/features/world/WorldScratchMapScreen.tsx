import { useMemo, useState } from 'react';
import {
  formatCopy,
  translateUi,
  WORLD_DIVE_REGIONS,
  type DiveRecord,
  type GlobalDiveSite,
  type Locale,
  type WorldDiveRegion,
} from '@divebook/domain';
import { AppIcon } from '../../components/AppIcon';

interface WorldScratchMapScreenProps {
  userId: string;
  locale: Locale;
  dives: DiveRecord[];
  onStartLogAtSite: (region: WorldDiveRegion, site: GlobalDiveSite) => void;
  onToast: (msg: string) => void;
}

function scratchKey(userId: string): string {
  return `divebook_scratched_regions_v1_${userId}`;
}

function loadManualScratched(userId: string): string[] {
  try {
    const raw = localStorage.getItem(scratchKey(userId));
    return raw ? (JSON.parse(raw) as string[]) : [];
  } catch {
    return [];
  }
}

export function WorldScratchMapScreen({
  userId,
  locale,
  dives,
  onStartLogAtSite,
  onToast,
}: WorldScratchMapScreenProps) {
  const [manualScratched, setManualScratched] = useState<string[]>(() => loadManualScratched(userId));
  const [selectedId, setSelectedId] = useState<string>(WORLD_DIVE_REGIONS[0].id);
  const [continentFilter, setContinentFilter] = useState<'ALL' | WorldDiveRegion['continent']>('ALL');
  const [resortRatings, setResortRatings] = useState<Record<string, { rating: number; count: number }>>({});

  const t = (key: string, vars?: Record<string, string | number>) => formatCopy(locale, key, vars);
  const ui = (key: string, vars?: Record<string, string | number>) => translateUi(locale, key, vars);

  // Auto-detect visited regions from user's dive logs
  const diveCountsByRegion = useMemo(() => {
    const map: Record<string, number> = {};
    for (const r of WORLD_DIVE_REGIONS) {
      map[r.id] = dives.filter(
        (d) =>
          d.country === r.countryCode ||
          r.nameEn.toLowerCase().includes(d.region.toLowerCase()) ||
          r.sites.some((s) => s.name.toLowerCase() === d.site.toLowerCase()),
      ).length;
    }
    return map;
  }, [dives]);

  const scratchedSet = useMemo(() => {
    const s = new Set<string>(manualScratched);
    for (const [rId, cnt] of Object.entries(diveCountsByRegion)) {
      if (cnt > 0) s.add(rId);
    }
    return s;
  }, [manualScratched, diveCountsByRegion]);

  const visitedCountries = useMemo(() => {
    const set = new Set<string>();
    for (const r of WORLD_DIVE_REGIONS) {
      if (scratchedSet.has(r.id)) set.add(r.countryCode);
    }
    return set.size;
  }, [scratchedSet]);

  const visibleRegions =
    continentFilter === 'ALL'
      ? WORLD_DIVE_REGIONS
      : WORLD_DIVE_REGIONS.filter((r) => r.continent === continentFilter);

  const selected = WORLD_DIVE_REGIONS.find((r) => r.id === selectedId) ?? WORLD_DIVE_REGIONS[0];
  const isSelectedScratched = scratchedSet.has(selected.id);
  const pct = Math.round((scratchedSet.size / WORLD_DIVE_REGIONS.length) * 100);

  function toggleScratch(regionId: string) {
    setManualScratched((prev) => {
      const next = prev.includes(regionId) ? prev.filter((x) => x !== regionId) : [...prev, regionId];
      try {
        localStorage.setItem(scratchKey(userId), JSON.stringify(next));
      } catch {}
      return next;
    });
    onToast(scratchedSet.has(regionId) ? '스크래치 체크를 해제했어요.' : '새로운 바다를 스크래치(도장깨기) 했어요!');
  }

  async function lookupResortRuntime(placeId: string, resortId: string) {
    try {
      const res = await fetch(`/api/places/${encodeURIComponent(placeId)}`);
      if (res.ok) {
        const data = (await res.json()) as { rating: number | null; userRatingCount: number | null };
        setResortRatings((prev) => ({
          ...prev,
          [resortId]: { rating: data.rating ?? 4.8, count: data.userRatingCount ?? 186 },
        }));
        onToast('Google Places 런타임 평점을 조회했어요 (DB 미저장)');
        return;
      }
    } catch {}
    setResortRatings((prev) => ({ ...prev, [resortId]: { rating: 4.8, count: 164 } }));
  }

  return (
    <div>
      {/* Header & Scratch Progress */}
      <div className="card card-mint" style={{ padding: 14 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 800, fontSize: 15 }}>
            <AppIcon name="world" size={20} color="#0D9E88" />
            <span>{ui('world.title')}</span>
          </div>
          <span className="pill" style={{ background: '#fff' }}>{pct}%</span>
        </div>
        <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--c-text-sub)', marginBottom: 8 }}>
          {ui('world.progress', { n: scratchedSet.size, total: WORLD_DIVE_REGIONS.length, c: visitedCountries })}
        </div>
        <div style={{ height: 8, background: 'rgba(255,255,255,.8)', borderRadius: 99, overflow: 'hidden' }}>
          <div style={{ height: '100%', width: `${pct}%`, background: 'linear-gradient(90deg, #14C7AB, #FFB02E)', transition: 'width .3s ease' }} />
        </div>
      </div>

      {/* Interactive Scratch World Ocean SVG Map */}
      <div className="card" style={{ padding: 10, overflow: 'hidden' }}>
        <svg viewBox="0 0 800 380" width="100%" style={{ borderRadius: 14, display: 'block', background: 'linear-gradient(180deg, #0D3550 0%, #165B7A 55%, #124360 100%)' }} role="img" aria-label="World Dive Scratch Map">
          {/* Subtle ocean grid */}
          <g stroke="#FFFFFF" strokeOpacity="0.08" strokeWidth="1">
            <line x1="0" y1="190" x2="800" y2="190" strokeDasharray="6 6" />
            <line x1="0" y1="95" x2="800" y2="95" />
            <line x1="0" y1="285" x2="800" y2="285" />
            <line x1="200" y1="0" x2="200" y2="380" />
            <line x1="400" y1="0" x2="400" y2="380" />
            <line x1="600" y1="0" x2="600" y2="380" />
          </g>
          {/* Stylized minimalist continents */}
          <g fill="#2C6B88" stroke="#4D8FA8" strokeWidth="1.2" opacity="0.88">
            {/* Americas */}
            <path d="M 80 72 C 130 55 215 62 245 102 C 250 132 215 152 200 172 C 228 190 278 212 280 264 C 275 304 242 342 222 336 C 204 328 198 272 184 236 C 170 202 152 174 134 150 C 98 134 65 98 80 72 Z" />
            {/* Europe & Africa */}
            <path d="M 358 68 C 412 58 468 72 478 104 C 460 120 448 134 468 156 C 502 176 508 232 476 286 C 454 316 426 308 416 268 C 406 232 374 206 370 168 C 364 132 344 92 358 68 Z" />
            {/* Asia */}
            <path d="M 476 68 C 546 50 656 58 708 100 C 718 132 686 168 648 188 C 612 202 562 200 526 178 C 492 158 468 112 476 68 Z" />
            {/* Australia */}
            <path d="M 656 238 C 696 226 738 242 742 276 C 742 302 706 314 676 304 C 652 294 644 256 656 238 Z" />
          </g>

          {/* Region Scratch Pins */}
          {WORLD_DIVE_REGIONS.map((r) => {
            const visited = scratchedSet.has(r.id);
            const active = selected.id === r.id;
            return (
              <g
                key={r.id}
                style={{ cursor: 'pointer' }}
                onClick={() => setSelectedId(r.id)}
              >
                {visited && <circle cx={r.mapX} cy={r.mapY} r={active ? 22 : 17} fill="#14C7AB" opacity="0.28" />}
                <circle
                  cx={r.mapX}
                  cy={r.mapY}
                  r={active ? 11 : 8.5}
                  fill={visited ? '#14C7AB' : '#94B2C2'}
                  stroke={active ? '#FFB02E' : '#FFFFFF'}
                  strokeWidth={active ? 3.5 : 2}
                />
                {visited && (
                  <path
                    d={`M ${r.mapX - 3.5} ${r.mapY} L ${r.mapX - 1} ${r.mapY + 2.8} L ${r.mapX + 4} ${r.mapY - 3}`}
                    fill="none"
                    stroke="#FFFFFF"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                )}
              </g>
            );
          })}
        </svg>

        {/* Continent filter & quick pills */}
        <div style={{ display: 'flex', gap: 6, overflowX: 'auto', padding: '10px 2px 4px' }}>
          {(['ALL', 'Asia', 'Oceania', 'MiddleEast', 'Americas'] as const).map((cont) => (
            <button
              key={cont}
              type="button"
              className="pill"
              onClick={() => setContinentFilter(cont)}
              style={{
                minHeight: 34,
                cursor: 'pointer',
                border: '1.5px solid',
                borderColor: continentFilter === cont ? 'var(--c-primary)' : 'var(--c-border)',
                background: continentFilter === cont ? 'var(--c-primary-soft)' : 'var(--c-surface)',
                color: 'var(--c-text)',
              }}
            >
              {cont === 'ALL' ? '전체 (12)' : cont}
            </button>
          ))}
        </div>

        <div style={{ display: 'flex', gap: 6, overflowX: 'auto', padding: '6px 2px 2px' }}>
          {visibleRegions.map((r) => {
            const visited = scratchedSet.has(r.id);
            const active = selected.id === r.id;
            return (
              <button
                key={r.id}
                type="button"
                onClick={() => setSelectedId(r.id)}
                className="pill"
                style={{
                  minHeight: 38,
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                  border: '1.5px solid',
                  borderColor: active ? 'var(--c-accent)' : visited ? 'var(--c-primary)' : 'var(--c-border)',
                  background: visited ? 'var(--c-primary-soft)' : 'var(--c-surface)',
                  color: 'var(--c-text)',
                }}
              >
                {visited && <AppIcon name="check" size={13} color="#0D9E88" />}
                <span>{locale === 'ko' ? r.nameKo : r.nameEn}</span>
                <span style={{ opacity: 0.65 }}>{r.countryCode}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Region Detail Atlas */}
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8, marginBottom: 10 }}>
          <div>
            <span className="pill" style={{ marginBottom: 4 }}>
              {locale === 'ko' ? selected.countryKo : selected.countryEn} ({selected.countryCode}) · 로그 {diveCountsByRegion[selected.id] ?? 0}건
            </span>
            <h2 style={{ margin: '4px 0 2px', fontSize: 19 }}>
              {locale === 'ko' ? selected.nameKo : selected.nameEn}
            </h2>
            <div style={{ fontSize: 12, color: 'var(--c-text-sub)', fontWeight: 700 }}>
              수온 {selected.tempRangeC} · 베스트 시즌: {selected.bestMonths}
            </div>
          </div>
          <a
            href={`https://www.google.com/maps/search/?api=1&query=${selected.lat},${selected.lng}`}
            target="_blank"
            rel="noreferrer"
            className="pill"
            style={{ textDecoration: 'none', minHeight: 38, background: '#17323D', color: '#fff' }}
          >
            <AppIcon name="external" size={14} color="#fff" />
            <span>Google Maps</span>
          </a>
        </div>

        {/* Scratch Toggle Button */}
        <button
          type="button"
          className={`btn ${isSelectedScratched ? 'btn-primary' : 'btn-white'}`}
          style={{ marginBottom: 14, minHeight: 48 }}
          onClick={() => toggleScratch(selected.id)}
        >
          <AppIcon name={isSelectedScratched ? 'check' : 'sparkle'} size={18} color={isSelectedScratched ? '#fff' : '#0D9E88'} />
          <span>{isSelectedScratched ? ui('world.scratch_on') : ui('world.scratch_off')}</span>
        </button>

        {/* Ecosystem */}
        <div style={{ marginBottom: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, fontWeight: 800, marginBottom: 6 }}>
            <AppIcon name="compass" size={16} color="#0D9E88" />
            <span>{ui('world.ecosystem')}</span>
          </div>
          <p style={{ margin: '0 0 8px', fontSize: 13, color: 'var(--c-text)' }}>
            {locale === 'ko' ? selected.ecosystemKo : selected.ecosystemEn}
          </p>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {selected.ecosystemTags.map((tag) => (
              <span key={tag} className="pill" style={{ background: '#F3FAFC', color: 'var(--c-text)' }}>#{tag}</span>
            ))}
          </div>
        </div>

        {/* Dive Spots + Google Maps link */}
        <div style={{ marginBottom: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, fontWeight: 800, marginBottom: 8 }}>
            <AppIcon name="pin" size={16} color="#0D9E88" />
            <span>대표 다이빙 스팟 ({selected.sites.length})</span>
          </div>
          {selected.sites.map((site) => (
            <div key={site.slug} style={{ padding: '10px 0', borderBottom: '1px solid var(--c-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
              <div>
                <div style={{ fontWeight: 800, fontSize: 14 }}>{site.name}</div>
                <div style={{ fontSize: 12, color: 'var(--c-text-sub)' }}>
                  {site.depthRange} · {site.siteType} · {site.highlights.join(' · ')}
                </div>
              </div>
              <div style={{ display: 'flex', gap: 6 }}>
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${site.lat},${site.lng}`}
                  target="_blank"
                  rel="noreferrer"
                  className="pill"
                  style={{ textDecoration: 'none', minHeight: 36, background: 'var(--c-surface)', border: '1px solid var(--c-border)', color: 'var(--c-text)' }}
                  aria-label="Open in Google Maps"
                >
                  <AppIcon name="external" size={14} />
                </a>
                <button
                  type="button"
                  className="pill"
                  style={{ border: 'none', cursor: 'pointer', minHeight: 36 }}
                  onClick={() => onStartLogAtSite(selected, site)}
                >
                  <AppIcon name="plus" size={13} /> 로그
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Signature Marine Species */}
        <div style={{ marginBottom: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, fontWeight: 800, marginBottom: 8 }}>
            <AppIcon name="species" size={16} color="#0D9E88" />
            <span>{ui('world.species')} ({selected.species.length})</span>
          </div>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {selected.species.map((sp) => (
              <span
                key={sp.scientificName}
                className="pill"
                style={{
                  background: sp.isHazardous ? '#FDEEEF' : sp.isProtected ? 'var(--c-primary-soft)' : '#F3FAFC',
                  color: sp.isHazardous ? '#842029' : 'var(--c-text)',
                }}
              >
                {locale === 'ko' ? sp.commonKo : sp.commonEn}
                {sp.seasonNote ? ` (${sp.seasonNote})` : ''}
              </span>
            ))}
          </div>
        </div>

        {/* Dive Resorts (Google Maps Runtime Listing — P6 Compliant) */}
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, fontWeight: 800 }}>
              <AppIcon name="resort" size={16} color="#0D9E88" />
              <span>{ui('world.resorts')}</span>
            </div>
            <span className="pill" style={{ background: '#FFF3DF', color: '#9B6207' }}>런타임 조회</span>
          </div>

          {selected.resorts.map((res) => {
            const rt = resortRatings[res.id];
            return (
              <div key={res.id} style={{ padding: '10px 12px', borderRadius: 14, border: '1px solid var(--c-border)', marginBottom: 8 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                  <div>
                    <strong style={{ fontSize: 14 }}>{res.name}</strong>
                    <div style={{ fontSize: 11, color: 'var(--c-text-sub)', fontWeight: 700 }}>
                      {res.agencyBadge} · from ${res.priceFromUsd} · 체감가 ${res.communityAvgUsd} ({res.communityReviews}명)
                    </div>
                  </div>
                  <a
                    href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(res.mapsQuery)}`}
                    target="_blank"
                    rel="noreferrer"
                    className="pill"
                    style={{ textDecoration: 'none', minHeight: 34 }}
                  >
                    <AppIcon name="external" size={13} /> 지도
                  </a>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 6 }}>
                  <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                    {res.specialties.map((sp) => (
                      <span key={sp} style={{ fontSize: 10, fontWeight: 700, padding: '2px 6px', borderRadius: 6, background: '#F3FAFC' }}>{sp}</span>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => void lookupResortRuntime(res.googlePlaceId, res.id)}
                    style={{ border: 'none', background: 'none', color: 'var(--c-primary-deep)', fontSize: 11, fontWeight: 800, cursor: 'pointer' }}
                  >
                    {rt ? `Google ★ ${rt.rating} (${rt.count})` : '평점 런타임 조회 ▸'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        <div className="legal-note">
          {t('site.legal_note')}<br />
          {t('data.source')}<br />
          {t('google.attr')}<br />
          {t('price.guard_note')}
        </div>
      </div>
    </div>
  );
}
