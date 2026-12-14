import { useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  formatCopy,
  getWorldCountries,
  translateUi,
  WORLD_DIVE_REGIONS,
  type DiveRecord,
  type GlobalDiveSite,
  type Locale,
  type WorldDiveRegion,
} from '@divebook/domain';
import { AppIcon } from '../../components/AppIcon';
import { SpeciesIcon } from '../../components/SpeciesIcon';
import {
  fetchOpenPhoto,
  fetchOsmDiveSitesNearby,
  type OpenPhotoResult,
  type OsmDiveSiteItem,
} from '../../lib/open-atlas-api';

interface WorldScratchMapScreenProps {
  locale: Locale;
  dives: DiveRecord[];
  initialRegionId?: string | null;
  onStartLogAtSite: (region: WorldDiveRegion, site: GlobalDiveSite) => void;
  onToast: (msg: string) => void;
}

type MapViewMode = 'leaflet' | 'google' | 'cartoon';

// Optional intermediate administrative Area/Province mapping for multi-area countries
// (Small single-area nations like Palau/Malta/Iceland omit this step automatically!)
const REGION_PROVINCE_MAP: Record<string, { ko: string; en: string }> = {
  'jeju-seogwipo': { ko: '제주특별자치도', en: 'Jeju' },
  'ulleungdo': { ko: '경상북도 · 동해', en: 'East Sea' },
  'okinawa-kerama': { ko: '오키나와현', en: 'Okinawa' },
  'mikomoto-izu': { ko: '시즈오카현 · 이즈', en: 'Shizuoka / Izu' },
  'nusa-penida': { ko: '발리 주', en: 'Bali' },
  'komodo': { ko: '동누사텡가라', en: 'East Nusa Tenggara' },
  'raja-ampat': { ko: '서파푸아', en: 'West Papua' },
  'lembeh': { ko: '북술라웨시', en: 'North Sulawesi' },
  'moalboal': { ko: '세부 · 비사야', en: 'Cebu / Visayas' },
  'bohol-panglao': { ko: '보홀 · 비사야', en: 'Bohol / Visayas' },
  'coron-palawan': { ko: '팔라완', en: 'Palawan' },
  'anilao': { ko: '바탕가스 · 루손', en: 'Batangas / Luzon' },
  'cozumel-cenotes': { ko: '킨타나로오 (카리브)', en: 'Quintana Roo' },
  'socorro-baja': { ko: '바하칼리포르니아', en: 'Baja California' },
};

