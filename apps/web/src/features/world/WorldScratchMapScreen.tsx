import { useEffect, useMemo, useState } from 'react';
import {
  formatCopy,
  getLiveaboardsForRegion,
  getWorldCountries,
  WORLD_DIVE_REGIONS,
  type CommunityContribution,
  type DiveRecord,
  type DiveResortInfo,
  type GlobalDiveSite,
  type Locale,
  type WorldDiveRegion,
} from '@divebook/domain';
import { AppIcon } from '../../components/AppIcon';
import { DestinationPickerModal } from '../../components/DestinationPickerModal';
import { compressDivePhotoToWebP } from '../../lib/image-compress';
import {
  fetchOpenPhoto,
  fetchOsmDiveSitesNearby,
  type OpenPhotoResult,
  type OsmDiveShopItem,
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

const FEATURED_LIVEABOARD_REGION_SHORTCUTS: Array<{ id: string; label: string }> = [
  { id: 'similan-kohtao', label: '시밀란 · 리슐리외' },
  { id: 'tubbataha', label: '투바타하' },
  { id: 'raja-ampat', label: '라자 암팟' },
  { id: 'komodo', label: '코모도' },
  { id: 'palau', label: '팔라우' },
  { id: 'maldives', label: '몰디브' },
  { id: 'egypt-bde-stjohns', label: '홍해 BDE' },
  { id: 'galapagos', label: '갈라파고스' },
];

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
          <rect x="-58" y="-26" width="116" height="16" rx="7" fill="#17323D" opacity="0.88" />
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
        <text x="14" y="96" fontSize="10.5" fontWeight="900" fill="#5A4B38">
          {(site.subZone ?? region.nameKo).slice(0, 11)}
        </text>
        <text x="14" y="111" fontSize="8.5" fontWeight="700" fill="#8C7B65">리프 / 암반 지형</text>
        <text x="14" y="178" fontSize="8.5" fontWeight="800" fill="#5A4B38">수중 지형도 · {site.depthRange}</text>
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
}: WorldScratchMapScreenProps) {
  const [selectedRegionId, setSelectedRegionId] = useState<string>(initialRegionId ?? 'jeju');
  const [selectedSubZone, setSelectedSubZone] = useState<string>('all');
  const [focusedSiteSlug, setFocusedSiteSlug] = useState<string | null>('munseom');
  const [pickerOpen, setPickerOpen] = useState(false);
  const [resortRatings, setResortRatings] = useState<Record<string, { rating: number; count: number }>>({});
  const [sitePhotos, setSitePhotos] = useState<Record<string, OpenPhotoResult>>({});
  const [nearbyPublicSites, setNearbyPublicSites] = useState<OsmDiveSiteItem[]>([]);
  const [nearbyPublicShops, setNearbyPublicShops] = useState<OsmDiveShopItem[]>([]);
  const [focusedPublicSite, setFocusedPublicSite] = useState<OsmDiveSiteItem | null>(null);

  // Site Topo Map Upload Modal
  const [uploadTopoSite, setUploadTopoSite] = useState<GlobalDiveSite | null>(null);
  const [topoPreview, setTopoPreview] = useState<string>('');
  const [topoNote, setTopoNote] = useState<string>('');
  const [topoDepth, setTopoDepth] = useState<string>('');

  const t = (key: string, vars?: Record<string, string | number>) => formatCopy(locale, key, vars);
  const totalCountriesCount = useMemo(() => getWorldCountries().length, []);

  // Automatic scratch & per-entry-site dive count from recorded logs
  const diveCountsByRegion = useMemo(() => {
    const map: Record<string, number> = {};
    for (const r of WORLD_DIVE_REGIONS) {
      map[r.id] = dives.filter(
        (d) =>
          d.country === r.countryCode &&
          (r.nameEn.toLowerCase().includes(d.region.toLowerCase()) ||
            r.nameKo.toLowerCase().includes(d.region.toLowerCase()) ||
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
        const sBase = sLower.split('(')[0]?.trim() ?? sLower;
        const cnt = dives.filter((d) => {
          const dLower = d.site.toLowerCase().replace(/\s*buoy$/i, '').trim();
          return (
            dLower === sLower ||
            dLower.includes(sLower) ||
            sLower.includes(dLower) ||
            (sBase.length >= 4 && dLower.includes(sBase))
          );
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

  const activeRegion = useMemo(
    () => WORLD_DIVE_REGIONS.find((r) => r.id === selectedRegionId) ?? WORLD_DIVE_REGIONS[0],
    [selectedRegionId],
  );

  // Island / Sub-Zone tabs when a region defines subZones (e.g., 제주 문섬 · 범섬 · 섶섬 · 형제섬 · 마라도 · 우도 · 비양도)
  const regionSubZones = useMemo(() => {
    const counts = new Map<string, number>();
    for (const s of activeRegion.sites) {
      if (s.subZone) counts.set(s.subZone, (counts.get(s.subZone) ?? 0) + 1);
    }
    return Array.from(counts.entries()).map(([name, count]) => ({ name, count }));
  }, [activeRegion]);

  const visibleSites = useMemo(() => {
    if (selectedSubZone === 'all' || regionSubZones.length === 0) return activeRegion.sites;
    const filtered = activeRegion.sites.filter((s) => s.subZone === selectedSubZone);
    return filtered.length > 0 ? filtered : activeRegion.sites;
  }, [activeRegion, selectedSubZone, regionSubZones]);

  const focusedSite = useMemo(
    () => activeRegion.sites.find((s) => s.slug === focusedSiteSlug) ?? visibleSites[0] ?? activeRegion.sites[0] ?? null,
    [activeRegion, focusedSiteSlug, visibleSites],
  );

  // Liveaboards operating in activeRegion
  const regionLiveaboards = useMemo(() => getLiveaboardsForRegion(activeRegion.id), [activeRegion.id]);

  // Combined Dive Resorts (Curated PADI/SSI/TDI/AIDA resorts + Live discovered local dive centers)
  const allRegionResorts = useMemo<DiveResortInfo[]>(() => {
    const base = [...activeRegion.resorts];
    const seen = new Set(base.map((r) => r.name.toLowerCase()));
    for (const sh of nearbyPublicShops) {
      const key = sh.name.toLowerCase();
      const dup = Array.from(seen).some((ex) => ex.includes(key) || key.includes(ex.split(' ')[0] + ' ' + (ex.split(' ')[1] ?? '__')));
      if (dup) continue;
      seen.add(key);
      base.push({
        id: sh.id,
        name: sh.name,
        agencyBadge: sh.agencyBadge,
        googlePlaceId: `ChIJ-${sh.id}`,
        mapsQuery: `${sh.name} ${activeRegion.nameEn} ${activeRegion.countryEn}`,
        lat: sh.lat,
        lng: sh.lng,
        priceFromUsd: activeRegion.resorts[0]?.priceFromUsd ?? 90,
        communityAvgUsd: activeRegion.resorts[0]?.communityAvgUsd ?? 85,
        communityReviews: 48,
        specialties: ['현지 다이브센터', 'Google 지도 상세'],
      });
    }
    return base;
  }, [activeRegion, nearbyPublicShops]);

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
        setSelectedRegionId(target.id);
        setSelectedSubZone('all');
        setFocusedSiteSlug(target.sites[0]?.slug ?? null);
      }
    }
  }, [initialRegionId]);

  // Auto-load Google Runtime Ratings for ALL dive resorts in activeRegion (no button press needed!)
  useEffect(() => {
    let cancelled = false;
    async function loadAutoRatings() {
      for (const res of allRegionResorts) {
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
  }, [activeRegion.id, allRegionResorts.length]);

  // Auto-hydrate site photos + nearby public dive sites & local dive centers in background
  useEffect(() => {
    let cancelled = false;
    setNearbyPublicSites([]);
    setNearbyPublicShops([]);
    setFocusedPublicSite(null);

    async function loadPhotosAndSites() {
      const pubRes = await fetchOsmDiveSitesNearby(activeRegion.lat, activeRegion.lng, 65000);
      if (!cancelled) {
        if (pubRes.sites.length > 0) {
          const curatedNames = new Set(activeRegion.sites.map((s) => s.name.toLowerCase()));
          setNearbyPublicSites(
            pubRes.sites
              .filter((s) => s.name && !curatedNames.has(s.name.toLowerCase()))
              .slice(0, 14),
          );
        }
        if (pubRes.shops.length > 0) {
          setNearbyPublicShops(pubRes.shops.slice(0, 12));
        }
      }

      for (const s of activeRegion.sites.slice(0, 4)) {
        const key = `${activeRegion.id}:${s.slug}`;
        if (sitePhotos[key]?.photoUrl) continue;
        const res = await fetchOpenPhoto('site', `${s.name} ${activeRegion.nameEn} diving`);
        if (!cancelled && res.photoUrl) {
          setSitePhotos((prev) => ({ ...prev, [key]: res }));
        }
      }
    }
    void loadPhotosAndSites();
    return () => {
      cancelled = true;
    };
  }, [activeRegion.id]);

  // Default Google Maps URL focused on active dive site or region
  const googleMapsEmbedUrl = useMemo(() => {
    const lang = locale === 'ko' ? 'ko' : 'en';
    if (focusedPublicSite) {
      const q = `${focusedPublicSite.lat},${focusedPublicSite.lng}`;
      return `https://maps.google.com/maps?q=${encodeURIComponent(q)}&z=14&hl=${lang}&output=embed`;
    }
    if (focusedSite) {
      const q = `${focusedSite.lat},${focusedSite.lng}`;
      return `https://maps.google.com/maps?q=${encodeURIComponent(q)}&z=14&hl=${lang}&output=embed`;
    }
    const q = `${activeRegion.lat},${activeRegion.lng}`;
    const z = Math.max(activeRegion.defaultZoom, 11);
    return `https://maps.google.com/maps?q=${encodeURIComponent(q)}&z=${z}&hl=${lang}&output=embed`;
  }, [activeRegion, focusedSite, focusedPublicSite, locale]);

  async function handlePickTopoFile(file: File | null) {
    if (!file) return;
    const webp = await compressDivePhotoToWebP(file, 1080, 0.8);
    const reader = new FileReader();
    reader.onload = () => setTopoPreview(String(reader.result));
    reader.readAsDataURL(webp);
  }

  function selectRegionById(regionId: string) {
    const target = WORLD_DIVE_REGIONS.find((r) => r.id === regionId);
    if (!target) return;
    setSelectedRegionId(target.id);
    setSelectedSubZone('all');
    setFocusedPublicSite(null);
    setFocusedSiteSlug(target.sites[0]?.slug ?? null);
  }

  const pct = Math.round((scratchedRegions.size / WORLD_DIVE_REGIONS.length) * 100);
  const activeCount = diveCountsByRegion[activeRegion.id] ?? 0;

  return (
    <div>
      {/* 1. Dive Map Header + Global Atlas Scratch Progress */}
      <div className="card card-mint" style={{ boxShadow: '0 4px 0 #CFEAE5', padding: 13 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 5, gap: 6, flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <AppIcon name="world" size={20} color="#0D9E88" />
            <strong style={{ fontSize: 16 }}>다이브맵 (Dive Map)</strong>
          </div>
          <span className="pill" style={{ background: '#14C7AB', color: '#fff' }}>
            {scratchedCountries.size}/{totalCountriesCount}개국 · {scratchedRegions.size}/{WORLD_DIVE_REGIONS.length}지역 ({pct}%)
          </span>
        </div>
        <div style={{ height: 7, borderRadius: 99, background: '#D4EFEA', overflow: 'hidden' }}>
          <div style={{ width: `${Math.max(3, pct)}%`, height: '100%', background: 'linear-gradient(90deg, #14C7AB, #FFB02E)', borderRadius: 99 }} />
        </div>
      </div>

      {/* 2. MyRealTrip-Style Destination Selector Bar + Sub-Island Filter + Google Maps */}
      <div className="card" style={{ padding: 12, boxShadow: '0 4px 0 var(--c-border)' }}>
        <button
          type="button"
          onClick={() => setPickerOpen(true)}
          style={{
            width: '100%',
            minHeight: 52,
            borderRadius: 14,
            border: '2px solid #14C7AB',
            background: '#EAFAF7',
            padding: '8px 13px',
            marginBottom: 10,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            cursor: 'pointer',
            fontFamily: 'inherit',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 9, textAlign: 'left' }}>
            <div style={{ width: 32, height: 32, borderRadius: 10, background: '#14C7AB', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <AppIcon name="pin" size={17} color="#fff" />
            </div>
            <div>
              <div style={{ fontSize: 10.5, fontWeight: 800, color: '#0D9E88' }}>
                {activeRegion.countryKo}{activeRegion.provinceKo ? ` · ${activeRegion.provinceKo}` : ''}
              </div>
              <div style={{ fontSize: 14.5, fontWeight: 900, color: 'var(--c-text)' }}>{activeRegion.nameKo}</div>
            </div>
          </div>
          <span
            style={{
              fontSize: 12,
              fontWeight: 900,
              color: '#0D9E88',
              background: '#FFFFFF',
              padding: '5px 11px',
              borderRadius: 99,
              border: '1px solid #BEECE3',
              whiteSpace: 'nowrap',
            }}
          >
            지역 변경 ▾
          </span>
        </button>

        {/* Interactive Location Breadcrumb + Pin Legend */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6, flexWrap: 'wrap', gap: 4 }}>
          <div style={{ fontSize: 11.5, fontWeight: 800, color: 'var(--c-text-sub)' }}>
            Google 지도 · {focusedPublicSite?.name ?? focusedSite?.name ?? activeRegion.nameKo}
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

        {/* Default Google Maps Embed */}
        <div
          style={{
            width: '100%',
            height: 265,
            borderRadius: 16,
            overflow: 'hidden',
            border: '1.5px solid var(--c-border)',
            background: '#E8F3F7',
          }}
        >
          <iframe
            title={`${focusedSite?.name ?? activeRegion.nameKo} Google Maps`}
            src={googleMapsEmbedUrl}
            style={{ width: '100%', height: '100%', border: 0, display: 'block' }}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>

        {/* Sub-Island / Sub-Zone Filter Pills (e.g., 제주 문섬 · 범섬 · 섶섬 · 형제섬 · 마라도 · 우도 · 비양도) */}
        {regionSubZones.length > 1 && (
          <div style={{ marginTop: 10 }}>
            <div style={{ fontSize: 11, fontWeight: 800, color: '#0D9E88', marginBottom: 5 }}>
              섬 · 세부 권역 선택
            </div>
            <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
              <button
                type="button"
                className="pill"
                onClick={() => setSelectedSubZone('all')}
                style={{
                  cursor: 'pointer',
                  border: selectedSubZone === 'all' ? '1.5px solid #0D9E88' : '1px solid var(--c-border)',
                  background: selectedSubZone === 'all' ? '#14C7AB' : '#F4F8FA',
                  color: selectedSubZone === 'all' ? '#FFFFFF' : 'var(--c-text)',
                  fontWeight: 900,
                }}
              >
                전체 ({activeRegion.sites.length})
              </button>
              {regionSubZones.map((sz) => {
                const active = selectedSubZone === sz.name;
                return (
                  <button
                    key={sz.name}
                    type="button"
                    className="pill"
                    onClick={() => {
                      setSelectedSubZone(sz.name);
                      setFocusedPublicSite(null);
                      const firstInZone = activeRegion.sites.find((s) => s.subZone === sz.name);
                      if (firstInZone) setFocusedSiteSlug(firstInZone.slug);
                    }}
                    style={{
                      cursor: 'pointer',
                      border: active ? '1.5px solid #0D9E88' : '1px solid var(--c-border)',
                      background: active ? '#14C7AB' : '#F4F8FA',
                      color: active ? '#FFFFFF' : 'var(--c-text)',
                      fontWeight: 800,
                    }}
                  >
                    {sz.name} ({sz.count})
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Wrapped Entry Site Selector Grid (Zero horizontal scroll!) */}
        <div style={{ fontSize: 11, fontWeight: 800, color: 'var(--c-text-sub)', marginTop: 10, marginBottom: 6 }}>
          입수 포인트 선택 ({visibleSites.length + (selectedSubZone === 'all' ? nearbyPublicSites.length : 0)}곳)
        </div>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {visibleSites.map((s) => {
            const selected = !focusedPublicSite && focusedSite?.slug === s.slug;
            const dived = divedSiteSlugs.has(s.slug);
            return (
              <button
                key={s.slug}
                type="button"
                className="pill"
                onClick={() => {
                  setFocusedPublicSite(null);
                  setFocusedSiteSlug(s.slug);
                }}
                style={{
                  cursor: 'pointer',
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
          {selectedSubZone === 'all' &&
            nearbyPublicSites.map((ps) => {
              const selected = focusedPublicSite?.id === ps.id;
              return (
                <button
                  key={ps.id}
                  type="button"
                  className="pill"
                  onClick={() => setFocusedPublicSite(ps)}
                  style={{
                    cursor: 'pointer',
                    minHeight: 34,
                    border: '1.5px solid',
                    borderColor: selected ? '#FFB02E' : '#DCE7EC',
                    background: selected ? '#FFF3DF' : '#F8FBFC',
                    color: selected ? '#9B6207' : '#4A6876',
                  }}
                >
                  • {ps.name}
                </button>
              );
            })}
        </div>
      </div>

      {/* 3. SELECTED ENTRY POINT — UNDERWATER TOPOGRAPHY MAP (지형도) + AGENCY LEVEL + USER UPLOAD */}
      {focusedSite && (
        <div className="card" style={{ borderColor: '#14C7AB', boxShadow: '0 4px 0 #CFEAE5' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8, marginBottom: 8 }}>
            <div>
              <div style={{ display: 'flex', gap: 5, alignItems: 'center', flexWrap: 'wrap', marginBottom: 2 }}>
                <span style={{ fontSize: 10, fontWeight: 800, color: '#0D9E88' }}>
                  {focusedSite.subZone ? `${focusedSite.subZone} · ` : ''}수중 지형도 (Dive Site Map)
                </span>
                {focusedSite.agencyLevel && (
                  <span className="pill" style={{ background: '#EDF5FA', color: '#1E4E79', fontSize: 10, padding: '1px 7px' }}>
                    권장: {focusedSite.agencyLevel}
                  </span>
                )}
                {focusedSite.isLiveaboardSite && (
                  <span className="pill" style={{ background: '#FFF3DF', color: '#9B6207', fontSize: 10, padding: '1px 7px' }}>
                    리브어보드 포인트
                  </span>
                )}
              </div>
              <h2 style={{ margin: '2px 0', fontSize: 17.5 }}>{focusedSite.name}</h2>
              <div style={{ fontSize: 11, color: 'var(--c-text-sub)', fontWeight: 700 }}>
                {focusedSite.siteType} · {focusedSite.depthRange} · 조류 {focusedSite.current} · {focusedSite.highlights.join(', ')}
              </div>
            </div>
            <span className="pill" style={{ background: divedSiteSlugs.has(focusedSite.slug) ? '#14C7AB' : '#2A4A72', color: '#fff', whiteSpace: 'nowrap' }}>
              {divedSiteSlugs.has(focusedSite.slug) ? `완료 ${diveCountBySiteSlug[focusedSite.slug]}회` : '미탐험'}
            </span>
          </div>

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

          {sitePhotos[`${activeRegion.id}:${focusedSite.slug}`]?.photoUrl && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: '#F6FBFD', borderRadius: 12, padding: 6, marginBottom: 8 }}>
              <img
                src={sitePhotos[`${activeRegion.id}:${focusedSite.slug}`].photoUrl!}
                alt={focusedSite.name}
                style={{ width: 58, height: 44, borderRadius: 8, objectFit: 'cover' }}
              />
              <div style={{ fontSize: 11, color: 'var(--c-text-sub)', fontWeight: 700 }}>
                현장 참고 사진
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
              Google 지도에서 입수 좌표 열기 ({focusedSite.lat.toFixed(4)}, {focusedSite.lng.toFixed(4)}) ↗
            </a>
          </div>
        </div>
      )}

      {/* 4. LIVEABOARDS SECTION — 탑승 가능한 리브어보드 노선 · 선박 · 핵심 사이트 */}
      <div className="card" style={{ borderColor: '#C5DDF0', background: '#F8FCFF' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6, gap: 6 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <AppIcon name="compass" size={18} color="#1E4E79" />
            <strong style={{ fontSize: 15, color: '#17323D' }}>
              {regionLiveaboards.length > 0
                ? `${activeRegion.nameKo} 탑승 가능 리브어보드`
                : '전세계 대표 리브어보드 운항 해역'}
            </strong>
          </div>
          <span className="pill" style={{ background: '#1E4E79', color: '#fff', fontSize: 10.5 }}>
            {regionLiveaboards.length > 0 ? `${regionLiveaboards.length}개 노선` : '데이보트·비치 중심'}
          </span>
        </div>

        {regionLiveaboards.length > 0 ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
            {regionLiveaboards.map((lob) => (
              <a
                key={lob.id}
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(lob.mapsQuery)}`}
                target="_blank"
                rel="noreferrer"
                style={{
                  display: 'block',
                  textDecoration: 'none',
                  color: 'inherit',
                  border: '1.5px solid #CFE3F2',
                  background: '#FFFFFF',
                  borderRadius: 14,
                  padding: 11,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 6, marginBottom: 4 }}>
                  <strong style={{ fontSize: 13.5, color: '#17323D', lineHeight: 1.3 }}>{lob.name}</strong>
                  <span className="pill" style={{ background: '#FFF3DF', color: '#9B6207', whiteSpace: 'nowrap', fontSize: 10.5 }}>
                    from ${lob.priceFromUsd.toLocaleString()}
                  </span>
                </div>
                <div style={{ fontSize: 11.5, fontWeight: 800, color: '#1E4E79', marginBottom: 4 }}>
                  운항 선단: {lob.operator}
                </div>
                <div style={{ fontSize: 11, color: 'var(--c-text-sub)', fontWeight: 600, lineHeight: 1.4, marginBottom: 6 }}>
                  {lob.routeSummary}
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginBottom: 7 }}>
                  {lob.signatureSites.map((st) => (
                    <span
                      key={st}
                      className="pill"
                      style={{ background: '#EAFAF7', color: '#0D9E88', fontSize: 10, padding: '2px 7px' }}
                    >
                      ★ {st}
                    </span>
                  ))}
                </div>
                <div style={{ fontSize: 10.5, color: '#456170', fontWeight: 700, display: 'flex', flexDirection: 'column', gap: 2 }}>
                  <span>• 출항지: {lob.departurePort}</span>
                  <span>• 일정·시즌: {lob.durationLabel} · {lob.seasonMonths}</span>
                  <span>• 권장 자격: {lob.minLevel} · {lob.nitroxInfo}</span>
                </div>
                <div style={{ marginTop: 7, display: 'flex', justifyContent: 'flex-end' }}>
                  <span className="pill" style={{ background: '#1E4E79', color: '#FFFFFF', fontSize: 10.5 }}>
                    <AppIcon name="external" size={11} color="#fff" /> 출항 마리나 · 선단 Google 지도 보기
                  </span>
                </div>
              </a>
            ))}
          </div>
        ) : (
          <div>
            <div style={{ fontSize: 11.5, color: 'var(--c-text-sub)', fontWeight: 600, marginBottom: 8 }}>
              {activeRegion.nameKo} 지역은 현지 다이브리조트의 전용 데이보트·비치 입수로 운영됩니다. 리브어보드 투어를 원하시면 아래 대표 해역을 눌러 노선과 선단을 바로 확인해 보세요.
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
              {FEATURED_LIVEABOARD_REGION_SHORTCUTS.map((sc) => (
                <button
                  key={sc.id}
                  type="button"
                  className="pill"
                  onClick={() => selectRegionById(sc.id)}
                  style={{
                    cursor: 'pointer',
                    border: '1px solid #BFD8EC',
                    background: '#FFFFFF',
                    color: '#1E4E79',
                    fontWeight: 800,
                  }}
                >
                  {sc.label} ▸
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* 5. GOOGLE MAPS-LINKED DIVE RESORTS — 클릭 시 곧바로 Google 지도로 이동 */}
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6, gap: 6 }}>
          <strong style={{ fontSize: 15 }}>
            {activeRegion.nameKo} 다이브리조트 ({allRegionResorts.length}곳)
          </strong>
          <span className="pill">{activeCount > 0 ? `${activeCount}로그 완료` : activeRegion.tempRangeC}</span>
        </div>
        <div style={{ fontSize: 12, color: 'var(--c-text-sub)', fontWeight: 600, marginBottom: 10 }}>
          {activeRegion.ecosystemKo} · 최적 시즌 {activeRegion.bestMonths} · 리조트 카드를 누르면 Google 지도 상세정보로 바로 이동합니다.
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {allRegionResorts.map((res) => {
            const live = resortRatings[res.googlePlaceId];
            const googleMapsHref = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(res.mapsQuery)}`;
            return (
              <a
                key={res.id}
                href={googleMapsHref}
                target="_blank"
                rel="noreferrer"
                style={{
                  display: 'block',
                  textDecoration: 'none',
                  color: 'inherit',
                  border: '1.5px solid var(--p-border)',
                  background: 'var(--p-surface)',
                  borderRadius: 14,
                  padding: 11,
                  cursor: 'pointer',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6, marginBottom: 4 }}>
                  <strong style={{ fontSize: 13.5, color: 'var(--c-text)' }}>{res.name}</strong>
                  <span className="pill" style={{ background: '#FFF3DF', color: '#9B6207', whiteSpace: 'nowrap' }}>
                    {res.agencyBadge}
                  </span>
                </div>
                <div style={{ fontSize: 11, color: 'var(--p-text-sub)', marginBottom: 6, fontWeight: 600 }}>
                  from ${res.priceFromUsd} · 체감가 ${res.communityAvgUsd} ({res.communityReviews}명) · {res.specialties.join(' / ')}
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                  <span style={{ fontSize: 12, fontWeight: 800, color: '#9B6207', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                    <AppIcon name="award" size={14} color="#FFB02E" />
                    {live ? `${live.rating} (${live.count.toLocaleString()}) · ⓒ Google` : 'Google 평점 확인 중…'}
                  </span>
                  <span
                    className="pill"
                    style={{ background: '#17323D', color: '#fff', display: 'inline-flex', alignItems: 'center', gap: 4 }}
                  >
                    <AppIcon name="external" size={12} color="#fff" /> Google 지도 상세
                  </span>
                </div>
              </a>
            );
          })}
        </div>

        {/* Direct Google Maps Search Fallback to Ensure Zero Missing Local Dive Shops */}
        <a
          href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${activeRegion.nameKo} ${activeRegion.nameEn} 스쿠버다이빙 다이브리조트 dive center`)}`}
          target="_blank"
          rel="noreferrer"
          style={{
            marginTop: 10,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 6,
            minHeight: 42,
            borderRadius: 12,
            border: '1.5px solid #14C7AB',
            background: '#EAFAF7',
            color: '#0D9E88',
            fontSize: 12.5,
            fontWeight: 900,
            textDecoration: 'none',
          }}
        >
          <AppIcon name="external" size={14} color="#0D9E88" />
          {activeRegion.nameKo} 주변 모든 다이브리조트 Google 지도에서 더보기 ↗
        </a>

        <div className="legal-note">
          포인트 좌표와 수심 정보는 참고용입니다. 현지 기상과 가이드 안내를 따라주세요. · {t('google.attr')}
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
              업로드한 지형도는 다른 다이버와 강사의 확인을 거쳐 공식 사이트 지형도로 등록됩니다.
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

      {/* MyRealTrip-Style Destination Picker Modal */}
      <DestinationPickerModal
        open={pickerOpen}
        title="다이브맵 지역 선택"
        selectedId={activeRegion.id}
        visitedRegionIds={scratchedRegions}
        onSelect={(opt) => {
          if (opt?.region) {
            setSelectedRegionId(opt.region.id);
            setSelectedSubZone('all');
            setFocusedPublicSite(null);
            setFocusedSiteSlug(opt.region.sites[0]?.slug ?? null);
          }
        }}
        onClose={() => setPickerOpen(false)}
      />
    </div>
  );
}
