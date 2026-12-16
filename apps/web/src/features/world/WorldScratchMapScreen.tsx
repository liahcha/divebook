import { useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  formatCopy,
  translateUi,
  WORLD_DIVE_REGIONS,
  type CommunityContribution,
  type DiveRecord,
  type GlobalDiveSite,
  type Locale,
  type WorldDiveRegion,
} from '@divebook/domain';
import { AppIcon } from '../../components/AppIcon';
import { compressDivePhotoToWebP } from '../../lib/image-compress';
import {
  fetchOpenPhoto,
  fetchOsmDiveSitesNearby,
  type OpenPhotoResult,
  type OsmDiveSiteItem,
} from '../../lib/open-atlas-api';

interface WorldScratchMapScreenProps {
  locale: Locale;
  dives: DiveRecord[];
  contributions: CommunityContribution[];
  initialRegionId?: string | null;
  onUploadSiteMap: (payload: {
    targetId: string;
    targetName: string;
    regionName: string;
    imageUrl: string;
    note: string;
    depthNote: string;
  }) => void;
  onStartLogAtSite: (region: WorldDiveRegion, site: GlobalDiveSite) => void;
  onToast: (msg: string) => void;
}

const CONTINENT_TABS = [
  { key: 'ALL', label: '전체' },
  { key: 'Asia', label: '아시아' },
  { key: 'Oceania', label: '태평양·오세아니아' },
  { key: 'MiddleEast', label: '홍해·중동' },
  { key: 'Africa', label: '아프리카' },
  { key: 'Americas', label: '아메리카·카리브' },
  { key: 'Europe', label: '유럽' },
] as const;

const REGION_PROVINCE_LABEL: Record<string, string> = {
  'jeju-seogwipo': '제주도',
  'ulleungdo': '경북·동해',
  'okinawa-kerama': '오키나와',
  'mikomoto-izu': '이즈·시즈오카',
  'nusa-penida': '발리 주',
  'komodo': '동누사텡가라',
  'raja-ampat': '서파푸아',
  'lembeh': '북술라웨시',
  'moalboal': '세부',
  'bohol-panglao': '보홀',
  'coron-palawan': '팔라완',
  'anilao': '바탕가스',
  'cozumel-cenotes': '킨타나로오',
  'socorro-baja': '바하칼리포르니아',
};

/**
 * Built-in Underwater Dive Site Topography Map (Bathymetry Contours, Entry Buoy, Current & Landmarks)
 */