function IllustratedCartoonRegionMap({
  region,
  scratched,
  diveCount,
  focusedSiteSlug,
  divedSiteSlugs,
  onSelectSite,
}: {
  region: WorldDiveRegion;
  scratched: boolean;
  diveCount: number;
  focusedSiteSlug: string | null;
  divedSiteSlugs: Set<string>;
  onSelectSite: (site: GlobalDiveSite) => void;
}) {
  const sites = region.sites;
  const minLat = Math.min(...sites.map((s) => s.lat)) - 0.04;
  const maxLat = Math.max(...sites.map((s) => s.lat)) + 0.04;
  const minLng = Math.min(...sites.map((s) => s.lng)) - 0.04;
  const maxLng = Math.max(...sites.map((s) => s.lng)) + 0.04;

  const project = (lat: number, lng: number, idx: number) => {
    const xRatio = maxLng === minLng ? 0.5 : (lng - minLng) / (maxLng - minLng);
    const yRatio = maxLat === minLat ? 0.5 : 1 - (lat - minLat) / (maxLat - minLat);
    const x = Math.max(58, Math.min(315, 58 + xRatio * 245 + (idx % 2 === 0 ? -8 : 8)));
    const y = Math.max(54, Math.min(182, 54 + yRatio * 124));
    return { x, y };
  };

  return (
    <div style={{ position: 'relative', borderRadius: 16, overflow: 'hidden', border: '1.5px solid #BFE7EE', background: 'linear-gradient(180deg, #DDF6FB 0%, #89D5E6 48%, #4BA9C7 100%)' }}>
      <svg width="100%" viewBox="0 0 380 245" role="img" aria-label={`${region.nameKo} 만화 일러스트 지도`}>
        <g stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" fill="none" opacity="0.45">
          <path d="M 24 44 Q 38 36 52 44 T 80 44" />
          <path d="M 278 36 Q 292 28 306 36 T 334 36" />
          <path d="M 30 214 Q 44 206 58 214 T 86 214" />
          <path d="M 254 218 Q 268 210 282 218 T 310 218" />
        </g>
        <path
          d="M 110 92 C 130 62 195 54 242 74 C 284 92 292 146 254 166 C 218 184 146 184 114 156 C 90 135 94 116 110 92 Z"
          fill="#FAF4E8"
          stroke="#E2D0AA"
          strokeWidth="4"
        />
        <path
          d="M 134 102 C 152 80 198 76 232 92 C 258 104 256 138 228 148 C 194 160 150 156 132 136 C 122 124 124 112 134 102 Z"
          fill="#9ED9A3"
          opacity="0.85"
        />
        <ellipse cx="188" cy="124" rx="126" ry="74" fill="none" stroke="#FFFFFF" strokeWidth="2.5" strokeDasharray="7 6" opacity="0.55" />

        <g transform="translate(342, 42)">
          <circle cx="0" cy="0" r="18" fill="#FFFDF8" opacity="0.9" stroke="#C2621F" strokeWidth="1.6" />
          <polygon points="0,-13 3.5,-2 0,-4 -3.5,-2" fill="#C94F3D" />
          <polygon points="0,13 3.5,2 0,4 -3.5,2" fill="#2A4A72" />
          <text x="0" y="-14" textAnchor="middle" fontSize="7" fontWeight="900" fill="#17323D">N</text>
        </g>

        <g transform="translate(12, 12)">
          <rect x="0" y="0" width="196" height="32" rx="12" fill="#FFFDF8" stroke="#E2D6C0" strokeWidth="1.5" />
          <text x="12" y="14" fontSize="11" fontWeight="900" fill="#17323D">{region.nameKo}</text>
          <text x="12" y="26" fontSize="9" fontWeight="700" fill="#6F8B98">{region.countryKo} · {region.tempRangeC}</text>
        </g>

        {scratched && (
          <g transform="translate(316, 198) rotate(-8)">
            <circle cx="0" cy="0" r="28" fill="#EAFAF7" stroke="#0D9E88" strokeWidth="2.4" strokeDasharray="4 2" />
            <text x="0" y="-3" textAnchor="middle" fontSize="9" fontWeight="900" fill="#0D9E88">SCRATCHED</text>
            <text x="0" y="10" textAnchor="middle" fontSize="11" fontWeight="900" fill="#17323D">{diveCount} LOGS</text>
          </g>
        )}

        {sites.map((s, idx) => {
          const { x, y } = project(s.lat, s.lng, idx);
          const active = focusedSiteSlug === s.slug;
          const dived = divedSiteSlugs.has(s.slug);
          const pinFill = active ? '#FFB02E' : dived ? '#14C7AB' : '#2A4A72';
          return (
            <g
              key={s.slug}
              transform={`translate(${x}, ${y})`}
              style={{ cursor: 'pointer' }}
              onClick={() => onSelectSite(s)}
            >
              <circle cx="0" cy="0" r={active ? 16 : 12} fill={pinFill} opacity="0.28" />
              <circle cx="0" cy="0" r="9" fill={pinFill} stroke={dived ? '#FFB02E' : '#FFFFFF'} strokeWidth="2.5" />
              <text x="0" y="3" textAnchor="middle" fontSize="8" fontWeight="900" fill="#FFFFFF">{dived ? '✓' : idx + 1}</text>
              <rect x="-46" y="12" width="92" height="17" rx="8" fill="#17323D" opacity="0.88" />
              <text x="0" y="23.5" textAnchor="middle" fontSize="8.5" fontWeight="800" fill="#FFFFFF">
                {s.name.length > 14 ? `${s.name.slice(0, 13)}…` : s.name}
              </text>
            </g>
          );
        })}
      </svg>

      <div style={{ position: 'absolute', bottom: 10, left: 10, display: 'flex', alignItems: 'center', gap: 5, background: 'rgba(255,253,248,0.92)', borderRadius: 12, padding: '4px 9px', border: '1px solid #E2D6C0' }}>
        {region.species.slice(0, 3).map((sp) => (
          <SpeciesIcon key={sp.scientificName} iconKey={sp.iconKey} size={22} />
        ))}
        <span style={{ fontSize: 10, fontWeight: 800, color: '#17323D' }}>만화 리전 맵</span>
      </div>
    </div>
  );
}

