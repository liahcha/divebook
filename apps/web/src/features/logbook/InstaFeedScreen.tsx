import { useMemo, useState } from 'react';
import { computeExitTime, getWorldCountries, translateUi, type BuddyTag, type DiveRecord } from '@divebook/domain';
import { AppIcon } from '../../components/AppIcon';
import { BubuSvg } from '../../components/BubuSvg';
import { SpeciesIcon } from '../../components/SpeciesIcon';

interface InstaFeedScreenProps {
  dives: DiveRecord[];
  handle: string;
  avatarUrl?: string;
  locale: string;
  onSelectDive: (diveId: string) => void;
  onToggleLike: (diveId: string) => void;
  onOpenTour: (tourId: string) => void;
  onOpenToursTab: () => void;
  onAddLogInTour?: (tourId: string, tourName: string, prevDive?: DiveRecord) => void;
  onOpenBuddyLog?: (dive: DiveRecord, buddy: BuddyTag) => void;
}

function getThemeClass(d: DiveRecord): string {
  if (d.mode === 'freedive') return 'ig-theme-fd';
  switch (d.photoTheme) {
    case 'manta': return 'ig-theme-manta';
    case 'deep': return 'ig-theme-deep';
    case 'sunset': return 'ig-theme-sunset';
    case 'kelp': return 'ig-theme-kelp';
    case 'wall': return 'ig-theme-wall';
    default: return 'ig-theme-reef';
  }
}

function UnderwaterDecor({ theme, isFreedive }: { theme?: DiveRecord['photoTheme']; isFreedive: boolean }) {
  return (
    <svg
      width="100%"
      height="100%"
      viewBox="0 0 360 270"
      preserveAspectRatio="xMidYMid slice"
      style={{ position: 'absolute', inset: 0, pointerEvents: 'none', opacity: 0.28 }}
      aria-hidden="true"
    >
      <circle cx="64" cy="60" r="36" fill="#FFFFFF" opacity="0.25" />
      <circle cx="290" cy="86" r="18" fill="#FFFFFF" opacity="0.22" />
      <circle cx="310" cy="54" r="9" fill="#FFFFFF" opacity="0.35" />
      {isFreedive ? (
        <path d="M 180 20 V 240 M 168 95 Q 180 75 192 95" stroke="#FFFFFF" strokeWidth="3" strokeDasharray="6 6" fill="none" />
      ) : theme === 'manta' ? (
        <path d="M 110 120 C 145 86 170 86 184 98 C 198 86 225 86 258 120 C 225 142 200 152 184 152 C 168 152 145 142 110 120 Z M 184 152 L 184 190" fill="#FFFFFF" />
      ) : (
        <g fill="#FFFFFF">
          <ellipse cx="180" cy="135" rx="34" ry="20" />
          <polygon points="212,135 236,118 236,152" />
          <ellipse cx="105" cy="165" rx="16" ry="9" opacity="0.7" />
        </g>
      )}
    </svg>
  );
}

