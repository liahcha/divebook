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
  onOpenTour,
  onOpenToursTab,
  onOpenBuddyLog,
}: InstaFeedScreenProps) {
  const [layout, setLayout] = useState<'feed' | 'grid'>('feed');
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

  return (
    <div>
      {/* Refined Editorial View Switcher */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 6, marginBottom: 10 }}>
        <button
          type="button"
          onClick={() => setLayout('feed')}
          style={{
            minHeight: 44,
            borderRadius: 14,
            border: '1.5px solid',
            borderColor: layout === 'feed' ? 'var(--c-primary)' : 'var(--c-border)',
            background: layout === 'feed' ? 'var(--c-primary-soft)' : 'var(--c-surface)',
            fontWeight: 800,
            fontSize: 12,
            cursor: 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 5,
          }}
        >
          <AppIcon name="feed" size={15} color={layout === 'feed' ? '#0D9E88' : '#6F8B98'} />
          <span>{ui('feed.stories')}</span>
        </button>
        <button
          type="button"
          onClick={() => setLayout('grid')}
          style={{
            minHeight: 44,
            borderRadius: 14,
            border: '1.5px solid',
            borderColor: layout === 'grid' ? 'var(--c-primary)' : 'var(--c-border)',
            background: layout === 'grid' ? 'var(--c-primary-soft)' : 'var(--c-surface)',
            fontWeight: 800,
            fontSize: 12,
            cursor: 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 5,
          }}
        >
          <AppIcon name="gallery" size={15} color={layout === 'grid' ? '#0D9E88' : '#6F8B98'} />
          <span>{ui('feed.gallery')}</span>
        </button>
        <button
          type="button"
          onClick={onOpenToursTab}
          style={{
            minHeight: 44,
            borderRadius: 14,
            border: '1.5px solid var(--c-border)',
            background: 'var(--c-surface)',
            fontWeight: 800,
            fontSize: 12,
            cursor: 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 5,
          }}
        >
          <AppIcon name="trips" size={15} color="#6F8B98" />
          <span>{ui('feed.tours')}</span>
        </button>
      </div>

      {/* Mode Filters */}
      <div style={{ display: 'flex', gap: 6, marginBottom: 8, overflowX: 'auto' }}>
        {([
          ['all', `전체 (${dives.length})`, null],
          ['scuba', `레크 (${scubaCount})`, 'scuba'],
          ['technical', `테크 (${techCount})`, 'tank'],
          ['freedive', `프리 (${fdCount})`, 'freedive'],
        ] as const).map(([k, label, icon]) => (
          <button
            key={k}
            type="button"
            onClick={() => { setModeFilter(k); setLimit(18); }}
            className="pill"
            style={{
              minHeight: 38,
              cursor: 'pointer',
              border: '1.5px solid',
              borderColor: modeFilter === k ? 'var(--c-primary)' : 'var(--c-border)',
              background: modeFilter === k ? 'var(--c-primary-soft)' : 'var(--c-surface)',
              color: modeFilter === k ? 'var(--c-primary-deep)' : 'var(--c-text)',
            }}
          >
            {icon && <AppIcon name={icon} size={14} />}
            <span>{label}</span>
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
                      onClick={() => onOpenTour(d.tourId)}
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
                        <span style={{ opacity: 0.72, fontSize: 10 }}>로그 연계</span>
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

      {visible.length < filtered.length && (
        <button type="button" className="btn btn-white" style={{ marginTop: 12 }} onClick={() => setLimit((n) => n + 24)}>
          로그 24건 더 보기 ({visible.length} / {filtered.length})
        </button>
      )}
    </div>
  );
}
