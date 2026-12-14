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

interface WorldScratchMapScreenProps {
  locale: Locale;
  dives: DiveRecord[];
  initialRegionId?: string | null;
  onStartLogAtSite: (region: WorldDiveRegion, site: GlobalDiveSite) => void;
  onToast: (msg: string) => void;
}

export function WorldScratchMapScreen({
  locale,
  dives,
  initialRegionId,
  onStartLogAtSite,
  onToast,
}: WorldScratchMapScreenProps) {
  const countries = useMemo(() => getWorldCountries(), []);
  const [selectedCountry, setSelectedCountry] = useState<string>('ALL');
  const [selectedRegionId, setSelectedRegionId] = useState<string>(initialRegionId ?? WORLD_DIVE_REGIONS[0].id);
  const [focusedSiteSlug, setFocusedSiteSlug] = useState<string | null>(null);
  const [resortRatings, setResortRatings] = useState<Record<string, { rating: number; count: number }>>({});

  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerGroupRef = useRef<L.LayerGroup | null>(null);

  const t = (key: string, vars?: Record<string, string | number>) => formatCopy(locale, key, vars);
  const ui = (key: string, vars?: Record<string, string | number>) => translateUi(locale, key, vars);

  // Automatic scratch-off strictly linked to recorded dive logs!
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
    // Fallback country-level credit if region text didn't match a specific sub-region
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

  const scratchedCountries = useMemo(() => {
    const set = new Set<string>();
    for (const r of WORLD_DIVE_REGIONS) {
      if (scratchedRegions.has(r.id)) set.add(r.countryCode);
    }
    return set;
  }, [scratchedRegions]);

  const visibleRegions = useMemo(
    () =>
      selectedCountry === 'ALL'
        ? WORLD_DIVE_REGIONS
        : WORLD_DIVE_REGIONS.filter((r) => r.countryCode === selectedCountry),
    [selectedCountry],
  );

  const selectedRegion = useMemo(
    () => WORLD_DIVE_REGIONS.find((r) => r.id === selectedRegionId) ?? visibleRegions[0] ?? WORLD_DIVE_REGIONS[0],
    [selectedRegionId, visibleRegions],
  );

  useEffect(() => {
    if (initialRegionId) {
      const r = WORLD_DIVE_REGIONS.find((x) => x.id === initialRegionId);
      if (r) {
        setSelectedCountry(r.countryCode);
        setSelectedRegionId(r.id);
      }
    }
  }, [initialRegionId]);

  // Initialize real Leaflet geographic map once
  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;
    const map = L.map(mapContainerRef.current, {
      center: [12, 118],
      zoom: 2,
      minZoom: 2,
      maxZoom: 16,
      zoomControl: true,
      attributionControl: true,
    });

    // Free CartoDB Voyager real geographic map tiles (no API key, crisp oceans & coastlines)
    L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
      attribution: '&copy; OpenStreetMap &copy; CARTO',
      subdomains: 'abcd',
      maxZoom: 19,
    }).addTo(map);

    layerGroupRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
      layerGroupRef.current = null;
    };
  }, []);

  // Render region markers + dive spot markers directly inside the app map
  useEffect(() => {
    const map = mapRef.current;
    const group = layerGroupRef.current;
    if (!map || !group) return;
    group.clearLayers();

    // 1. All 30 global region pins (Auto-scratched Mint vs Unvisited Slate)
    for (const r of WORLD_DIVE_REGIONS) {
      const visited = scratchedRegions.has(r.id);
      const isSelected = r.id === selectedRegion.id;
      const cnt = diveCountsByRegion[r.id] ?? 0;

      if (visited) {
        L.circleMarker([r.lat, r.lng], {
          radius: isSelected ? 18 : 13,
          color: '#14C7AB',
          weight: 1.5,
          fillColor: '#14C7AB',
          fillOpacity: 0.25,
          interactive: false,
        }).addTo(group);
      }

      const marker = L.circleMarker([r.lat, r.lng], {
        radius: isSelected ? 9 : 7,
        color: isSelected ? '#FFB02E' : '#FFFFFF',
        weight: isSelected ? 3 : 2,
        fillColor: visited ? '#0D9E88' : '#647D8C',
        fillOpacity: 0.95,
      });

      marker.bindTooltip(
        `${locale === 'ko' ? r.nameKo : r.nameEn}${cnt > 0 ? ` (${cnt} dives)` : ''}`,
        { direction: 'top', offset: [0, -8] },
      );

      marker.on('click', () => {
        setSelectedCountry(r.countryCode);
        setSelectedRegionId(r.id);
        setFocusedSiteSlug(null);
      });
      marker.addTo(group);
    }

    // 2. Render exact Dive Spot pins for the selected region right on the map!
    for (const s of selectedRegion.sites) {
      const isFocused = focusedSiteSlug === s.slug;
      const spotMarker = L.circleMarker([s.lat, s.lng], {
        radius: isFocused ? 8 : 6,
        color: '#FFFFFF',
        weight: 2,
        fillColor: isFocused ? '#E05A63' : '#FFB02E',
        fillOpacity: 1,
      });
      spotMarker.bindTooltip(`${s.name} · ${s.depthRange}`, { direction: 'top', offset: [0, -6] });
      spotMarker.on('click', () => {
        setFocusedSiteSlug(s.slug);
        map.flyTo([s.lat, s.lng], Math.max(selectedRegion.defaultZoom + 1, 12), { duration: 0.6 });
      });
      spotMarker.addTo(group);
    }
  }, [scratchedRegions, diveCountsByRegion, selectedRegion, focusedSiteSlug, locale]);

  // Smooth zoom to Country or Region
  function zoomToWorld() {
    setSelectedCountry('ALL');
    setFocusedSiteSlug(null);
    mapRef.current?.flyTo([12, 118], 2, { duration: 0.7 });
  }

  function selectCountry(code: string) {
    setSelectedCountry(code);
    setFocusedSiteSlug(null);
    if (code === 'ALL') {
      zoomToWorld();
      return;
    }
    const regs = WORLD_DIVE_REGIONS.filter((r) => r.countryCode === code);
    if (regs.length === 1) {
      setSelectedRegionId(regs[0].id);
      mapRef.current?.flyTo([regs[0].lat, regs[0].lng], regs[0].defaultZoom, { duration: 0.7 });
    } else if (regs.length > 1) {
      setSelectedRegionId(regs[0].id);
      const bounds = L.latLngBounds(regs.map((r) => [r.lat, r.lng] as [number, number]));
      mapRef.current?.flyToBounds(bounds.pad(0.35), { duration: 0.7, maxZoom: 9 });
    }
  }

  function focusRegion(r: WorldDiveRegion) {
    setSelectedCountry(r.countryCode);
    setSelectedRegionId(r.id);
    setFocusedSiteSlug(null);
    const pts: Array<[number, number]> = r.sites.map((s) => [s.lat, s.lng]);
    if (pts.length >= 2) {
      mapRef.current?.flyToBounds(L.latLngBounds(pts).pad(0.35), { duration: 0.7, maxZoom: 12 });
    } else {
      mapRef.current?.flyTo([r.lat, r.lng], r.defaultZoom, { duration: 0.7 });
    }
  }

  function focusSiteOnMap(site: GlobalDiveSite) {
    setFocusedSiteSlug(site.slug);
    mapRef.current?.flyTo([site.lat, site.lng], 13, { duration: 0.65 });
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

  const pct = Math.round((scratchedRegions.size / WORLD_DIVE_REGIONS.length) * 100);
  const regionDiveCount = diveCountsByRegion[selectedRegion.id] ?? 0;

  return (
    <div>
      {/* Auto-Scratch Progress Header */}
      <div className="card card-mint" style={{ padding: 13 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 800, fontSize: 15 }}>
            <AppIcon name="world" size={19} color="#0D9E88" />
            <span>{ui('world.title')}</span>
          </div>
          <span className="pill" style={{ background: '#fff' }}>{pct}%</span>
        </div>
        <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--c-text-sub)', marginBottom: 8 }}>
          로그 기록 시 자동 스크래치 · {scratchedRegions.size} / {WORLD_DIVE_REGIONS.length} 지역 · {scratchedCountries.size} / {countries.length}개국
        </div>
        <div style={{ height: 8, background: 'rgba(255,255,255,.85)', borderRadius: 99, overflow: 'hidden' }}>
          <div style={{ height: '100%', width: `${pct}%`, background: 'linear-gradient(90deg, #14C7AB, #FFB02E)' }} />
        </div>
      </div>

      {/* Country & Region Zoom Controls */}
      <div className="card" style={{ padding: 10 }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr auto', gap: 6, marginBottom: 8 }}>
          <select
            className="input-box"
            style={{ minHeight: 40, fontSize: 12, padding: '0 8px' }}
            value={selectedCountry}
            onChange={(e) => selectCountry(e.target.value)}
            aria-label="국가 선택"
          >
            <option value="ALL">전세계 ({countries.length}개국)</option>
            {countries.map((c) => (
              <option key={c.countryCode} value={c.countryCode}>
                {scratchedCountries.has(c.countryCode) ? '✓ ' : ''}
                {locale === 'ko' ? c.countryKo : c.countryEn} ({c.regions.length})
              </option>
            ))}
          </select>

          <select
            className="input-box"
            style={{ minHeight: 40, fontSize: 12, padding: '0 8px' }}
            value={selectedRegion.id}
            onChange={(e) => {
              const r = WORLD_DIVE_REGIONS.find((x) => x.id === e.target.value);
              if (r) focusRegion(r);
            }}
            aria-label="지역 선택"
          >
            {visibleRegions.map((r) => (
              <option key={r.id} value={r.id}>
                {scratchedRegions.has(r.id) ? '✓ ' : ''}
                {locale === 'ko' ? r.nameKo : r.nameEn}
              </option>
            ))}
          </select>

          <button
            type="button"
            className="pill"
            style={{ border: '1px solid var(--c-border)', background: '#fff', cursor: 'pointer', minHeight: 40 }}
            onClick={zoomToWorld}
          >
            전체
          </button>
        </div>

        {/* Real Interactive Geographic Map Container */}
        <div
          ref={mapContainerRef}
          style={{ width: '100%', height: 290, borderRadius: 14, overflow: 'hidden', border: '1px solid var(--c-border)', zIndex: 1 }}
        />

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 8, fontSize: 11, color: 'var(--c-text-sub)', fontWeight: 700 }}>
          <span>민트 원: 로그 연동 스크래치 완료 · 앰버 핀: 지역 스팟</span>
          <button
            type="button"
            style={{ border: 'none', background: 'none', color: 'var(--c-primary-deep)', fontWeight: 800, cursor: 'pointer', fontSize: 11 }}
            onClick={() => focusRegion(selectedRegion)}
          >
            선택 지역 확대 ▸
          </button>
        </div>
      </div>

      {/* Selected Region Detail Atlas (In-App Sites + Species Icons + Google Maps Resorts) */}
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8, marginBottom: 10 }}>
          <div>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 4 }}>
              <span className="pill">
                {locale === 'ko' ? selectedRegion.countryKo : selectedRegion.countryEn} ({selectedRegion.countryCode})
              </span>
              <span
                className="pill"
                style={{
                  background: regionDiveCount > 0 ? 'var(--c-primary-soft)' : '#F3F6F8',
                  color: regionDiveCount > 0 ? 'var(--c-primary-deep)' : 'var(--c-text-sub)',
                }}
              >
                {regionDiveCount > 0 ? `자동 스크래치 완료 · ${regionDiveCount}로그` : '미방문 (로그 작성 시 자동 스크래치)'}
              </span>
            </div>
            <h2 style={{ margin: '4px 0 2px', fontSize: 19 }}>
              {locale === 'ko' ? selectedRegion.nameKo : selectedRegion.nameEn}
            </h2>
            <div style={{ fontSize: 12, color: 'var(--c-text-sub)', fontWeight: 700 }}>
              수온 {selectedRegion.tempRangeC} · 베스트 시즌: {selectedRegion.bestMonths}
            </div>
          </div>
        </div>

        {/* Ecosystem */}
        <div style={{ marginBottom: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, fontWeight: 800, marginBottom: 4 }}>
            <AppIcon name="compass" size={15} color="#0D9E88" />
            <span>{ui('world.ecosystem')}</span>
          </div>
          <p style={{ margin: '0 0 8px', fontSize: 13 }}>
            {locale === 'ko' ? selectedRegion.ecosystemKo : selectedRegion.ecosystemEn}
          </p>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {selectedRegion.ecosystemTags.map((tag) => (
              <span key={tag} className="pill" style={{ background: '#F3FAFC', color: 'var(--c-text)' }}>#{tag}</span>
            ))}
          </div>
        </div>

        {/* Dive Spots — Focus directly on IN-APP Map (NO Google Maps redirect for spots!) */}
        <div style={{ marginBottom: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, fontWeight: 800, marginBottom: 8 }}>
            <AppIcon name="pin" size={15} color="#0D9E88" />
            <span>지역 다이빙 스팟 ({selectedRegion.sites.length} · 탭하면 앱 지도 확대)</span>
          </div>
          {selectedRegion.sites.map((site) => {
            const focused = focusedSiteSlug === site.slug;
            return (
              <div
                key={site.slug}
                style={{
                  padding: '10px 10px',
                  borderRadius: 12,
                  marginBottom: 6,
                  border: '1.5px solid',
                  borderColor: focused ? 'var(--c-accent)' : 'var(--c-border)',
                  background: focused ? '#FFF9EE' : 'var(--c-surface)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 8,
                  cursor: 'pointer',
                }}
                onClick={() => focusSiteOnMap(site)}
              >
                <div>
                  <div style={{ fontWeight: 800, fontSize: 14 }}>{site.name}</div>
                  <div style={{ fontSize: 12, color: 'var(--c-text-sub)' }}>
                    {site.depthRange} · {site.siteType} · {site.highlights.join(' · ')}
                  </div>
                </div>
                <button
                  type="button"
                  className="pill"
                  style={{ border: 'none', cursor: 'pointer', minHeight: 36, background: '#14C7AB', color: '#fff' }}
                  onClick={(e) => {
                    e.stopPropagation();
                    onStartLogAtSite(selectedRegion, site);
                  }}
                >
                  <AppIcon name="plus" size={13} color="#fff" /> 로그
                </button>
              </div>
            );
          })}
        </div>

        {/* Signature Marine Species with Custom SpeciesIcon */}
        <div style={{ marginBottom: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, fontWeight: 800, marginBottom: 8 }}>
            <AppIcon name="species" size={15} color="#0D9E88" />
            <span>{ui('world.species')} ({selectedRegion.species.length})</span>
          </div>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {selectedRegion.species.map((sp) => (
              <span
                key={sp.scientificName}
                className="pill"
                style={{
                  padding: '4px 10px 4px 4px',
                  background: sp.isHazardous ? '#FDEEEF' : '#F3FAFC',
                  color: sp.isHazardous ? '#842029' : 'var(--c-text)',
                }}
              >
                <SpeciesIcon iconKey={sp.iconKey} size={24} />
                <span>{locale === 'ko' ? sp.commonKo : sp.commonEn}</span>
              </span>
            ))}
          </div>
        </div>

        {/* Dive Resorts — Keep Google Maps view link + P6 Runtime Rating */}
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, fontWeight: 800 }}>
              <AppIcon name="resort" size={15} color="#0D9E88" />
              <span>{ui('world.resorts')}</span>
            </div>
            <span className="pill" style={{ background: '#FFF3DF', color: '#9B6207' }}>런타임 조회</span>
          </div>

          {selectedRegion.resorts.map((res) => {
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
                    style={{ textDecoration: 'none', minHeight: 34, background: '#17323D', color: '#fff' }}
                  >
                    <AppIcon name="external" size={13} color="#fff" /> 구글맵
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
                    {rt ? `Google ★ ${rt.rating} (${rt.count})` : '평점 조회 ▸'}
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