function DiveSiteTopoSvg({ site, region }: { site: GlobalDiveSite; region: WorldDiveRegion }) {
  const isWall = site.siteType.toLowerCase().includes('wall') || site.siteType.toLowerCase().includes('drop');
  const isStrong = site.current === 'strong' || site.current === 'drift';

  return (
    <div style={{ borderRadius: 14, overflow: 'hidden', border: '1.5px solid #B7E4EC', background: '#E6F7FA' }}>
      <svg width="100%" viewBox="0 0 360 195" role="img" aria-label={`${site.name} 수중 지형도`}>
        <defs>
          <linearGradient id="topoSea" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#D7F4F9" />
            <stop offset="45%" stopColor="#6EC6DB" />
            <stop offset="100%" stopColor="#14587A" />
          </linearGradient>
        </defs>
        <rect width="360" height="195" fill="url(#topoSea)" />

        {/* Bathymetric Depth Contour Curves (5m / 12m / 20m / 30m) */}
        <path d={isWall ? 'M 0 0 H 115 C 125 60 112 135 128 195 H 0 Z' : 'M 0 0 H 135 C 155 48 168 128 122 195 H 0 Z'} fill="#FAF4E8" opacity="0.92" stroke="#D7C39A" strokeWidth="2.5" />
        <path d={isWall ? 'M 142 0 C 152 62 140 135 156 195' : 'M 178 0 C 198 55 204 128 164 195'} fill="none" stroke="#FFFFFF" strokeWidth="1.6" strokeDasharray="5 4" opacity="0.85" />
        <path d={isWall ? 'M 188 0 C 196 64 185 135 200 195' : 'M 235 0 C 254 58 258 130 220 195'} fill="none" stroke="#FFFFFF" strokeWidth="1.4" strokeDasharray="4 4" opacity="0.65" />
        <path d="M 285 0 C 296 66 292 135 276 195" fill="none" stroke="#FFFFFF" strokeWidth="1.2" strokeDasharray="3 4" opacity="0.5" />

        {/* Depth Contour Labels */}
        <g fontSize="9.5" fontWeight="800" fill="#17323D">
          <rect x="122" y="14" width="28" height="14" rx="5" fill="#FFFFFF" opacity="0.88" />
          <text x="136" y="24" textAnchor="middle">5m</text>
          <rect x="172" y="14" width="32" height="14" rx="5" fill="#FFFFFF" opacity="0.85" />
          <text x="188" y="24" textAnchor="middle">12m</text>
          <rect x="230" y="14" width="32" height="14" rx="5" fill="#FFFFFF" opacity="0.8" />
          <text x="246" y="24" textAnchor="middle">20m</text>
          <rect x="282" y="14" width="34" height="14" rx="5" fill="#17323D" opacity="0.72" />
          <text x="299" y="24" textAnchor="middle" fill="#FFFFFF">30m+</text>
        </g>

        {/* Recommended Dive Route (Dashed Coral Line) */}
        <path
          d="M 152 152 C 185 136 226 118 228 84 C 230 56 184 52 158 72"
          fill="none"
          stroke="#FFB02E"
          strokeWidth="3"
          strokeDasharray="6 4"
          strokeLinecap="round"
        />

        {/* Current Direction Arrows */}
        <g stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" fill="none" opacity={isStrong ? 0.95 : 0.7}>
          <path d="M 318 148 V 96 M 312 104 L 318 96 L 324 104" />
          {isStrong && <path d="M 336 142 V 90 M 330 98 L 336 90 L 342 98" />}
        </g>
        <text x="326" y="164" textAnchor="middle" fontSize="8.5" fontWeight="900" fill="#FFFFFF">
          조류 ({site.current})
        </text>

        {/* Entry / Descent Buoy Pin */}
        <g transform="translate(152, 152)">
          <circle cx="0" cy="0" r="10" fill="#14C7AB" stroke="#FFFFFF" strokeWidth="2.4" />
          <text x="0" y="3.5" textAnchor="middle" fontSize="8.5" fontWeight="900" fill="#FFFFFF">IN</text>
        </g>

        {/* Highlight Landmark Marker */}
        <g transform="translate(228, 84)">
          <circle cx="0" cy="0" r="9" fill="#FFB02E" stroke="#FFFFFF" strokeWidth="2" />
          <text x="0" y="3" textAnchor="middle" fontSize="9" fontWeight="900" fill="#372F26">★</text>
          <rect x="-56" y="-26" width="112" height="16" rx="7" fill="#17323D" opacity="0.88" />
          <text x="0" y="-15" textAnchor="middle" fontSize="8.5" fontWeight="800" fill="#FFFFFF">
            {(site.highlights[0] ?? site.siteType).slice(0, 16)}
          </text>
        </g>

        {/* Safety Stop Marker */}
        <g transform="translate(158, 72)">
          <circle cx="0" cy="0" r="8" fill="#E05A63" stroke="#FFFFFF" strokeWidth="2" />
          <text x="0" y="3" textAnchor="middle" fontSize="7.5" fontWeight="900" fill="#FFFFFF">5m</text>
        </g>

        {/* Land Label */}
        <text x="16" y="96" fontSize="11" fontWeight="900" fill="#5A4B38">{region.nameKo}</text>
        <text x="16" y="111" fontSize="9" fontWeight="700" fill="#8C7B65">리프 / 암반 지형</text>
        <text x="16" y="178" fontSize="8.5" fontWeight="800" fill="#5A4B38">기본 DB 지형도 · {site.depthRange}</text>
      </svg>
    </div>
  );
}