export function InstaFeedScreen({
  dives,
  handle,
  avatarUrl,
  locale,
  onSelectDive,
  onToggleLike,
  onAddLogInTour,
  onOpenBuddyLog,
}: InstaFeedScreenProps) {
  const [layout, setLayout] = useState<'feed' | 'grid' | 'tours'>('feed');
  const [activeTourId, setActiveTourId] = useState<string | null>(null);
  const [modeFilter, setModeFilter] = useState<'all' | 'scuba' | 'technical' | 'freedive'>('all');
  const [countryFilter, setCountryFilter] = useState<string>('ALL');
  const [regionFilter, setRegionFilter] = useState<string>('ALL');
  const [showPhotoTagsId, setShowPhotoTagsId] = useState<string | null>(null);
  const [limit, setLimit] = useState(18);

  const ui = (k: string) => translateUi(locale, k);
  const worldCountries = useMemo(() => getWorldCountries(), []);
  const countryNameMap = useMemo(() => {
    const m = new Map<string, string>();
    for (const c of worldCountries) m.set(c.countryCode, locale === 'ko' ? c.countryKo : c.countryEn);
    return m;
  }, [worldCountries, locale]);

  const loggedCountries = useMemo(() => {
    const counts = new Map<string, number>();
    for (const d of dives) counts.set(d.country, (counts.get(d.country) ?? 0) + 1);
    return Array.from(counts.entries())
      .map(([code, count]) => ({ code, name: countryNameMap.get(code) ?? code, count }))
      .sort((a, b) => b.count - a.count);
  }, [dives, countryNameMap]);

  const loggedRegions = useMemo(() => {
    const counts = new Map<string, number>();
    for (const d of dives) {
      if (countryFilter !== 'ALL' && d.country !== countryFilter) continue;
      counts.set(d.region, (counts.get(d.region) ?? 0) + 1);
    }
    return Array.from(counts.entries())
      .map(([region, count]) => ({ region, count }))
      .sort((a, b) => b.count - a.count);
  }, [dives, countryFilter]);

  const scubaCount = useMemo(() => dives.filter((d) => d.mode === 'scuba').length, [dives]);
  const techCount = useMemo(() => dives.filter((d) => d.mode === 'technical').length, [dives]);
  const fdCount = useMemo(() => dives.filter((d) => d.mode === 'freedive').length, [dives]);
  const filtered = useMemo(
    () =>
      dives.filter((d) => {
        if (modeFilter !== 'all' && d.mode !== modeFilter) return false;
        if (countryFilter !== 'ALL' && d.country !== countryFilter) return false;
        if (regionFilter !== 'ALL' && d.region !== regionFilter) return false;
        return true;
      }),
    [dives, modeFilter, countryFilter, regionFilter],
  );
  const visible = filtered.slice(0, limit);

  const tourGroups = useMemo(() => {
    const map = new Map<string, DiveRecord[]>();
    for (const d of filtered) {
      const key = d.tourId || `tour-${d.region}`;
      const list = map.get(key) ?? [];
      list.push(d);
      map.set(key, list);
    }
    return Array.from(map.entries()).map(([tourId, list]) => {
      const sorted = [...list].sort((a, b) => b.timestampMs - a.timestampMs);
      const dates = sorted.map((x) => x.date).sort();
      const sites = Array.from(new Set(sorted.map((x) => x.site)));
      const cover = sorted.find((x) => x.photoPreviewUrl)?.photoPreviewUrl;
      const avgTemp = Number((sorted.reduce((acc, x) => acc + x.tempC, 0) / sorted.length).toFixed(1));
      const avgVis = Math.round(sorted.reduce((acc, x) => acc + x.visM, 0) / sorted.length);
      return {
        tourId,
        tourName: sorted[0].tourName || `${sorted[0].region} 투어`,
        region: sorted[0].region,
        country: sorted[0].country,
        dives: sorted,
        startDate: dates[0],
        endDate: dates[dates.length - 1],
        sites,
        cover,
        avgTemp,
        avgVis,
      };
    });
  }, [filtered]);

  const activeTour = activeTourId ? tourGroups.find((t) => t.tourId === activeTourId) ?? null : null;

  return (
    <div>
      {/* Instagram-style Sticky 3-Tab Underline Bar (스토리 뷰 · 갤러리 · 투어별 — 아래 뷰만 전환) */}
      <div
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 18,
          background: 'var(--c-bg)',
          paddingTop: 2,
          marginBottom: 10,
          borderBottom: '1px solid var(--c-border)',
          display: 'grid',
          gridTemplateColumns: '1fr 1fr 1fr',
        }}
      >
        {([
          { id: 'feed' as const, icon: 'feed' as const, label: ui('feed.stories') },
          { id: 'grid' as const, icon: 'gallery' as const, label: ui('feed.gallery') },
          { id: 'tours' as const, icon: 'trips' as const, label: `${ui('feed.tours')} (${tourGroups.length})` },
        ]).map((tb) => {
          const active = layout === tb.id;
          return (
            <button
              key={tb.id}
              type="button"
              onClick={() => {
                setLayout(tb.id);
                if (tb.id !== 'tours') setActiveTourId(null);
              }}
              style={{
                minHeight: 44,
                border: 'none',
                borderBottom: active ? '2.5px solid #17323D' : '2.5px solid transparent',
                background: 'transparent',
                color: active ? '#17323D' : 'var(--c-text-sub)',
                fontWeight: active ? 900 : 700,
                fontSize: 12.5,
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 5,
                fontFamily: 'inherit',
              }}
            >
              <AppIcon name={tb.icon} size={16} color={active ? '#17323D' : '#6F8B98'} />
              <span>{tb.label}</span>
            </button>
          );
        })}
      </div>

      {/* Mode Filters (4-column grid, zero horizontal scroll) */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 5, marginBottom: 8 }}>
        {([
          ['all', `전체 ${dives.length}`],
          ['scuba', `레크 ${scubaCount}`],
          ['technical', `테크 ${techCount}`],
          ['freedive', `프리 ${fdCount}`],
        ] as const).map(([k, label]) => (
          <button
            key={k}
            type="button"
            onClick={() => { setModeFilter(k); setLimit(18); }}
            style={{
              minHeight: 34,
              borderRadius: 10,
              fontSize: 11.5,
              fontWeight: 800,
              cursor: 'pointer',
              fontFamily: 'inherit',
              border: '1.5px solid',
              borderColor: modeFilter === k ? 'var(--c-primary)' : 'var(--c-border)',
              background: modeFilter === k ? 'var(--c-primary-soft)' : 'var(--c-surface)',
              color: modeFilter === k ? 'var(--c-primary-deep)' : 'var(--c-text-sub)',
            }}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Country & Region Filter Bar */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, marginBottom: 12 }}>
        <select
          className="input-box"
          style={{ minHeight: 40, fontSize: 12, padding: '0 10px' }}
          aria-label="국가별 필터"
          value={countryFilter}
          onChange={(e) => {
            setCountryFilter(e.target.value);
            setRegionFilter('ALL');
            setLimit(18);
          }}
        >
          <option value="ALL">국가 전체 ({loggedCountries.length}개국)</option>
          {loggedCountries.map((c) => (
            <option key={c.code} value={c.code}>
              {c.name} ({c.count})
            </option>
          ))}
        </select>
        <select
          className="input-box"
          style={{ minHeight: 40, fontSize: 12, padding: '0 10px' }}
          aria-label="지역별 필터"
          value={regionFilter}
          onChange={(e) => {
            setRegionFilter(e.target.value);
            setLimit(18);
          }}
        >
          <option value="ALL">지역 전체 ({loggedRegions.length}곳)</option>
          {loggedRegions.map((r) => (
            <option key={r.region} value={r.region}>
              {r.region} ({r.count})
            </option>
          ))}
        </select>
      </div>

      {/* 1. Stories Full-Bleed Visual Stream */}
      {layout === 'feed' && (
        <div>
          {visible.map((d) => (
            <article key={d.id} className="ig-card">
              <div className="ig-head">
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  {avatarUrl ? (
                    <img src={avatarUrl} alt={handle} style={{ width: 34, height: 34, borderRadius: '50%', objectFit: 'cover' }} />
                  ) : (
                    <div style={{ width: 34, height: 34, borderRadius: '50%', background: 'var(--c-primary-soft)', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
                      <BubuSvg stage={3} expression="idle" size={32} />
                    </div>
                  )}
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 800, lineHeight: '16px' }}>
                      {handle} <span style={{ color: 'var(--c-text-sub)', fontWeight: 700 }}>· #{d.num}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setLayout('tours');
                        setActiveTourId(d.tourId);
                      }}
                      style={{ border: 'none', background: 'none', padding: 0, fontSize: 11, fontWeight: 700, color: 'var(--c-primary-deep)', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 3 }}
                    >
                      <AppIcon name="trips" size={12} color="#0D9E88" />
                      <span>{d.tourName}</span>
                    </button>
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--c-text-sub)' }}>{d.date}</div>
                  {d.entryTime && (
                    <div style={{ fontSize: 10, fontWeight: 700, color: 'var(--c-primary-deep)' }}>
                      {d.entryTime}→{d.exitTime || computeExitTime(d.entryTime, d.durationMin)}
                    </div>
                  )}
                </div>
              </div>

              <div
                className={`ig-visual ${d.photoPreviewUrl ? '' : getThemeClass(d)}`}
                style={d.photoPreviewUrl ? { backgroundImage: `url(${d.photoPreviewUrl})` } : undefined}
                onClick={() => onSelectDive(d.id)}
              >
                {!d.photoPreviewUrl && <UnderwaterDecor theme={d.photoTheme} isFreedive={d.mode === 'freedive'} />}

                <div className="ig-hud-top">
                  <div className="ig-glass" style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                    <AppIcon name="pin" size={13} color="#5FD3C0" />
                    <span>{d.site} · {d.region}</span>
                  </div>
                  <div style={{ display: 'flex', gap: 4 }}>
                    <span className="ig-glass">
                      {d.mode === 'freedive' ? (d.freediveDiscipline ?? 'CWT') : d.gasMix === 'AIR' ? 'Air' : (d.gasMix ?? 'EAN32')}
                    </span>
                    {d.buddies && d.buddies.length > 0 && (
                      <button
                        type="button"
                        className="ig-glass"
                        style={{ display: 'inline-flex', alignItems: 'center', gap: 3, cursor: 'pointer' }}
                        onClick={(e) => {
                          e.stopPropagation();
                          setShowPhotoTagsId((cur) => (cur === d.id ? null : d.id));
                        }}
                        aria-label="태그된 버디 보기"
                      >
                        <AppIcon name="user" size={12} color="#FFFFFF" />
                        <span>{d.buddies.length}</span>
                      </button>
                    )}
                    {d.stampIds.length > 0 && (
                      <span className="ig-glass" style={{ display: 'inline-flex', alignItems: 'center' }}>
                        <AppIcon name="stamp" size={13} color="#FFB02E" />
                      </span>
                    )}
                  </div>
                </div>

                {/* Instagram-style Floating Photo Tag Callouts */}
                {showPhotoTagsId === d.id && d.buddies && d.buddies.length > 0 && (
                  <div
                    style={{
                      position: 'absolute',
                      top: '38%',
                      left: 14,
                      right: 14,
                      display: 'flex',
                      justifyContent: 'space-around',
                      gap: 8,
                      flexWrap: 'wrap',
                      zIndex: 4,
                    }}
                  >
                    {d.buddies.map((b) => (
                      <button
                        key={b.handle}
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onOpenBuddyLog?.(d, b);
                        }}
                        style={{
                          background: 'rgba(15, 28, 36, 0.86)',
                          color: '#FFFFFF',
                          border: '1px solid rgba(255,255,255,0.3)',
                          borderRadius: 10,
                          padding: '5px 10px',
                          fontSize: 11,
                          fontWeight: 800,
                          cursor: 'pointer',
                          boxShadow: '0 6px 14px rgba(0,0,0,0.35)',
                        }}
                      >
                        {b.handle} · 로그 보기 ▸
                      </button>
                    ))}
                  </div>
                )}

                <div className="ig-hud-bottom">
                  <div>
                    <div className="ig-metric-val">{d.depthM}m</div>
                    <div className="ig-metric-lbl">최대수심</div>
                  </div>
                  <div>
                    <div className="ig-metric-val">{d.durationMin}분</div>
                    <div className="ig-metric-lbl">다이브타임</div>
                  </div>
                  <div>
                    <div className="ig-metric-val">{d.tempC}°C</div>
                    <div className="ig-metric-lbl">수온</div>
                  </div>
                  <div>
                    <div className="ig-metric-val">{d.visM}m</div>
                    <div className="ig-metric-lbl">시야</div>
                  </div>
                </div>
              </div>

              <div className="ig-body">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                  <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                    <button
                      type="button"
                      onClick={() => onToggleLike(d.id)}
                      style={{ border: 'none', background: 'none', cursor: 'pointer', padding: '4px', minHeight: 36, display: 'inline-flex', alignItems: 'center' }}
                      aria-label="좋아요"
                    >
                      <AppIcon name={d.liked ? 'heartFilled' : 'heart'} size={20} />
                    </button>
                    <button
                      type="button"
                      onClick={() => onSelectDive(d.id)}
                      className="pill"
                      style={{ border: 'none', cursor: 'pointer', minHeight: 34 }}
                    >
                      <AppIcon name="book" size={13} />
                      <span>로그 상세</span>
                    </button>
                  </div>
                  {d.mode === 'scuba' && (
                    <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--c-text-sub)' }}>
                      {d.suit ?? '3mm'} · {d.weightKg ?? 4}kg · {d.startBar ?? 200}→{d.endBar ?? 55}bar
                    </span>
                  )}
                </div>

                <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 6 }}>
                  {d.story.filter(Boolean).slice(0, 2).join(' — ')}
                </div>

                {/* Sleek Instagram-style @Buddy Mentions (Clickable -> Linked Friend Dive Log) */}
                {d.buddies && d.buddies.length > 0 && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
                    <span style={{ fontSize: 11, fontWeight: 800, color: 'var(--c-text-sub)' }}>with</span>
                    {d.buddies.map((b) => (
                      <button
                        key={b.handle}
                        type="button"
                        onClick={() => onOpenBuddyLog?.(d, b)}
                        style={{
                          border: 'none',
                          background: '#EAF4FA',
                          color: '#1A5276',
                          borderRadius: 99,
                          padding: '3px 9px',
                          fontSize: 11,
                          fontWeight: 800,
                          cursor: 'pointer',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 3,
                        }}
                      >
                        <span>{b.handle}</span>
                      </button>
                    ))}
                  </div>
                )}

                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', fontSize: 12, color: 'var(--c-primary-deep)', fontWeight: 700, alignItems: 'center' }}>
                  {d.species.map((sp) => (
                    <span
                      key={sp}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 4,
                        padding: '2px 8px 2px 4px',
                        borderRadius: 99,
                        background: 'var(--c-primary-soft)',
                        fontSize: 11,
                      }}
                    >
                      <SpeciesIcon speciesName={sp} size={16} />
                      <span>{sp}</span>
                    </span>
                  ))}
                  {d.computerModel && (
                    <span style={{ color: 'var(--c-text-sub)', display: 'inline-flex', alignItems: 'center', gap: 3 }}>
                      <AppIcon name="computer" size={12} /> {d.computerModel}
                    </span>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* 2. Gallery Mosaic View */}
      {layout === 'grid' && (
        <div className="ig-grid-3">
          {visible.map((d) => (
            <button
              key={d.id}
              type="button"
              className={`ig-grid-tile ${d.photoPreviewUrl ? '' : getThemeClass(d)}`}
              style={d.photoPreviewUrl ? { backgroundImage: `url(${d.photoPreviewUrl})`, backgroundSize: 'cover', backgroundPosition: 'center' } : undefined}
              onClick={() => onSelectDive(d.id)}
            >
              <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(8,18,28,.75) 0%, transparent 60%)' }} />
              <div style={{ position: 'absolute', top: 6, right: 6, fontSize: 10, fontWeight: 800, color: '#fff', background: 'rgba(0,0,0,.4)', borderRadius: 6, padding: '1px 5px' }}>
                #{d.num}
              </div>
              <div style={{ position: 'absolute', bottom: 6, left: 6, right: 6, color: '#fff' }}>
                <div style={{ fontSize: 11, fontWeight: 800, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{d.site}</div>
                <div style={{ fontSize: 10, opacity: 0.9, fontWeight: 700 }}>{d.depthM}m · {d.durationMin}분</div>
              </div>
            </button>
          ))}
        </div>
      )}

      {/* 3. Inline Tour Collections View (Same tab shell — zero menu jump!) */}
      {layout === 'tours' && (
        <div>
          {activeTour ? (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                <button
                  type="button"
                  className="pill"
                  style={{ border: 'none', cursor: 'pointer', minHeight: 36 }}
                  onClick={() => setActiveTourId(null)}
                >
                  <AppIcon name="back" size={14} /> 전체 투어 ({tourGroups.length})
                </button>
                <span className="pill">{activeTour.country} · {activeTour.dives.length} Dives</span>
              </div>

              <div className="card card-mint" style={{ padding: 14 }}>
                <div style={{ fontSize: 17, fontWeight: 900, marginBottom: 3 }}>{activeTour.tourName}</div>
                <div style={{ fontSize: 12, color: 'var(--c-text-sub)', marginBottom: 8 }}>
                  {activeTour.startDate} ~ {activeTour.endDate} · 평균 수온 {activeTour.avgTemp}°C · 평균 시야 {activeTour.avgVis}m
                </div>
                <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap', marginBottom: 10 }}>
                  {activeTour.sites.slice(0, 6).map((s) => (
                    <span key={s} className="pill" style={{ background: '#fff' }}>
                      <AppIcon name="pin" size={11} /> {s}
                    </span>
                  ))}
                </div>
                {onAddLogInTour && (
                  <button
                    type="button"
                    className="btn-3d btn-mint"
                    style={{ minHeight: 42, fontSize: 13 }}
                    onClick={() => onAddLogInTour(activeTour.tourId, activeTour.tourName, activeTour.dives[0])}
                  >
                    + 이 투어에 다음 로그 추가
                  </button>
                )}
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {activeTour.dives.map((d) => (
                  <div
                    key={d.id}
                    className="card"
                    style={{ marginBottom: 0, padding: '11px 13px', cursor: 'pointer', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}
                    onClick={() => onSelectDive(d.id)}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                      <div
                        className={d.photoPreviewUrl ? '' : getThemeClass(d)}
                        style={{
                          width: 48,
                          height: 48,
                          borderRadius: 12,
                          flexShrink: 0,
                          backgroundImage: d.photoPreviewUrl ? `url(${d.photoPreviewUrl})` : undefined,
                          backgroundSize: 'cover',
                          backgroundPosition: 'center',
                        }}
                      />
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontSize: 11, color: 'var(--c-text-sub)', fontWeight: 700 }}>
                          #{d.num} · {d.date} {d.entryTime ?? ''}
                        </div>
                        <strong style={{ fontSize: 14, display: 'block' }}>{d.site}</strong>
                        <div style={{ fontSize: 11.5, color: 'var(--c-text-sub)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {d.story[0]}
                        </div>
                      </div>
                    </div>
                    <div style={{ textAlign: 'right', fontWeight: 900, color: 'var(--c-primary-deep)', flexShrink: 0 }}>
                      {d.depthM}m
                      <div style={{ fontSize: 11, color: 'var(--c-text-sub)' }}>{d.durationMin}분</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 9 }}>
              {tourGroups.map((tour) => (
                <button
                  key={tour.tourId}
                  type="button"
                  onClick={() => setActiveTourId(tour.tourId)}
                  style={{
                    border: '1.5px solid var(--c-border)',
                    borderRadius: 18,
                    overflow: 'hidden',
                    padding: 0,
                    background: '#FFFFFF',
                    textAlign: 'left',
                    cursor: 'pointer',
                    display: 'flex',
                    flexDirection: 'column',
                    boxShadow: '0 4px 12px rgba(23,50,61,0.06)',
                  }}
                >
                  <div
                    style={{
                      height: 108,
                      width: '100%',
                      position: 'relative',
                      background: tour.cover
                        ? `linear-gradient(to top, rgba(10,28,38,.78), rgba(10,28,38,.12)), url(${tour.cover}) center/cover`
                        : 'linear-gradient(135deg, #104F6E 0%, #14C7AB 100%)',
                      padding: 10,
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                      color: '#fff',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: 10, fontWeight: 800, background: 'rgba(0,0,0,0.36)', padding: '2px 7px', borderRadius: 99 }}>
                        {tour.country}
                      </span>
                      <span style={{ fontSize: 10, fontWeight: 900, background: '#14C7AB', padding: '2px 7px', borderRadius: 99 }}>
                        {tour.dives.length} Dives
                      </span>
                    </div>
                    <div style={{ fontSize: 13.5, fontWeight: 900, lineHeight: 1.25 }}>{tour.tourName}</div>
                  </div>
                  <div style={{ padding: '8px 10px 10px' }}>
                    <div style={{ fontSize: 11, fontWeight: 800, color: 'var(--c-text)' }}>{tour.region}</div>
                    <div style={{ fontSize: 10, color: 'var(--c-text-sub)', fontWeight: 700, marginTop: 2 }}>
                      {tour.startDate} ~ {tour.endDate.slice(5)}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {layout !== 'tours' && visible.length < filtered.length && (
        <button type="button" className="btn btn-white" style={{ marginTop: 12 }} onClick={() => setLimit((n) => n + 24)}>
          로그 24건 더 보기 ({visible.length} / {filtered.length})
        </button>
      )}
    </div>
  );
}