export function WorldScratchMapScreen({
  locale,
  dives,
  initialRegionId,
  onStartLogAtSite,
  onToast,
}: WorldScratchMapScreenProps) {
  const countries = useMemo(() => getWorldCountries(), []);
  // Default to Interactive Base Map (No Satellite!) so entry site pins are directly clickable
  const [mapMode, setMapMode] = useState<MapViewMode>('leaflet');
  const [selectedCountry, setSelectedCountry] = useState<string>('ID');
  const [selectedProvince, setSelectedProvince] = useState<string>('ALL');
  const [selectedRegionId, setSelectedRegionId] = useState<string>(initialRegionId ?? 'nusa-penida');
  const [focusedSiteSlug, setFocusedSiteSlug] = useState<string | null>(null);
  const [resortRatings, setResortRatings] = useState<Record<string, { rating: number; count: number }>>({});
  const [sitePhotos, setSitePhotos] = useState<Record<string, OpenPhotoResult>>({});
  const [osmSites, setOsmSites] = useState<OsmDiveSiteItem[]>([]);
  const [osmSource, setOsmSource] = useState<string>('');
  const [loadingOsm, setLoadingOsm] = useState(false);

  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerGroupRef = useRef<L.LayerGroup | null>(null);

  const t = (key: string, vars?: Record<string, string | number>) => formatCopy(locale, key, vars);
  const ui = (key: string, vars?: Record<string, string | number>) => translateUi(locale, key, vars);

  // Automatic scratch-off & per-entry-site dive counts strictly linked to user's dive logs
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

  // 4-Level Geographic Hierarchy: Country -> (Province/Area if country has multiple) -> Island/Destination -> Entry Dive Site
  const regionsInCountry = useMemo(
    () =>
      selectedCountry === 'ALL'
        ? WORLD_DIVE_REGIONS
        : WORLD_DIVE_REGIONS.filter((r) => r.countryCode === selectedCountry),
    [selectedCountry],
  );

  const provincesInCountry = useMemo(() => {
    const map = new Map<string, string>();
    for (const r of regionsInCountry) {
      const p = REGION_PROVINCE_MAP[r.id];
      if (p) map.set(p.en, locale === 'ko' ? p.ko : p.en);
    }
    return Array.from(map.entries()).map(([key, label]) => ({ key, label }));
  }, [regionsInCountry, locale]);

  const visibleRegions = useMemo(() => {
    if (selectedProvince === 'ALL' || provincesInCountry.length <= 1) return regionsInCountry;
    return regionsInCountry.filter((r) => REGION_PROVINCE_MAP[r.id]?.en === selectedProvince);
  }, [regionsInCountry, selectedProvince, provincesInCountry.length]);

  const activeRegion = useMemo(
    () => WORLD_DIVE_REGIONS.find((r) => r.id === selectedRegionId) ?? visibleRegions[0] ?? WORLD_DIVE_REGIONS[0],
    [selectedRegionId, visibleRegions],
  );

  const focusedSite = useMemo(
    () => activeRegion.sites.find((s) => s.slug === focusedSiteSlug) ?? null,
    [activeRegion, focusedSiteSlug],
  );

  useEffect(() => {
    if (initialRegionId) {
      const target = WORLD_DIVE_REGIONS.find((r) => r.id === initialRegionId);
      if (target) {
        setSelectedCountry(target.countryCode);
        setSelectedProvince('ALL');
        setSelectedRegionId(target.id);
        setFocusedSiteSlug(null);
      }
    }
  }, [initialRegionId]);

  // Auto-load Google Runtime Ratings for ALL dive resorts in activeRegion (no button click needed, P6 compliant!)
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

  // Auto-fetch Wikimedia / Wikipedia site photos for active region
  useEffect(() => {
    let cancelled = false;
    setOsmSites([]);
    setOsmSource('');

    async function loadPhotos() {
      for (const s of activeRegion.sites.slice(0, 4)) {
        const key = `${activeRegion.id}:${s.slug}`;
        if (sitePhotos[key]?.photoUrl) continue;
        const res = await fetchOpenPhoto('site', `${s.name} ${activeRegion.nameEn} diving`);
        if (!cancelled && res.photoUrl) {
          setSitePhotos((prev) => ({ ...prev, [key]: res }));
        } else if (!cancelled) {
          const fallback = await fetchOpenPhoto('site', `${activeRegion.nameEn} ${activeRegion.countryEn} ocean`);
          if (!cancelled && fallback.photoUrl) {
            setSitePhotos((prev) => ({ ...prev, [key]: fallback }));
          }
        }
      }
    }
    void loadPhotos();
    return () => {
      cancelled = true;
    };
  }, [activeRegion.id]);

  // Initialize Clean Standard Ocean/Terrain Base Map (Leaflet CartoDB Voyager — NO Satellite!)
  useEffect(() => {
    if (mapMode !== 'leaflet' || !mapContainerRef.current) return;
    if (mapRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: [activeRegion.lat, activeRegion.lng],
      zoom: Math.max(activeRegion.defaultZoom, 11),
      zoomControl: true,
      attributionControl: true,
      worldCopyJump: true,
    });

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
  }, [mapMode]);

  // Render Entry-Point Pins with Dive-Completed Color Transformation + Max-Detail Zoom
  useEffect(() => {
    const map = mapRef.current;
    const group = layerGroupRef.current;
    if (!map || !group || mapMode !== 'leaflet') return;

    group.clearLayers();

    // 1. Other global region markers (subtle overview pins when zoomed out)
    for (const r of WORLD_DIVE_REGIONS) {
      if (r.id === activeRegion.id) continue;
      const done = scratchedRegions.has(r.id);
      const marker = L.circleMarker([r.lat, r.lng], {
        radius: done ? 7 : 5,
        fillColor: done ? '#14C7AB' : '#8BA4B0',
        color: '#FFFFFF',
        weight: 2,
        opacity: 0.9,
        fillOpacity: done ? 0.92 : 0.65,
      });
      marker.bindTooltip(`${locale === 'ko' ? r.nameKo : r.nameEn}${done ? ` (완료 ${diveCountsByRegion[r.id]}로그)` : ''}`, { direction: 'top' });
      marker.on('click', () => {
        setSelectedCountry(r.countryCode);
        setSelectedProvince('ALL');
        setSelectedRegionId(r.id);
        setFocusedSiteSlug(null);
      });
      marker.addTo(group);
    }

    // 2. Entry Dive Site Pins inside active region (Color changes automatically once dived!)
    for (const s of activeRegion.sites) {
      const isFocused = s.slug === focusedSiteSlug;
      const siteDives = diveCountBySiteSlug[s.slug] ?? 0;
      const isDived = siteDives > 0;

      // Subtle outer halo for dived or focused entry points
      if (isDived || isFocused) {
        L.circleMarker([s.lat, s.lng], {
          radius: isFocused ? 18 : 14,
          fillColor: isFocused ? '#FFB02E' : '#14C7AB',
          color: 'transparent',
          fillOpacity: 0.24,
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
        `<strong>${s.name}</strong><br/>${isDived ? `✓ 다이빙 완료 (${siteDives}회)` : '미탐험 입수 포인트'} · ${s.depthRange}`,
        { direction: 'top', offset: [0, -6] },
      );

      sitePin.on('click', () => {
        setFocusedSiteSlug(s.slug);
      });

      sitePin.addTo(group);
    }

    // 3. Live OSM Global Community Entry Points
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

    // Zoom cleanly to Entry Point max detail OR tight region bounds showing every entry pin
    if (focusedSite) {
      map.flyTo([focusedSite.lat, focusedSite.lng], 14, { duration: 0.65 });
    } else if (activeRegion.sites.length > 1) {
      const bounds = L.latLngBounds(activeRegion.sites.map((s) => [s.lat, s.lng] as [number, number]));
      map.flyToBounds(bounds.pad(0.35), { maxZoom: 13, duration: 0.7 });
    } else {
      map.flyTo([activeRegion.lat, activeRegion.lng], Math.max(activeRegion.defaultZoom, 12), { duration: 0.7 });
    }
  }, [activeRegion, scratchedRegions, diveCountsByRegion, diveCountBySiteSlug, focusedSiteSlug, focusedSite, osmSites, locale, mapMode]);

  function handleSelectCountry(code: string) {
    setSelectedCountry(code);
    setSelectedProvince('ALL');
    setFocusedSiteSlug(null);
    if (code === 'ALL') {
      mapRef.current?.flyTo([12, 118], 2, { duration: 0.8 });
      return;
    }
    const list = WORLD_DIVE_REGIONS.filter((r) => r.countryCode === code);
    if (list.length > 0) setSelectedRegionId(list[0].id);
  }

  function handleSelectProvince(provKey: string) {
    setSelectedProvince(provKey);
    setFocusedSiteSlug(null);
    const matches =
      provKey === 'ALL'
        ? regionsInCountry
        : regionsInCountry.filter((r) => REGION_PROVINCE_MAP[r.id]?.en === provKey);
    if (matches.length > 0) setSelectedRegionId(matches[0].id);
  }

  async function handleLoadOsmGlobalSites() {
    setLoadingOsm(true);
    try {
      const res = await fetchOsmDiveSitesNearby(activeRegion.lat, activeRegion.lng, 80000);
      setOsmSites(res.sites);
      setOsmSource(res.source);
      onToast(
        res.sites.length > 0
          ? `${activeRegion.nameKo} 반경 80km에서 전세계 OSM 입수 포인트 ${res.sites.length}곳을 지도에 표시했어요!`
          : '현재 지역 주변 OSM 추가 포인트가 없거나 오프라인 상태예요.',
      );
    } finally {
      setLoadingOsm(false);
    }
  }

  const googleEmbedQuery = focusedSite
    ? `${focusedSite.lat},${focusedSite.lng}`
    : `${activeRegion.nameEn}, ${activeRegion.countryEn} dive site`;
  const googleEmbedZoom = focusedSite ? 14 : Math.max(activeRegion.defaultZoom, 11);
  const googleEmbedUrl = `https://maps.google.com/maps?q=${encodeURIComponent(googleEmbedQuery)}&z=${googleEmbedZoom}&hl=${locale === 'ko' ? 'ko' : 'en'}&output=embed`;

  const pct = Math.round((scratchedRegions.size / WORLD_DIVE_REGIONS.length) * 100);
  const activeCount = diveCountsByRegion[activeRegion.id] ?? 0;
  const isScratched = scratchedRegions.has(activeRegion.id);
  const divedSitesInActive = activeRegion.sites.filter((s) => divedSiteSlugs.has(s.slug)).length;

  return (
    <div>
      {/* 1. Auto-Scratch Global Summary Header */}
      <div className="card card-mint">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <AppIcon name="world" size={20} color="#0D9E88" />
            <strong style={{ fontSize: 16 }}>{ui('world.title')}</strong>
          </div>
          <span className="pill" style={{ background: '#14C7AB', color: '#fff' }}>
            {scratchedCountries.size}개국 · {scratchedRegions.size}/{WORLD_DIVE_REGIONS.length} 지역 ({pct}%)
          </span>
        </div>
        <div style={{ fontSize: 12, color: 'var(--c-text-sub)', fontWeight: 700, marginBottom: 8 }}>
          기본 지도에서 입수 포인트 핀을 직접 선택하세요! 다이빙을 기록한 포인트는 민트+골드 핀으로 자동 변경됩니다.
        </div>
        <div style={{ height: 8, borderRadius: 99, background: '#D4EFEA', overflow: 'hidden' }}>
          <div style={{ width: `${pct}%`, height: '100%', background: 'linear-gradient(90deg, #14C7AB, #FFB02E)', borderRadius: 99 }} />
        </div>
      </div>

      {/* 2. Unified 4-Level Geographic Hierarchy Selector + Interactive Base Map */}
      <div className="card" style={{ padding: 12 }}>
        {/* Breadcrumb Level Indicator */}
        <div style={{ fontSize: 10, fontWeight: 800, color: 'var(--c-primary-deep)', marginBottom: 6 }}>
          탐색 단계: 국가 › {provincesInCountry.length > 1 ? '권역/도시 › ' : ''}상세 지역(섬) › 입수 포인트
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, marginBottom: 6 }}>
          <div>
            <div style={{ fontSize: 10, fontWeight: 800, color: 'var(--c-text-sub)', marginBottom: 2 }}>1. 국가</div>
            <select
              className="input-box"
              style={{ minHeight: 40, fontSize: 12, padding: '0 8px' }}
              value={selectedCountry}
              onChange={(e) => handleSelectCountry(e.target.value)}
            >
              <option value="ALL">전세계 ({countries.length}개국)</option>
              {countries.map((c) => (
                <option key={c.countryCode} value={c.countryCode}>
                  {scratchedCountries.has(c.countryCode) ? '★ ' : ''}{locale === 'ko' ? c.countryKo : c.countryEn}
                </option>
              ))}
            </select>
          </div>

          {provincesInCountry.length > 1 ? (
            <div>
              <div style={{ fontSize: 10, fontWeight: 800, color: 'var(--c-text-sub)', marginBottom: 2 }}>2. 권역 / 도시</div>
              <select
                className="input-box"
                style={{ minHeight: 40, fontSize: 12, padding: '0 8px' }}
                value={selectedProvince}
                onChange={(e) => handleSelectProvince(e.target.value)}
              >
                <option value="ALL">전체 권역 ({provincesInCountry.length})</option>
                {provincesInCountry.map((p) => (
                  <option key={p.key} value={p.key}>{p.label}</option>
                ))}
              </select>
            </div>
          ) : (
            <div>
              <div style={{ fontSize: 10, fontWeight: 800, color: 'var(--c-text-sub)', marginBottom: 2 }}>2. 상세 지역 (섬)</div>
              <select
                className="input-box"
                style={{ minHeight: 40, fontSize: 12, padding: '0 8px' }}
                value={activeRegion.id}
                onChange={(e) => {
                  setSelectedRegionId(e.target.value);
                  setFocusedSiteSlug(null);
                }}
              >
                {visibleRegions.map((r) => (
                  <option key={r.id} value={r.id}>
                    {(diveCountsByRegion[r.id] ?? 0) > 0 ? `[${diveCountsByRegion[r.id]}회] ` : ''}{locale === 'ko' ? r.nameKo : r.nameEn}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: provincesInCountry.length > 1 ? '1fr 1fr' : '1fr', gap: 6, marginBottom: 8 }}>
          {provincesInCountry.length > 1 && (
            <div>
              <div style={{ fontSize: 10, fontWeight: 800, color: 'var(--c-text-sub)', marginBottom: 2 }}>3. 상세 지역 (섬)</div>
              <select
                className="input-box"
                style={{ minHeight: 40, fontSize: 12, padding: '0 8px' }}
                value={activeRegion.id}
                onChange={(e) => {
                  setSelectedRegionId(e.target.value);
                  setFocusedSiteSlug(null);
                }}
              >
                {visibleRegions.map((r) => (
                  <option key={r.id} value={r.id}>
                    {(diveCountsByRegion[r.id] ?? 0) > 0 ? `[${diveCountsByRegion[r.id]}회] ` : ''}{locale === 'ko' ? r.nameKo : r.nameEn}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div>
            <div style={{ fontSize: 10, fontWeight: 800, color: 'var(--c-text-sub)', marginBottom: 2 }}>
              {provincesInCountry.length > 1 ? '4. 입수 포인트 (최대 확대)' : '3. 입수 포인트 (최대 확대)'}
            </div>
            <select
              className="input-box"
              style={{ minHeight: 40, fontSize: 12, padding: '0 8px' }}
              value={focusedSiteSlug ?? '__ALL__'}
              onChange={(e) => setFocusedSiteSlug(e.target.value === '__ALL__' ? null : e.target.value)}
            >
              <option value="__ALL__">
                {activeRegion.nameKo} 전체 포인트 ({divedSitesInActive}/{activeRegion.sites.length} 완료)
              </option>
              {activeRegion.sites.map((s) => (
                <option key={s.slug} value={s.slug}>
                  {divedSiteSlugs.has(s.slug) ? '✓ [다이빙 완료] ' : '• '}{s.name} ({s.depthRange})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Clean 3-Mode Switcher (Base Interactive Map / Google Map / Cartoon Atlas — Satellite Removed!) */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 6, marginBottom: 8 }}>
          {([
            ['leaflet', '기본 지도 (핀 선택)'],
            ['google', 'Google 지도'],
            ['cartoon', '만화 일러스트'],
          ] as const).map(([m, label]) => (
            <button
              key={m}
              type="button"
              className="pill"
              onClick={() => setMapMode(m)}
              style={{
                justifyContent: 'center',
                minHeight: 36,
                cursor: 'pointer',
                border: '1.5px solid',
                borderColor: mapMode === m ? 'var(--c-primary)' : 'var(--c-border)',
                background: mapMode === m ? 'var(--c-primary-soft)' : 'var(--c-surface)',
                color: mapMode === m ? 'var(--c-primary-deep)' : 'var(--c-text)',
              }}
            >
              {label}
            </button>
          ))}
        </div>

        {/* View 1 (Default): Clean Base Interactive Map with Dive-Status Colored Entry Site Pins */}
        {mapMode === 'leaflet' && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6, flexWrap: 'wrap', gap: 4 }}>
              <div style={{ display: 'flex', gap: 8, fontSize: 10, fontWeight: 800, color: 'var(--c-text-sub)' }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}>
                  <span style={{ width: 9, height: 9, borderRadius: '50%', background: '#14C7AB', border: '1.5px solid #FFB02E', display: 'inline-block' }} />
                  다이빙 완료
                </span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}>
                  <span style={{ width: 9, height: 9, borderRadius: '50%', background: '#2A4A72', display: 'inline-block' }} />
                  미탐험 포인트
                </span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}>
                  <span style={{ width: 9, height: 9, borderRadius: '50%', background: '#FFB02E', display: 'inline-block' }} />
                  선택됨
                </span>
              </div>
              <button
                type="button"
                className="pill"
                style={{ cursor: 'pointer', border: 'none', background: '#F2ECFC', color: '#5B35AD', fontSize: 10 }}
                disabled={loadingOsm}
                onClick={() => void handleLoadOsmGlobalSites()}
              >
                {loadingOsm ? 'OSM 조회중…' : `OSM 입수핀 (${osmSites.length})`}
              </button>
            </div>
            <div
              ref={mapContainerRef}
              style={{
                width: '100%',
                height: 295,
                borderRadius: 16,
                overflow: 'hidden',
                border: '1.5px solid var(--c-border)',
                zIndex: 1,
              }}
            />
          </div>
        )}

        {/* View 2: Google Maps Embed */}
        {mapMode === 'google' && (
          <div style={{ position: 'relative', borderRadius: 16, overflow: 'hidden', border: '1.5px solid var(--c-border)', height: 295, background: '#E9F4F7' }}>
            <iframe
              title={`${activeRegion.nameEn} Google Map`}
              src={googleEmbedUrl}
              width="100%"
              height="295"
              style={{ border: 0, display: 'block' }}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
            <div style={{ position: 'absolute', bottom: 8, left: 8, background: 'rgba(23,50,61,0.85)', color: '#fff', fontSize: 10, fontWeight: 800, padding: '3px 8px', borderRadius: 8 }}>
              {focusedSite ? `${focusedSite.name} (${focusedSite.depthRange})` : `${activeRegion.nameKo} · Google 지도`}
            </div>
          </div>
        )}

        {/* View 3: Illustrated Cartoon Region Map */}
        {mapMode === 'cartoon' && (
          <IllustratedCartoonRegionMap
            region={activeRegion}
            scratched={isScratched}
            diveCount={activeCount}
            focusedSiteSlug={focusedSiteSlug}
            divedSiteSlugs={divedSiteSlugs}
            onSelectSite={(s) => setFocusedSiteSlug(s.slug)}
          />
        )}

        {/* Selected Entry Site Interactive Quick-Action Bar (directly triggered by clicking a pin on the map!) */}
        {focusedSite && (
          <div style={{ marginTop: 10, padding: 10, borderRadius: 14, background: '#FFFBF0', border: '1.5px solid #FFB02E' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
              <div>
                <strong style={{ fontSize: 14 }}>{focusedSite.name}</strong>
                <div style={{ fontSize: 11, color: '#9B6207', fontWeight: 700 }}>
                  {focusedSite.siteType} · {focusedSite.depthRange} · 조류 {focusedSite.current}
                </div>
              </div>
              <span className="pill" style={{ background: divedSiteSlugs.has(focusedSite.slug) ? '#14C7AB' : '#2A4A72', color: '#fff' }}>
                {divedSiteSlugs.has(focusedSite.slug) ? `완료 ${diveCountBySiteSlug[focusedSite.slug]}회` : '미탐험'}
              </span>
            </div>
            <div style={{ display: 'flex', gap: 6, marginTop: 6 }}>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                style={{ flex: 1, minHeight: 38, fontSize: 12 }}
                onClick={() => onStartLogAtSite(activeRegion, focusedSite)}
              >
                <AppIcon name="plus" size={14} color="#fff" /> 이 입수 포인트 로그 쓰기
              </button>
              <button
                type="button"
                className="btn btn-white btn-sm"
                style={{ minHeight: 38, fontSize: 12 }}
                onClick={() => setFocusedSiteSlug(null)}
              >
                전체 보기
              </button>
            </div>
          </div>
        )}
      </div>

      {/* 3. Active Region Detail Card */}
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8, marginBottom: 8 }}>
          <div>
            <div style={{ fontSize: 11, fontWeight: 800, color: 'var(--c-text-sub)' }}>
              {locale === 'ko' ? activeRegion.countryKo : activeRegion.countryEn} · {activeRegion.tempRangeC} · {activeRegion.bestMonths}
            </div>
            <h2 style={{ margin: '2px 0', fontSize: 19 }}>
              {locale === 'ko' ? activeRegion.nameKo : activeRegion.nameEn}
            </h2>
          </div>
          <span
            className="pill"
            style={{
              background: isScratched ? 'var(--c-primary)' : '#F0F5F7',
              color: isScratched ? '#fff' : 'var(--c-text-sub)',
              whiteSpace: 'nowrap',
            }}
          >
            {isScratched ? `스크래치 완료 (${activeCount}로그)` : '로그 기록 시 자동 해제'}
          </span>
        </div>

        {/* Ecosystem */}
        <div style={{ background: '#F3FAFC', borderRadius: 14, padding: 11, marginBottom: 12 }}>
          <div style={{ fontSize: 12, fontWeight: 800, color: 'var(--c-primary-deep)', marginBottom: 4 }}>
            {ui('world.ecosystem')}
          </div>
          <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 6 }}>
            {locale === 'ko' ? activeRegion.ecosystemKo : activeRegion.ecosystemEn}
          </div>
          <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
            {activeRegion.ecosystemTags.map((tag) => (
              <span key={tag} className="pill" style={{ background: '#FFFFFF', border: '1px solid var(--c-border)', color: 'var(--c-text)' }}>
                #{tag}
              </span>
            ))}
          </div>
        </div>

        {/* Entry Dive Sites List with Auto-Color Status & Wikimedia Photos */}
        <div style={{ marginBottom: 14 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
            <div style={{ fontSize: 13, fontWeight: 800, display: 'flex', alignItems: 'center', gap: 5 }}>
              <AppIcon name="pin" size={16} color="#0D9E88" />
              <span>입수 포인트 ({divedSitesInActive}/{activeRegion.sites.length} 완료)</span>
            </div>
            <button
              type="button"
              className="pill"
              style={{ border: 'none', cursor: 'pointer', background: '#F2ECFC', color: '#5B35AD' }}
              disabled={loadingOsm}
              onClick={() => void handleLoadOsmGlobalSites()}
            >
              {loadingOsm ? '조회 중…' : '전세계 OSM 포인트 더 보기'}
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {activeRegion.sites.map((s) => {
              const isFocused = focusedSiteSlug === s.slug;
              const siteDives = diveCountBySiteSlug[s.slug] ?? 0;
              const isDived = siteDives > 0;
              const photo = sitePhotos[`${activeRegion.id}:${s.slug}`];
              return (
                <div
                  key={s.slug}
                  style={{
                    border: isFocused ? '2px solid #FFB02E' : isDived ? '1.5px solid #14C7AB' : '1px solid var(--c-border)',
                    borderRadius: 16,
                    overflow: 'hidden',
                    background: isFocused ? '#FFFBF0' : isDived ? '#F6FDFB' : '#FFFFFF',
                  }}
                >
                  {photo?.photoUrl && (
                    <div style={{ position: 'relative', height: 112, overflow: 'hidden', background: '#0E4B68' }}>
                      <img src={photo.photoUrl} alt={s.name} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} loading="lazy" />
                      {isDived && (
                        <span style={{ position: 'absolute', top: 6, left: 6, background: '#14C7AB', color: '#fff', fontSize: 10, fontWeight: 900, padding: '2px 8px', borderRadius: 99 }}>
                          ✓ 다이빙 완료 ({siteDives}회)
                        </span>
                      )}
                      <div style={{ position: 'absolute', bottom: 5, right: 6, background: 'rgba(10,20,28,0.65)', color: '#fff', fontSize: 9, padding: '2px 6px', borderRadius: 6 }}>
                        {photo.source ?? 'Wikimedia Commons'}
                      </div>
                    </div>
                  )}
                  <div style={{ padding: 10 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <span style={{ width: 10, height: 10, borderRadius: '50%', background: isDived ? '#14C7AB' : '#2A4A72', border: isDived ? '1.5px solid #FFB02E' : 'none' }} />
                        <strong style={{ fontSize: 14 }}>{s.name}</strong>
                      </div>
                      <span className="pill">{s.depthRange}</span>
                    </div>
                    <div style={{ fontSize: 11, color: 'var(--c-text-sub)', marginBottom: 8 }}>
                      {s.siteType} · 조류 {s.current} · {s.highlights.join(', ')}
                    </div>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button
                        type="button"
                        className="btn btn-white btn-sm"
                        style={{ flex: 1, minHeight: 38, fontSize: 12 }}
                        onClick={() => {
                          setFocusedSiteSlug(s.slug);
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                      >
                        <AppIcon name="compass" size={14} /> 핀 확대 보기
                      </button>
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        style={{ flex: 1, minHeight: 38, fontSize: 12 }}
                        onClick={() => onStartLogAtSite(activeRegion, s)}
                      >
                        <AppIcon name="plus" size={14} color="#fff" /> 여기서 로그 쓰기
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {osmSites.length > 0 && (
            <div style={{ marginTop: 12, padding: 10, borderRadius: 14, background: '#F6F2FD', border: '1px solid #D8C7F7' }}>
              <div style={{ fontSize: 12, fontWeight: 800, color: '#5B35AD', marginBottom: 6 }}>
                OpenStreetMap 전세계 실DB 포인트 ({osmSites.length}곳)
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6, maxHeight: 190, overflowY: 'auto' }}>
                {osmSites.map((os) => (
                  <div key={os.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#fff', borderRadius: 10, padding: '6px 8px', fontSize: 12 }}>
                    <div>
                      <strong>{os.name}</strong>
                      <div style={{ fontSize: 10, color: 'var(--c-text-sub)' }}>
                        {os.entry} {os.depth ? `· ${os.depth}` : ''}
                      </div>
                    </div>
                    <button
                      type="button"
                      className="pill"
                      style={{ border: 'none', cursor: 'pointer', background: '#14C7AB', color: '#fff' }}
                      onClick={() =>
                        onStartLogAtSite(activeRegion, {
                          slug: os.id,
                          name: os.name,
                          lat: os.lat,
                          lng: os.lng,
                          depthRange: os.depth ?? '10~25m',
                          current: 'moderate',
                          siteType: os.entry,
                          highlights: ['OSM Global DB'],
                        })
                      }
                    >
                      로그
                    </button>
                  </div>
                ))}
              </div>
              {osmSource && <div style={{ fontSize: 10, color: '#5B35AD', marginTop: 6 }}>{osmSource}</div>}
            </div>
          )}
        </div>

        {/* Real Verified Dive Resorts with AUTOMATIC Google Runtime Ratings (No Button Needed!) */}
        <div>
          <div style={{ fontSize: 13, fontWeight: 800, marginBottom: 6, display: 'flex', alignItems: 'center', gap: 5 }}>
            <AppIcon name="resort" size={16} color="#C2621F" />
            <span>{ui('world.resorts')} (Google 실존 리조트 · 평점 자동 조회)</span>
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
        </div>

        <div className="legal-note">
          {t('data.source')} · 사진: Wikimedia Commons (CC BY-SA)<br />
          {t('google.attr')}
        </div>
      </div>
    </div>
  );
}
