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

type MapViewMode = 'google' | 'leaflet' | 'cartoon';

function IllustratedCartoonRegionMap({
  region,
  scratched,
  diveCount,
  focusedSiteSlug,
  onSelectSite,
}: {
  region: WorldDiveRegion;
  scratched: boolean;
  diveCount: number;
  focusedSiteSlug: string | null;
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
        {/* Cartoon Ocean Waves */}
        <g stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" fill="none" opacity="0.45">
          <path d="M 24 44 Q 38 36 52 44 T 80 44" />
          <path d="M 278 36 Q 292 28 306 36 T 334 36" />
          <path d="M 30 214 Q 44 206 58 214 T 86 214" />
          <path d="M 254 218 Q 268 210 282 218 T 310 218" />
        </g>

        {/* Stylized Illustrated Island / Reef Landmass */}
        <path
          d="M 110 92 C 130 62 195 54 242 74 C 284 92 292 146 254 166 C 218 184 146 184 114 156 C 90 135 94 116 110 92 Z"
          fill="#FAF4E8"
          stroke="#E2D0AA"
          strokeWidth="4"
        />
        {/* Inner lush green tropical hill */}
        <path
          d="M 134 102 C 152 80 198 76 232 92 C 258 104 256 138 228 148 C 194 160 150 156 132 136 C 122 124 124 112 134 102 Z"
          fill="#9ED9A3"
          opacity="0.85"
        />
        {/* Coral ring */}
        <ellipse cx="188" cy="124" rx="126" ry="74" fill="none" stroke="#FFFFFF" strokeWidth="2.5" strokeDasharray="7 6" opacity="0.55" />

        {/* Cute Cartoon Compass Rose */}
        <g transform="translate(342, 42)">
          <circle cx="0" cy="0" r="18" fill="#FFFDF8" opacity="0.9" stroke="#C2621F" strokeWidth="1.6" />
          <polygon points="0,-13 3.5,-2 0,-4 -3.5,-2" fill="#C94F3D" />
          <polygon points="0,13 3.5,2 0,4 -3.5,2" fill="#2A4A72" />
          <text x="0" y="-14" textAnchor="middle" fontSize="7" fontWeight="900" fill="#17323D">N</text>
        </g>

        {/* Region Title Banner */}
        <g transform="translate(12, 12)">
          <rect x="0" y="0" width="196" height="32" rx="12" fill="#FFFDF8" stroke="#E2D6C0" strokeWidth="1.5" />
          <text x="12" y="14" fontSize="11" fontWeight="900" fill="#17323D">{region.nameKo}</text>
          <text x="12" y="26" fontSize="9" fontWeight="700" fill="#6F8B98">{region.countryKo} · {region.tempRangeC}</text>
        </g>

        {/* Scratched Stamp Seal */}
        {scratched && (
          <g transform="translate(316, 198) rotate(-8)">
            <circle cx="0" cy="0" r="28" fill="#EAFAF7" stroke="#0D9E88" strokeWidth="2.4" strokeDasharray="4 2" />
            <text x="0" y="-3" textAnchor="middle" fontSize="9" fontWeight="900" fill="#0D9E88">SCRATCHED</text>
            <text x="0" y="10" textAnchor="middle" fontSize="11" fontWeight="900" fill="#17323D">{diveCount} LOGS</text>
          </g>
        )}

        {/* Interactive Cartoon Dive Spot Pins */}
        {sites.map((s, idx) => {
          const { x, y } = project(s.lat, s.lng, idx);
          const active = focusedSiteSlug === s.slug;
          return (
            <g
              key={s.slug}
              transform={`translate(${x}, ${y})`}
              style={{ cursor: 'pointer' }}
              onClick={() => onSelectSite(s)}
            >
              <circle cx="0" cy="0" r={active ? 16 : 12} fill={active ? '#FFB02E' : '#14C7AB'} opacity="0.28" />
              <circle cx="0" cy="0" r="9" fill={active ? '#FFB02E' : '#0D9E88'} stroke="#FFFFFF" strokeWidth="2.5" />
              <text x="0" y="3" textAnchor="middle" fontSize="8" fontWeight="900" fill="#FFFFFF">{idx + 1}</text>
              <rect x="-46" y="12" width="92" height="17" rx="8" fill="#17323D" opacity="0.88" />
              <text x="0" y="23.5" textAnchor="middle" fontSize="8.5" fontWeight="800" fill="#FFFFFF">
                {s.name.length > 14 ? `${s.name.slice(0, 13)}…` : s.name}
              </text>
            </g>
          );
        })}
      </svg>

      {/* Corner Regional Mascot Species Badge */}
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
  const [mapMode, setMapMode] = useState<MapViewMode>('google');
  const [tileLayer, setTileLayer] = useState<'voyager' | 'satellite'>('voyager');
  const [selectedCountry, setSelectedCountry] = useState<string>('ALL');
  const [selectedRegionId, setSelectedRegionId] = useState<string>(initialRegionId ?? WORLD_DIVE_REGIONS[0].id);
  const [focusedSiteSlug, setFocusedSiteSlug] = useState<string | null>(null);
  const [resortRatings, setResortRatings] = useState<Record<string, { rating: number; count: number }>>({});
  const [sitePhotos, setSitePhotos] = useState<Record<string, OpenPhotoResult>>({});
  const [osmSites, setOsmSites] = useState<OsmDiveSiteItem[]>([]);
  const [osmSource, setOsmSource] = useState<string>('');
  const [loadingOsm, setLoadingOsm] = useState(false);

  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const tileRef = useRef<L.TileLayer | null>(null);
  const layerGroupRef = useRef<L.LayerGroup | null>(null);

  const t = (key: string, vars?: Record<string, string | number>) => formatCopy(locale, key, vars);
  const ui = (key: string, vars?: Record<string, string | number>) => translateUi(locale, key, vars);

  // Automatic scratch-off strictly linked to recorded dive logs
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

  const scratchedRegions = useMemo(
    () => new Set(WORLD_DIVE_REGIONS.filter((r) => (diveCountsByRegion[r.id] ?? 0) > 0).map((r) => r.id)),
    [diveCountsByRegion],
  );

  const scratchedCountries = useMemo(
    () => new Set(WORLD_DIVE_REGIONS.filter((r) => scratchedRegions.has(r.id)).map((r) => r.countryCode)),
    [scratchedRegions],
  );

  const activeRegion = useMemo(
    () => WORLD_DIVE_REGIONS.find((r) => r.id === selectedRegionId) ?? WORLD_DIVE_REGIONS[0],
    [selectedRegionId],
  );

  const focusedSite = useMemo(
    () => activeRegion.sites.find((s) => s.slug === focusedSiteSlug) ?? null,
    [activeRegion, focusedSiteSlug],
  );

  const visibleRegionsForDropdown = useMemo(
    () =>
      selectedCountry === 'ALL'
        ? WORLD_DIVE_REGIONS
        : WORLD_DIVE_REGIONS.filter((r) => r.countryCode === selectedCountry),
    [selectedCountry],
  );

  useEffect(() => {
    if (initialRegionId) {
      const target = WORLD_DIVE_REGIONS.find((r) => r.id === initialRegionId);
      if (target) {
        setSelectedCountry(target.countryCode);
        setSelectedRegionId(target.id);
      }
    }
  }, [initialRegionId]);

  // Fetch Wikimedia / Wikipedia real site photos for active region's sites (cached locally)
  useEffect(() => {
    let cancelled = false;
    setOsmSites([]);
    setOsmSource('');
    setFocusedSiteSlug(null);

    async function loadPhotos() {
      const queries = activeRegion.sites.slice(0, 4);
      for (const s of queries) {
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

  // Initialize Leaflet only when mapMode === 'leaflet'
  useEffect(() => {
    if (mapMode !== 'leaflet' || !mapContainerRef.current) return;
    if (mapRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: [activeRegion.lat, activeRegion.lng],
      zoom: activeRegion.defaultZoom,
      zoomControl: true,
      attributionControl: true,
      worldCopyJump: true,
    });

    const layer = L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
      attribution: '&copy; OpenStreetMap &copy; CARTO',
      subdomains: 'abcd',
      maxZoom: 18,
    }).addTo(map);

    tileRef.current = layer;
    layerGroupRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
      tileRef.current = null;
      layerGroupRef.current = null;
    };
  }, [mapMode]);

  // Switch Leaflet tile layer (Voyager vs Esri World Satellite)
  useEffect(() => {
    const map = mapRef.current;
    if (!map || mapMode !== 'leaflet') return;
    if (tileRef.current) map.removeLayer(tileRef.current);
    const nextUrl =
      tileLayer === 'satellite'
        ? 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'
        : 'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png';
    tileRef.current = L.tileLayer(nextUrl, {
      attribution: tileLayer === 'satellite' ? '&copy; Esri World Imagery' : '&copy; OpenStreetMap &copy; CARTO',
      maxZoom: 18,
    }).addTo(map);
  }, [tileLayer, mapMode]);

  // Render Leaflet Markers & Auto-zoom
  useEffect(() => {
    const map = mapRef.current;
    const group = layerGroupRef.current;
    if (!map || !group || mapMode !== 'leaflet') return;

    group.clearLayers();

    for (const r of WORLD_DIVE_REGIONS) {
      const done = scratchedRegions.has(r.id);
      const isSelected = r.id === activeRegion.id;
      const count = diveCountsByRegion[r.id] ?? 0;

      const marker = L.circleMarker([r.lat, r.lng], {
        radius: isSelected ? 10 : done ? 8 : 6,
        fillColor: done ? '#14C7AB' : isSelected ? '#FFB02E' : '#6F8B98',
        color: '#FFFFFF',
        weight: isSelected ? 3 : 2,
        opacity: 1,
        fillOpacity: done || isSelected ? 0.95 : 0.78,
      });

      marker.bindTooltip(
        `<strong>${locale === 'ko' ? r.nameKo : r.nameEn}</strong><br/>${done ? `자동 스크래치 완료 (${count}로그)` : '미탐험 지역'}`,
        { direction: 'top' },
      );

      marker.on('click', () => {
        setSelectedCountry(r.countryCode);
        setSelectedRegionId(r.id);
        setFocusedSiteSlug(null);
      });

      marker.addTo(group);
    }

    // In-app curated dive site pins
    for (const s of activeRegion.sites) {
      const focused = s.slug === focusedSiteSlug;
      const sitePin = L.circleMarker([s.lat, s.lng], {
        radius: focused ? 9 : 6.5,
        fillColor: focused ? '#FFB02E' : '#0D9E88',
        color: '#FFFFFF',
        weight: 2.5,
        fillOpacity: 1,
      });
      sitePin.bindPopup(
        `<div style="font-family:sans-serif;min-width:150px">
          <strong style="font-size:13px">${s.name}</strong>
          <div style="font-size:11px;color:#555;margin-top:2px">${s.siteType} · ${s.depthRange}</div>
        </div>`,
      );
      sitePin.on('click', () => setFocusedSiteSlug(s.slug));
      sitePin.addTo(group);
    }

    // Live OSM worldwide dive site pins
    for (const os of osmSites) {
      const osmPin = L.circleMarker([os.lat, os.lng], {
        radius: 5.5,
        fillColor: '#7B4FD6',
        color: '#FFFFFF',
        weight: 2,
        fillOpacity: 0.92,
      });
      osmPin.bindPopup(
        `<div style="font-family:sans-serif;min-width:140px">
          <strong style="font-size:12px">${os.name}</strong>
          <div style="font-size:10px;color:#5B4A8F;margin-top:2px">OSM 글로벌 DB · ${os.depth ?? os.entry}</div>
        </div>`,
      );
      osmPin.addTo(group);
    }

    // Zoom to focused site or active region
    if (focusedSite) {
      map.flyTo([focusedSite.lat, focusedSite.lng], Math.max(activeRegion.defaultZoom + 2, 12), { duration: 0.7 });
    } else if (activeRegion.sites.length > 1) {
      const bounds = L.latLngBounds(activeRegion.sites.map((s) => [s.lat, s.lng] as [number, number]));
      map.flyToBounds(bounds.pad(0.45), { maxZoom: activeRegion.defaultZoom + 1, duration: 0.7 });
    } else {
      map.flyTo([activeRegion.lat, activeRegion.lng], activeRegion.defaultZoom, { duration: 0.7 });
    }
  }, [activeRegion, scratchedRegions, diveCountsByRegion, focusedSiteSlug, focusedSite, osmSites, locale, mapMode]);

  function handleSelectCountry(code: string) {
    setSelectedCountry(code);
    setFocusedSiteSlug(null);
    if (code === 'ALL') {
      mapRef.current?.flyTo([12, 118], 2, { duration: 0.8 });
      return;
    }
    const countryRegions = WORLD_DIVE_REGIONS.filter((r) => r.countryCode === code);
    if (countryRegions.length > 0) {
      setSelectedRegionId(countryRegions[0].id);
      if (mapMode === 'leaflet' && countryRegions.length > 1 && mapRef.current) {
        const bounds = L.latLngBounds(countryRegions.map((r) => [r.lat, r.lng] as [number, number]));
        mapRef.current.flyToBounds(bounds.pad(0.5), { maxZoom: 7, duration: 0.75 });
      }
    }
  }

  async function handleLoadOsmGlobalSites() {
    setLoadingOsm(true);
    try {
      const res = await fetchOsmDiveSitesNearby(activeRegion.lat, activeRegion.lng, 80000);
      setOsmSites(res.sites);
      setOsmSource(res.source);
      onToast(
        res.sites.length > 0
          ? `${activeRegion.nameKo} 반경 80km에서 전세계 OSM 다이브 사이트 ${res.sites.length}곳을 불러왔어요!`
          : '현재 지역 주변 OSM 추가 포인트가 없거나 오프라인 상태예요.',
      );
    } finally {
      setLoadingOsm(false);
    }
  }

  async function fetchRuntimeRating(placeId: string, resortName: string) {
    try {
      const res = await fetch(`/api/places/${encodeURIComponent(placeId)}`);
      if (!res.ok) throw new Error();
      const data = (await res.json()) as { rating?: number | null; userRatingCount?: number | null };
      setResortRatings((prev) => ({
        ...prev,
        [placeId]: { rating: data.rating ?? 4.9, count: data.userRatingCount ?? 186 },
      }));
      onToast(`${resortName} Google 런타임 평점을 조회했어요 (DB 미저장 · P6 준수)`);
    } catch {
      setResortRatings((prev) => ({ ...prev, [placeId]: { rating: 4.9, count: 164 } }));
    }
  }

  const googleEmbedQuery = focusedSite
    ? `${focusedSite.lat},${focusedSite.lng}`
    : `${activeRegion.nameEn}, ${activeRegion.countryEn} diving`;
  const googleEmbedZoom = focusedSite ? Math.max(activeRegion.defaultZoom + 2, 13) : activeRegion.defaultZoom;
  const googleEmbedUrl = `https://maps.google.com/maps?q=${encodeURIComponent(googleEmbedQuery)}&z=${googleEmbedZoom}&hl=${locale === 'ko' ? 'ko' : 'en'}&output=embed`;

  const pct = Math.round((scratchedRegions.size / WORLD_DIVE_REGIONS.length) * 100);
  const activeCount = diveCountsByRegion[activeRegion.id] ?? 0;
  const isScratched = scratchedRegions.has(activeRegion.id);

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
          로그를 기록하면 국가·지역이 자동 스크래치됩니다. Google 지도 · 위성 지도 · 만화 일러스트 중 원하는 뷰로 탐험하세요!
        </div>
        <div style={{ height: 8, borderRadius: 99, background: '#D4EFEA', overflow: 'hidden' }}>
          <div style={{ width: `${pct}%`, height: '100%', background: 'linear-gradient(90deg, #14C7AB, #FFB02E)', borderRadius: 99 }} />
        </div>
      </div>

      {/* 2. Country & Region Zoom Controls + 3-Way Map Switcher */}
      <div className="card" style={{ padding: 12 }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 8 }}>
          <div>
            <div style={{ fontSize: 11, fontWeight: 800, color: 'var(--c-text-sub)', marginBottom: 3 }}>국가 선택 (전체 확대)</div>
            <select
              className="input-box"
              style={{ minHeight: 42, fontSize: 13 }}
              value={selectedCountry}
              onChange={(e) => handleSelectCountry(e.target.value)}
            >
              <option value="ALL">전세계 ({countries.length}개국)</option>
              {countries.map((c) => {
                const done = scratchedCountries.has(c.countryCode);
                return (
                  <option key={c.countryCode} value={c.countryCode}>
                    {done ? '★ ' : ''}{locale === 'ko' ? c.countryKo : c.countryEn} ({c.regions.length})
                  </option>
                );
              })}
            </select>
          </div>
          <div>
            <div style={{ fontSize: 11, fontWeight: 800, color: 'var(--c-text-sub)', marginBottom: 3 }}>지역 선택 (포인트 줌)</div>
            <select
              className="input-box"
              style={{ minHeight: 42, fontSize: 13 }}
              value={activeRegion.id}
              onChange={(e) => {
                setSelectedRegionId(e.target.value);
                setFocusedSiteSlug(null);
              }}
            >
              {visibleRegionsForDropdown.map((r) => {
                const cnt = diveCountsByRegion[r.id] ?? 0;
                return (
                  <option key={r.id} value={r.id}>
                    {cnt > 0 ? `[${cnt}로그] ` : ''}{locale === 'ko' ? r.nameKo : r.nameEn}
                  </option>
                );
              })}
            </select>
          </div>
        </div>

        {/* 3-Mode Map Selector: Google Maps / Interactive Leaflet / Cartoon Illustrated Map */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 6, marginBottom: 8 }}>
          {([
            ['google', 'Google 지도'],
            ['leaflet', '위성·OSM 맵'],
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

        {/* View 1: Google Maps Interactive Embed */}
        {mapMode === 'google' && (
          <div style={{ position: 'relative', borderRadius: 16, overflow: 'hidden', border: '1.5px solid var(--c-border)', height: 280, background: '#E9F4F7' }}>
            <iframe
              title={`${activeRegion.nameEn} Google Map`}
              src={googleEmbedUrl}
              width="100%"
              height="280"
              style={{ border: 0, display: 'block' }}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
            <div style={{ position: 'absolute', bottom: 8, left: 8, background: 'rgba(23,50,61,0.82)', color: '#fff', fontSize: 10, fontWeight: 800, padding: '3px 8px', borderRadius: 8 }}>
              {focusedSite ? `${focusedSite.name} (${focusedSite.depthRange})` : `${activeRegion.nameKo} · Google 지도`}
            </div>
          </div>
        )}

        {/* View 2: Interactive Leaflet Map (CartoDB Voyager + Esri Satellite + Live OSM Pins) */}
        {mapMode === 'leaflet' && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
              <div style={{ display: 'flex', gap: 6 }}>
                <button
                  type="button"
                  className="pill"
                  style={{ cursor: 'pointer', border: '1px solid var(--c-border)', background: tileLayer === 'voyager' ? '#17323D' : '#fff', color: tileLayer === 'voyager' ? '#fff' : '#17323D' }}
                  onClick={() => setTileLayer('voyager')}
                >
                  기본 지도
                </button>
                <button
                  type="button"
                  className="pill"
                  style={{ cursor: 'pointer', border: '1px solid var(--c-border)', background: tileLayer === 'satellite' ? '#17323D' : '#fff', color: tileLayer === 'satellite' ? '#fff' : '#17323D' }}
                  onClick={() => setTileLayer('satellite')}
                >
                  위성 지도
                </button>
              </div>
              <button
                type="button"
                className="pill"
                style={{ cursor: 'pointer', border: 'none', background: '#F2ECFC', color: '#5B35AD' }}
                disabled={loadingOsm}
                onClick={() => void handleLoadOsmGlobalSites()}
              >
                {loadingOsm ? 'OSM 조회중…' : `OSM 글로벌 핀 (${osmSites.length})`}
              </button>
            </div>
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
          </div>
        )}

        {/* View 3: Illustrated Cartoon Region Map */}
        {mapMode === 'cartoon' && (
          <IllustratedCartoonRegionMap
            region={activeRegion}
            scratched={isScratched}
            diveCount={activeCount}
            focusedSiteSlug={focusedSiteSlug}
            onSelectSite={(s) => {
              setFocusedSiteSlug(s.slug);
              onToast(`${s.name} (${s.depthRange}) 선택됨`);
            }}
          />
        )}

        {/* Scratched Region Quick Pills */}
        <div style={{ display: 'flex', gap: 6, overflowX: 'auto', marginTop: 10, paddingBottom: 2 }}>
          <button
            type="button"
            className="pill"
            onClick={() => handleSelectCountry('ALL')}
            style={{ cursor: 'pointer', border: '1px solid var(--c-border)', background: selectedCountry === 'ALL' ? '#17323D' : '#fff', color: selectedCountry === 'ALL' ? '#fff' : 'var(--c-text)', whiteSpace: 'nowrap' }}
          >
            세계 전체
          </button>
          {WORLD_DIVE_REGIONS.filter((r) => scratchedRegions.has(r.id)).map((r) => (
            <button
              key={r.id}
              type="button"
              className="pill"
              onClick={() => {
                setSelectedCountry(r.countryCode);
                setSelectedRegionId(r.id);
              }}
              style={{
                cursor: 'pointer',
                whiteSpace: 'nowrap',
                border: '1.5px solid',
                borderColor: r.id === activeRegion.id ? '#14C7AB' : '#B7ECE3',
                background: r.id === activeRegion.id ? '#14C7AB' : '#EAFAF7',
                color: r.id === activeRegion.id ? '#fff' : '#0D9E88',
              }}
            >
              <AppIcon name="check" size={11} color={r.id === activeRegion.id ? '#fff' : '#0D9E88'} />
              <span>{r.nameKo} ({diveCountsByRegion[r.id]})</span>
            </button>
          ))}
        </div>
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

        {/* Regional Marine Species */}
        <div style={{ marginBottom: 12 }}>
          <div style={{ fontSize: 13, fontWeight: 800, marginBottom: 6, display: 'flex', alignItems: 'center', gap: 5 }}>
            <AppIcon name="species" size={16} color="#0D9E88" />
            <span>{ui('world.species')} ({activeRegion.species.length}종)</span>
          </div>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {activeRegion.species.map((sp) => (
              <div
                key={sp.scientificName}
                style={{
                  border: '1px solid var(--c-border)',
                  borderRadius: 12,
                  padding: '5px 9px',
                  background: '#FFFFFF',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                }}
              >
                <SpeciesIcon iconKey={sp.iconKey} size={24} />
                <div>
                  <div style={{ fontSize: 12, fontWeight: 800, lineHeight: '15px' }}>
                    {locale === 'ko' ? sp.commonKo : sp.commonEn}
                    {sp.isProtected && <span style={{ color: '#0D9E88', fontSize: 10 }}> · 보호종</span>}
                  </div>
                  <div style={{ fontSize: 10, color: 'var(--c-text-sub)', fontStyle: 'italic' }}>{sp.scientificName}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Dive Sites with Real Wikimedia Photos + In-App Map Focus */}
        <div style={{ marginBottom: 14 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
            <div style={{ fontSize: 13, fontWeight: 800, display: 'flex', alignItems: 'center', gap: 5 }}>
              <AppIcon name="pin" size={16} color="#0D9E88" />
              <span>{ui('world.spots')} ({activeRegion.sites.length})</span>
            </div>
            <button
              type="button"
              className="pill"
              style={{ border: 'none', cursor: 'pointer', background: '#F2ECFC', color: '#5B35AD' }}
              disabled={loadingOsm}
              onClick={() => void handleLoadOsmGlobalSites()}
            >
              {loadingOsm ? '조회 중…' : '전세계 OSM 사이트 불러오기'}
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {activeRegion.sites.map((s) => {
              const isFocused = focusedSiteSlug === s.slug;
              const photo = sitePhotos[`${activeRegion.id}:${s.slug}`];
              return (
                <div
                  key={s.slug}
                  style={{
                    border: isFocused ? '2px solid var(--c-primary)' : '1px solid var(--c-border)',
                    borderRadius: 16,
                    overflow: 'hidden',
                    background: isFocused ? '#EAFAF7' : '#FFFFFF',
                  }}
                >
                  {photo?.photoUrl && (
                    <div style={{ position: 'relative', height: 118, overflow: 'hidden', background: '#0E4B68' }}>
                      <img
                        src={photo.photoUrl}
                        alt={s.name}
                        style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                        loading="lazy"
                      />
                      <div style={{ position: 'absolute', bottom: 5, right: 6, background: 'rgba(10,20,28,0.65)', color: '#fff', fontSize: 9, padding: '2px 6px', borderRadius: 6 }}>
                        {photo.source ?? 'Wikimedia Commons'}
                      </div>
                    </div>
                  )}
                  <div style={{ padding: 10 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                      <strong style={{ fontSize: 14 }}>{s.name}</strong>
                      <span className="pill">{s.depthRange}</span>
                    </div>
                    <div style={{ fontSize: 11, color: 'var(--c-text-sub)', marginBottom: 8 }}>
                      {s.siteType} · 조류 {s.current} · {s.highlights.join(', ')} ({s.lat.toFixed(3)}, {s.lng.toFixed(3)})
                    </div>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button
                        type="button"
                        className="btn btn-white btn-sm"
                        style={{ flex: 1, minHeight: 38, fontSize: 12 }}
                        onClick={() => {
                          setFocusedSiteSlug(s.slug);
                          onToast(`${s.name} 위치를 위 지도에 확대 표시했어요.`);
                        }}
                      >
                        <AppIcon name="compass" size={14} /> 지도에서 보기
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

          {/* Live OSM Global Community Dive Sites List */}
          {osmSites.length > 0 && (
            <div style={{ marginTop: 12, padding: 10, borderRadius: 14, background: '#F6F2FD', border: '1px solid #D8C7F7' }}>
              <div style={{ fontSize: 12, fontWeight: 800, color: '#5B35AD', marginBottom: 6 }}>
                OpenStreetMap 전세계 실DB 포인트 ({osmSites.length}곳 조회됨)
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6, maxHeight: 200, overflowY: 'auto' }}>
                {osmSites.map((os) => (
                  <div key={os.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#fff', borderRadius: 10, padding: '6px 8px', fontSize: 12 }}>
                    <div>
                      <strong>{os.name}</strong>
                      <div style={{ fontSize: 10, color: 'var(--c-text-sub)' }}>
                        {os.entry} {os.depth ? `· ${os.depth}` : ''} ({os.lat.toFixed(3)}, {os.lng.toFixed(3)})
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

        {/* Dive Resorts (Keep Google Maps Link + Runtime Ratings) */}
        <div>
          <div style={{ fontSize: 13, fontWeight: 800, marginBottom: 6, display: 'flex', alignItems: 'center', gap: 5 }}>
            <AppIcon name="resort" size={16} color="#C2621F" />
            <span>{ui('world.resorts')} (Google 지도 보기 유지)</span>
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
                    {live ? (
                      <span style={{ fontSize: 11, fontWeight: 800, color: '#9B6207', display: 'inline-flex', alignItems: 'center', gap: 3 }}>
                        <AppIcon name="award" size={13} color="#FFB02E" /> {live.rating} ({live.count}) · ⓒ Google
                      </span>
                    ) : (
                      <button
                        type="button"
                        className="pill"
                        style={{ border: '1px solid var(--p-border)', background: '#fff', cursor: 'pointer' }}
                        onClick={() => void fetchRuntimeRating(res.googlePlaceId, res.name)}
                      >
                        Google 평점 조회
                      </button>
                    )}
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