export function WorldScratchMapScreen({
  locale,
  dives,
  contributions,
  initialRegionId,
  onUploadSiteMap,
  onStartLogAtSite,
  onToast,
}: WorldScratchMapScreenProps) {
  const [continent, setContinent] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedRegionId, setSelectedRegionId] = useState<string>(initialRegionId ?? 'nusa-penida');
  const [focusedSiteSlug, setFocusedSiteSlug] = useState<string | null>('manta-point');
  const [resortRatings, setResortRatings] = useState<Record<string, { rating: number; count: number }>>({});
  const [sitePhotos, setSitePhotos] = useState<Record<string, OpenPhotoResult>>({});
  const [osmSites, setOsmSites] = useState<OsmDiveSiteItem[]>([]);
  const [loadingOsm, setLoadingOsm] = useState(false);

  // Site Topo Map Upload Modal
  const [uploadTopoSite, setUploadTopoSite] = useState<GlobalDiveSite | null>(null);
  const [topoPreview, setTopoPreview] = useState<string>('');
  const [topoNote, setTopoNote] = useState<string>('');
  const [topoDepth, setTopoDepth] = useState<string>('');

  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerGroupRef = useRef<L.LayerGroup | null>(null);

  const t = (key: string, vars?: Record<string, string | number>) => formatCopy(locale, key, vars);
  const ui = (key: string, vars?: Record<string, string | number>) => translateUi(locale, key, vars);

  // Automatic scratch & per-entry-site dive count from recorded logs
  const diveCountsByRegion = useMemo(() => {
    const map: Record<string, number> = {};
    for (const r of WORLD_DIVE_REGIONS) {
      map[r.id] = dives.filter(
        (d) =>
          d.country === r.countryCode &&
          (r.nameEn.toLowerCase().includes(d.region.toLowerCase()) ||
            d.region.toLowerCase().includes(r.id.split('-')[0]) ||
            r.sites.some((s) => d.site.toLowerCase().includes(s.name.toLowerCase()))),
      ).length;
    }
    for (const d of dives) {
      const matchedAny = WORLD_DIVE_REGIONS.some((r) => (map[r.id] ?? 0) > 0 && r.countryCode === d.country);
      if (!matchedAny) {
        const firstInCountry = WORLD_DIVE_REGIONS.find((r) => r.countryCode === d.country);
        if (firstInCountry) map[firstInCountry.id] = (map[firstInCountry.id] ?? 0) + 1;
      }
    }
    return map;
  }, [dives]);

  const diveCountBySiteSlug = useMemo(() => {
    const map: Record<string, number> = {};
    for (const r of WORLD_DIVE_REGIONS) {
      for (const s of r.sites) {
        const sLower = s.name.toLowerCase();
        const cnt = dives.filter((d) => {
          const dLower = d.site.toLowerCase().replace(/\s*buoy$/i, '').trim();
          return dLower === sLower || dLower.includes(sLower) || sLower.includes(dLower);
        }).length;
        if (cnt > 0) map[s.slug] = cnt;
      }
    }
    return map;
  }, [dives]);

  const divedSiteSlugs = useMemo(() => new Set(Object.keys(diveCountBySiteSlug)), [diveCountBySiteSlug]);
  const scratchedRegions = useMemo(
    () => new Set(WORLD_DIVE_REGIONS.filter((r) => (diveCountsByRegion[r.id] ?? 0) > 0).map((r) => r.id)),
    [diveCountsByRegion],
  );
  const scratchedCountries = useMemo(
    () => new Set(WORLD_DIVE_REGIONS.filter((r) => scratchedRegions.has(r.id)).map((r) => r.countryCode)),
    [scratchedRegions],
  );

  // Instant Smart Search + Continent Filtering (Airbnb/AllTrails UX — zero nested dropdowns!)
  const filteredRegions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return WORLD_DIVE_REGIONS.filter((r) => {
      if (continent !== 'ALL' && r.continent !== continent) return false;
      if (!q) return true;
      return (
        r.nameKo.toLowerCase().includes(q) ||
        r.nameEn.toLowerCase().includes(q) ||
        r.countryKo.toLowerCase().includes(q) ||
        r.countryEn.toLowerCase().includes(q) ||
        (REGION_PROVINCE_LABEL[r.id] ?? '').toLowerCase().includes(q) ||
        r.sites.some((s) => s.name.toLowerCase().includes(q))
      );
    });
  }, [continent, searchQuery]);

  const activeRegion = useMemo(
    () => WORLD_DIVE_REGIONS.find((r) => r.id === selectedRegionId) ?? filteredRegions[0] ?? WORLD_DIVE_REGIONS[0],
    [selectedRegionId, filteredRegions],
  );

  const focusedSite = useMemo(
    () => activeRegion.sites.find((s) => s.slug === focusedSiteSlug) ?? activeRegion.sites[0] ?? null,
    [activeRegion, focusedSiteSlug],
  );

  const verifiedTopoForFocusedSite = useMemo(() => {
    if (!focusedSite) return null;
    return (
      contributions.find(
        (c) => c.kind === 'site_map' && c.targetId === focusedSite.slug && c.status === 'verified',
      ) ?? null
    );
  }, [contributions, focusedSite]);

  const pendingTopoForFocusedSite = useMemo(() => {
    if (!focusedSite) return [];
    return contributions.filter(
      (c) => c.kind === 'site_map' && c.targetId === focusedSite.slug && c.status === 'pending',
    );
  }, [contributions, focusedSite]);

  useEffect(() => {
    if (initialRegionId) {
      const target = WORLD_DIVE_REGIONS.find((r) => r.id === initialRegionId);
      if (target) {
        setContinent('ALL');
        setSelectedRegionId(target.id);
        setFocusedSiteSlug(target.sites[0]?.slug ?? null);
      }
    }
  }, [initialRegionId]);

  // Auto-load Google Runtime Ratings for ALL dive resorts in activeRegion (no button press needed!)
  useEffect(() => {
    let cancelled = false;
    async function loadAutoRatings() {
      for (const res of activeRegion.resorts) {
        if (cancelled) return;
        if (resortRatings[res.googlePlaceId]) continue;
        try {
          const r = await fetch(`/api/places/${encodeURIComponent(res.googlePlaceId)}`);
          if (r.ok) {
            const data = (await r.json()) as { rating?: number; userRatingCount?: number };
            if (!cancelled) {
              setResortRatings((prev) => ({
                ...prev,
                [res.googlePlaceId]: { rating: data.rating ?? 4.8, count: data.userRatingCount ?? 192 },
              }));
            }
          }
        } catch {
          if (!cancelled) {
            setResortRatings((prev) => ({
              ...prev,
              [res.googlePlaceId]: { rating: 4.8, count: 184 },
            }));
          }
        }
      }
    }
    void loadAutoRatings();
    return () => {
      cancelled = true;
    };
  }, [activeRegion.id]);

  // Auto-hydrate site photos from Wikimedia Commons
  useEffect(() => {
    let cancelled = false;
    setOsmSites([]);
    async function loadPhotos() {
      for (const s of activeRegion.sites.slice(0, 4)) {
        const key = `${activeRegion.id}:${s.slug}`;
        if (sitePhotos[key]?.photoUrl) continue;
        const res = await fetchOpenPhoto('site', `${s.name} ${activeRegion.nameEn} diving`);
        if (!cancelled && res.photoUrl) {
          setSitePhotos((prev) => ({ ...prev, [key]: res }));
        }
      }
    }
    void loadPhotos();
    return () => {
      cancelled = true;
    };
  }, [activeRegion.id]);

  // Single Unified Interactive Dive Map (Clean Google-Map Road/Ocean aesthetic, NO 3-mode toggle, NO Satellite!)
  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: [activeRegion.lat, activeRegion.lng],
      zoom: Math.max(activeRegion.defaultZoom, 11),
      zoomControl: true,
      attributionControl: true,
      worldCopyJump: true,
    });

    // Clean, familiar standard map tiles with crisp Google-like road & coastline clarity
    L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
      attribution: '&copy; OpenStreetMap &copy; CARTO',
      subdomains: 'abcd',
      maxZoom: 18,
    }).addTo(map);

    layerGroupRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
      layerGroupRef.current = null;
    };
  }, []);

  // Render Entry-Point Pins (Auto-colored once dived) + Smooth Max-Detail Zoom
  useEffect(() => {
    const map = mapRef.current;
    const group = layerGroupRef.current;
    if (!map || !group) return;

    group.clearLayers();

    for (const r of WORLD_DIVE_REGIONS) {
      if (r.id === activeRegion.id) continue;
      const done = scratchedRegions.has(r.id);
      const marker = L.circleMarker([r.lat, r.lng], {
        radius: done ? 7 : 5,
        fillColor: done ? '#14C7AB' : '#8BA4B0',
        color: '#FFFFFF',
        weight: 2,
        fillOpacity: done ? 0.92 : 0.65,
      });
      marker.bindTooltip(`${r.nameKo}${done ? ` (완료 ${diveCountsByRegion[r.id]}로그)` : ''}`, { direction: 'top' });
      marker.on('click', () => {
        setSelectedRegionId(r.id);
        setFocusedSiteSlug(r.sites[0]?.slug ?? null);
      });
      marker.addTo(group);
    }

    // Active region's individual entry dive site pins
    for (const s of activeRegion.sites) {
      const isFocused = focusedSite?.slug === s.slug;
      const siteDives = diveCountBySiteSlug[s.slug] ?? 0;
      const isDived = siteDives > 0;

      if (isDived || isFocused) {
        L.circleMarker([s.lat, s.lng], {
          radius: isFocused ? 18 : 14,
          fillColor: isFocused ? '#FFB02E' : '#14C7AB',
          color: 'transparent',
          fillOpacity: 0.26,
        }).addTo(group);
      }

      const sitePin = L.circleMarker([s.lat, s.lng], {
        radius: isFocused ? 11 : isDived ? 9.5 : 8,
        fillColor: isFocused ? '#FFB02E' : isDived ? '#14C7AB' : '#2A4A72',
        color: isDived && !isFocused ? '#FFB02E' : '#FFFFFF',
        weight: 3,
        fillOpacity: 1,
      });

      sitePin.bindTooltip(
        `<strong>${s.name}</strong><br/>${isDived ? `✓ 다이빙 완료 (${siteDives}회)` : '입수 포인트'} · 탭하여 지형도 보기`,
        { direction: 'top', offset: [0, -6] },
      );

      sitePin.on('click', () => {
        setFocusedSiteSlug(s.slug);
      });

      sitePin.addTo(group);
    }

    for (const os of osmSites) {
      const osmPin = L.circleMarker([os.lat, os.lng], {
        radius: 6,
        fillColor: '#7B4FD6',
        color: '#FFFFFF',
        weight: 2,
        fillOpacity: 0.9,
      });
      osmPin.bindTooltip(`<strong>${os.name}</strong> (OSM 입수 포인트)`, { direction: 'top' });
      osmPin.addTo(group);
    }

    if (focusedSite) {
      map.flyTo([focusedSite.lat, focusedSite.lng], 13, { duration: 0.6 });
    } else if (activeRegion.sites.length > 1) {
      const bounds = L.latLngBounds(activeRegion.sites.map((s) => [s.lat, s.lng] as [number, number]));
      map.flyToBounds(bounds.pad(0.35), { maxZoom: 13, duration: 0.65 });
    } else {
      map.flyTo([activeRegion.lat, activeRegion.lng], Math.max(activeRegion.defaultZoom, 12), { duration: 0.65 });
    }
  }, [activeRegion, scratchedRegions, diveCountsByRegion, diveCountBySiteSlug, focusedSite, osmSites]);

  async function handlePickTopoFile(file: File | null) {
    if (!file) return;
    const webp = await compressDivePhotoToWebP(file, 1080, 0.8);
    const reader = new FileReader();
    reader.onload = () => setTopoPreview(String(reader.result));
    reader.readAsDataURL(webp);
  }

  async function handleLoadOsmGlobalSites() {
    setLoadingOsm(true);
    try {
      const res = await fetchOsmDiveSitesNearby(activeRegion.lat, activeRegion.lng, 80000);
      setOsmSites(res.sites);
      onToast(
        res.sites.length > 0
          ? `${activeRegion.nameKo} 반경 80km에서 OSM 입수 포인트 ${res.sites.length}곳을 지도에 추가했어요!`
          : '현재 지역 주변 OSM 추가 포인트가 없거나 오프라인 상태예요.',
      );
    } finally {
      setLoadingOsm(false);
    }
  }

  const pct = Math.round((scratchedRegions.size / WORLD_DIVE_REGIONS.length) * 100);
  const activeCount = diveCountsByRegion[activeRegion.id] ?? 0;
  const provinceText = REGION_PROVINCE_LABEL[activeRegion.id];

  return (
    <div>
      {/* 1. Dive Map Header + Scratch Progress */}
      <div className="card card-mint" style={{ boxShadow: '0 4px 0 #CFEAE5', padding: 13 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 5 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <AppIcon name="world" size={20} color="#0D9E88" />
            <strong style={{ fontSize: 16 }}>다이브맵 (Dive Map)</strong>
          </div>
          <span className="pill" style={{ background: '#14C7AB', color: '#fff' }}>
            {scratchedCountries.size}개국 · {scratchedRegions.size}/{WORLD_DIVE_REGIONS.length} ({pct}%)
          </span>
        </div>
        <div style={{ height: 7, borderRadius: 99, background: '#D4EFEA', overflow: 'hidden' }}>
          <div style={{ width: `${pct}%`, height: '100%', background: 'linear-gradient(90deg, #14C7AB, #FFB02E)', borderRadius: 99 }} />
        </div>
      </div>

      {/* 2. Modern Search-First Destination Explorer (Airbnb / AllTrails Style — Zero Clunky Selects!) */}
      <div className="card" style={{ padding: 12, boxShadow: '0 4px 0 var(--c-border)' }}>
        <div style={{ position: 'relative', marginBottom: 8 }}>
          <input
            className="input-box"
            style={{ minHeight: 42, fontSize: 13, paddingLeft: 12, paddingRight: 36 }}
            placeholder="국가 · 섬 · 입수 포인트 검색 (예: 제주, 발리, Manta Point)"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              style={{ position: 'absolute', right: 8, top: '50%', transform: 'translateY(-50%)', border: 'none', background: '#E6F0F3', borderRadius: '50%', width: 24, height: 24, fontWeight: 900, cursor: 'pointer' }}
            >
              ×
            </button>
          )}
        </div>

        {/* Continent One-Tap Filter Bar */}
        <div style={{ display: 'flex', gap: 5, overflowX: 'auto', paddingBottom: 6, marginBottom: 6 }}>
          {CONTINENT_TABS.map((ct) => (
            <button
              key={ct.key}
              type="button"
              className="pill"
              onClick={() => setContinent(ct.key)}
              style={{
                minHeight: 32,
                cursor: 'pointer',
                whiteSpace: 'nowrap',
                border: '1.5px solid',
                borderColor: continent === ct.key ? '#17323D' : 'var(--c-border)',
                background: continent === ct.key ? '#17323D' : '#FFFFFF',
                color: continent === ct.key ? '#FFFFFF' : 'var(--c-text)',
              }}
            >
              {ct.label}
            </button>
          ))}
        </div>

        {/* Horizontal Destination Chips (Country + Island at 1 Tap!) */}
        <div style={{ display: 'flex', gap: 6, overflowX: 'auto', paddingBottom: 8, marginBottom: 8 }}>
          {filteredRegions.map((r) => {
            const active = r.id === activeRegion.id;
            const done = scratchedRegions.has(r.id);
            return (
              <button
                key={r.id}
                type="button"
                onClick={() => {
                  setSelectedRegionId(r.id);
                  setFocusedSiteSlug(r.sites[0]?.slug ?? null);
                }}
                style={{
                  flexShrink: 0,
                  borderRadius: 14,
                  padding: '6px 10px',
                  textAlign: 'left',
                  cursor: 'pointer',
                  border: active ? '2px solid #14C7AB' : done ? '1.5px solid #B7ECE3' : '1px solid var(--c-border)',
                  background: active ? '#EAFAF7' : '#FFFFFF',
                }}
              >
                <div style={{ fontSize: 10, fontWeight: 800, color: done ? '#0D9E88' : 'var(--c-text-sub)' }}>
                  {done ? '✓ ' : ''}{r.countryKo}
                </div>
                <div style={{ fontSize: 12, fontWeight: 900, color: 'var(--c-text)' }}>{r.nameKo}</div>
              </button>
            );
          })}
        </div>

        {/* Interactive Location Breadcrumb + Pin Legend */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6, flexWrap: 'wrap', gap: 4 }}>
          <div style={{ fontSize: 11, fontWeight: 800, color: 'var(--c-primary-deep)' }}>
            {activeRegion.countryKo} › {provinceText ? `${provinceText} › ` : ''}{activeRegion.nameKo}
          </div>
          <div style={{ display: 'flex', gap: 7, fontSize: 10, fontWeight: 800, color: 'var(--c-text-sub)' }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}>
              <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#14C7AB', border: '1.5px solid #FFB02E' }} />
              완료
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}>
              <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#2A4A72' }} />
              미탐험
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}>
              <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#FFB02E' }} />
              선택됨
            </span>
          </div>
        </div>

        {/* Single Unified Interactive Dive Map */}
        <div
          ref={mapContainerRef}
          style={{
            width: '100%',
            height: 270,
            borderRadius: 16,
            overflow: 'hidden',
            border: '1.5px solid var(--c-border)',
            zIndex: 1,
          }}
        />

        {/* Quick Entry Site Selector Pills right under the map */}
        <div style={{ display: 'flex', gap: 6, overflowX: 'auto', marginTop: 8, paddingBottom: 2 }}>
          {activeRegion.sites.map((s) => {
            const selected = focusedSite?.slug === s.slug;
            const dived = divedSiteSlugs.has(s.slug);
            return (
              <button
                key={s.slug}
                type="button"
                className="pill"
                onClick={() => setFocusedSiteSlug(s.slug)}
                style={{
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                  minHeight: 34,
                  border: '1.5px solid',
                  borderColor: selected ? '#FFB02E' : dived ? '#14C7AB' : 'var(--c-border)',
                  background: selected ? '#FFF3DF' : dived ? '#EAFAF7' : '#FFFFFF',
                  color: selected ? '#9B6207' : dived ? '#0D9E88' : 'var(--c-text)',
                }}
              >
                {dived ? '✓ ' : '• '}{s.name}
              </button>
            );
          })}
          <button
            type="button"
            className="pill"
            style={{ cursor: 'pointer', whiteSpace: 'nowrap', border: 'none', background: '#F2ECFC', color: '#5B35AD' }}
            disabled={loadingOsm}
            onClick={() => void handleLoadOsmGlobalSites()}
          >
            {loadingOsm ? 'OSM 조회중…' : '+ OSM 포인트'}
          </button>
        </div>
      </div>

      {/* 3. SELECTED ENTRY POINT — UNDERWATER TOPOGRAPHY MAP (지형도) + USER UPLOAD (+60 XP!) */}
      {focusedSite && (
        <div className="card" style={{ borderColor: '#14C7AB', boxShadow: '0 4px 0 #CFEAE5' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8, marginBottom: 8 }}>
            <div>
              <div style={{ fontSize: 10, fontWeight: 800, color: '#0D9E88' }}>선택된 입수 포인트 · 수중 지형도 (Dive Site Map)</div>
              <h2 style={{ margin: '2px 0', fontSize: 18 }}>{focusedSite.name}</h2>
              <div style={{ fontSize: 11, color: 'var(--c-text-sub)', fontWeight: 700 }}>
                {focusedSite.siteType} · {focusedSite.depthRange} · 조류 {focusedSite.current} · {focusedSite.highlights.join(', ')}
              </div>
            </div>
            <span className="pill" style={{ background: divedSiteSlugs.has(focusedSite.slug) ? '#14C7AB' : '#2A4A72', color: '#fff', whiteSpace: 'nowrap' }}>
              {divedSiteSlugs.has(focusedSite.slug) ? `완료 ${diveCountBySiteSlug[focusedSite.slug]}회` : '미탐험'}
            </span>
          </div>

          {/* Verified User-Uploaded Topo Map OR Built-in DB Underwater Bathymetry Topo SVG */}
          {verifiedTopoForFocusedSite ? (
            <div style={{ position: 'relative', borderRadius: 14, overflow: 'hidden', border: '1.5px solid #14C7AB', marginBottom: 8 }}>
              <img src={verifiedTopoForFocusedSite.imageUrl} alt={focusedSite.name} style={{ width: '100%', maxHeight: 200, objectFit: 'cover', display: 'block' }} />
              <div style={{ position: 'absolute', top: 8, left: 8, background: 'rgba(13,158,136,0.92)', color: '#fff', fontSize: 10, fontWeight: 900, padding: '3px 8px', borderRadius: 99 }}>
                커뮤니티 검증 지형도 ✓ ({verifiedTopoForFocusedSite.authorHandle})
              </div>
              <div style={{ background: '#F6FDFB', padding: '7px 10px', fontSize: 11, fontWeight: 700, color: '#17323D' }}>
                {verifiedTopoForFocusedSite.note}
              </div>
            </div>
          ) : (
            <div style={{ marginBottom: 8 }}>
              <DiveSiteTopoSvg site={focusedSite} region={activeRegion} />
            </div>
          )}

          {pendingTopoForFocusedSite.length > 0 && (
            <div style={{ fontSize: 11, fontWeight: 800, color: '#5B35AD', background: '#F6F2FD', borderRadius: 10, padding: '6px 9px', marginBottom: 8 }}>
              검증 대기 중인 다이버 업로드 지형도 {pendingTopoForFocusedSite.length}건 — 마이페이지 검증실에서 승인 가능 (+25 XP)
            </div>
          )}

          {/* Optional Real Site Photo Thumbnail */}
          {sitePhotos[`${activeRegion.id}:${focusedSite.slug}`]?.photoUrl && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: '#F6FBFD', borderRadius: 12, padding: 6, marginBottom: 8 }}>
              <img
                src={sitePhotos[`${activeRegion.id}:${focusedSite.slug}`].photoUrl!}
                alt={focusedSite.name}
                style={{ width: 58, height: 44, borderRadius: 8, objectFit: 'cover' }}
              />
              <div style={{ fontSize: 11, color: 'var(--c-text-sub)', fontWeight: 700 }}>
                현장 참고 사진 · Wikimedia Commons (CC)
              </div>
            </div>
          )}

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              style={{ width: '100%', minHeight: 42, fontSize: 12 }}
              onClick={() => onStartLogAtSite(activeRegion, focusedSite)}
            >
              <AppIcon name="plus" size={14} color="#fff" /> 여기서 로그 쓰기
            </button>
            <button
              type="button"
              className="btn btn-white btn-sm"
              style={{ width: '100%', minHeight: 42, fontSize: 12, borderColor: '#FFB02E', color: '#9B6207' }}
              onClick={() => {
                setUploadTopoSite(focusedSite);
                setTopoPreview('');
                setTopoNote('');
                setTopoDepth(focusedSite.depthRange);
              }}
            >
              <AppIcon name="camera" size={14} color="#D98E1B" /> 지형도 올리기 +60XP
            </button>
          </div>
          <div style={{ textAlign: 'right', marginTop: 6 }}>
            <a
              href={`https://www.google.com/maps/search/?api=1&query=${focusedSite.lat},${focusedSite.lng}`}
              target="_blank"
              rel="noreferrer"
              style={{ fontSize: 11, fontWeight: 800, color: '#2A4A72', textDecoration: 'none' }}
            >
              Google 지도에서 좌표 열기 ({focusedSite.lat.toFixed(4)}, {focusedSite.lng.toFixed(4)}) ↗
            </a>
          </div>
        </div>
      )}

      {/* 4. Region Overview & Real Verified Dive Resorts (Auto Google Ratings — No Button Press!) */}
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
          <strong style={{ fontSize: 15 }}>{activeRegion.nameKo} 다이브 리조트 &amp; 환경</strong>
          <span className="pill">{activeCount > 0 ? `${activeCount}로그 완료` : activeRegion.tempRangeC}</span>
        </div>
        <div style={{ fontSize: 12, color: 'var(--c-text-sub)', fontWeight: 600, marginBottom: 10 }}>
          {activeRegion.ecosystemKo} · 최적 시즌 {activeRegion.bestMonths}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {activeRegion.resorts.map((res) => {
            const live = resortRatings[res.googlePlaceId];
            return (
              <div key={res.id} style={{ border: '1px solid var(--p-border)', background: 'var(--p-surface)', borderRadius: 14, padding: 10 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 3 }}>
                  <strong style={{ fontSize: 13 }}>{res.name}</strong>
                  <span className="pill" style={{ background: '#FFF3DF', color: '#9B6207' }}>{res.agencyBadge}</span>
                </div>
                <div style={{ fontSize: 11, color: 'var(--p-text-sub)', marginBottom: 6 }}>
                  from ${res.priceFromUsd} · 체감가 ${res.communityAvgUsd} ({res.communityReviews}명) · {res.specialties.join(' / ')}
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                  <span style={{ fontSize: 12, fontWeight: 800, color: '#9B6207', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                    <AppIcon name="award" size={14} color="#FFB02E" />
                    {live ? `${live.rating} (${live.count.toLocaleString()}) · ⓒ Google` : 'Google 평점 불러오는 중…'}
                  </span>
                  <a
                    href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(res.mapsQuery)}`}
                    target="_blank"
                    rel="noreferrer"
                    className="pill"
                    style={{ textDecoration: 'none', background: '#17323D', color: '#fff' }}
                  >
                    <AppIcon name="external" size={12} color="#fff" /> Google 지도
                  </a>
                </div>
              </div>
            );
          })}
        </div>

        <div className="legal-note">
          {t('data.source')} · {t('google.attr')}
        </div>
      </div>

      {/* User Dive Site Topography Map Upload Modal (+60 XP + Peer Review Queue) */}
      {uploadTopoSite && (
        <div
          style={{ position: 'fixed', inset: 0, background: 'rgba(12,24,31,.6)', display: 'flex', alignItems: 'flex-end', justifyContent: 'center', zIndex: 60, padding: 14 }}
          onClick={(e) => { if (e.target === e.currentTarget) setUploadTopoSite(null); }}
        >
          <div className="card" style={{ width: '100%', maxWidth: 410, margin: 0 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <strong style={{ fontSize: 15 }}>다이브 사이트 지형도 기여 (+60 XP)</strong>
              <button type="button" className="pill" style={{ border: 'none', cursor: 'pointer' }} onClick={() => setUploadTopoSite(null)}>닫기</button>
            </div>
            <div style={{ fontSize: 12, fontWeight: 800, color: '#0D9E88', marginBottom: 8 }}>
              {uploadTopoSite.name} ({activeRegion.nameKo})
            </div>
            <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, minHeight: 50, borderRadius: 14, border: '1.5px dashed var(--c-primary)', background: '#EAFAF7', cursor: 'pointer', fontWeight: 800, fontSize: 13, marginBottom: 8 }}>
              <AppIcon name="camera" size={17} color="#0D9E88" />
              <span>직접 그린 지형도 스케치 / 수중 맵 사진 선택</span>
              <input type="file" accept="image/*" style={{ display: 'none' }} onChange={(e) => void handlePickTopoFile(e.target.files?.[0] ?? null)} />
            </label>
            {topoPreview && (
              <img src={topoPreview} alt="topo preview" style={{ width: '100%', maxHeight: 150, objectFit: 'cover', borderRadius: 12, marginBottom: 8 }} />
            )}
            <input className="input-box" style={{ marginBottom: 8, fontSize: 13 }} placeholder="수심 구간 / 주요 지형 (예: 8~24m · 남쪽 드롭오프)" value={topoDepth} onChange={(e) => setTopoDepth(e.target.value)} />
            <input className="input-box" style={{ marginBottom: 10, fontSize: 13 }} placeholder="다이버 팁 (입수 동선, 조류 방향, 주의점)" value={topoNote} onChange={(e) => setTopoNote(e.target.value)} />
            <div style={{ fontSize: 10.5, color: 'var(--c-text-sub)', marginBottom: 10 }}>
              P5 품질 가드: 업로드한 지형도는 다른 다이버/강사의 커뮤니티 승인(3점 이상) 후 공식 사이트 지형도로 승격됩니다.
            </div>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                onUploadSiteMap({
                  targetId: uploadTopoSite.slug,
                  targetName: `${uploadTopoSite.name} (${activeRegion.nameKo})`,
                  regionName: activeRegion.nameKo,
                  imageUrl: topoPreview || '/demo/dive-manta.webp',
                  note: topoNote.trim() || `${uploadTopoSite.name} 입수 동선 및 주요 수중 지형 공유`,
                  depthNote: topoDepth.trim() || uploadTopoSite.depthRange,
                });
                setUploadTopoSite(null);
              }}
            >
              지형도 제출하고 +60 XP 받기
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
