export interface OpenSpeciesItem {
  id: number;
  scientificName: string;
  commonKo: string;
  commonEn: string;
  iconicTaxon: string;
  observationsCount: number;
  minDepthM?: number | null;
  maxDepthM?: number | null;
  photoUrl: string;
  attribution: string;
  wikipediaUrl: string | null;
}

export interface OpenPhotoResult {
  photoUrl: string | null;
  attribution?: string;
  summary?: string;
  wikipediaUrl?: string | null;
  source?: string;
}

export interface OsmDiveSiteItem {
  id: string;
  name: string;
  lat: number;
  lng: number;
  depth: string | null;
  entry: string;
  website: string | null;
}

export interface OsmDiveShopItem {
  id: string;
  name: string;
  lat: number;
  lng: number;
  agencyBadge: string;
  website: string | null;
}

const PHOTO_CACHE_KEY = 'divebook_open_photo_cache_v2';
const memPhotoCache = new Map<string, OpenPhotoResult>();

function loadPhotoCache(): Record<string, OpenPhotoResult> {
  try {
    const raw = localStorage.getItem(PHOTO_CACHE_KEY);
    return raw ? (JSON.parse(raw) as Record<string, OpenPhotoResult>) : {};
  } catch {
    return {};
  }
}

function savePhotoCache(key: string, val: OpenPhotoResult) {
  memPhotoCache.set(key, val);
  try {
    const all = loadPhotoCache();
    const keys = Object.keys(all);
    if (keys.length > 360) {
      delete all[keys[0]];
    }
    all[key] = val;
    localStorage.setItem(PHOTO_CACHE_KEY, JSON.stringify(all));
  } catch {}
}

export async function fetchOpenSpeciesCatalog(params: {
  q?: string;
  group?: string;
  page?: number;
  locale?: string;
}): Promise<{ items: OpenSpeciesItem[]; total: number; source: string }> {
  const qs = new URLSearchParams();
  if (params.q) qs.set('q', params.q);
  if (params.group) qs.set('group', params.group);
  qs.set('page', String(params.page ?? 1));
  qs.set('locale', params.locale ?? 'ko');

  try {
    const res = await fetch(`/api/atlas/species?${qs.toString()}`);
    if (res.ok) {
      const data = (await res.json()) as { items?: OpenSpeciesItem[]; total?: number; source?: string };
      if (data.items && data.items.length > 0) {
        return {
          items: data.items,
          total: data.total ?? data.items.length,
          source: data.source ?? 'iNaturalist Public API (CC)',
        };
      }
    }
  } catch {
    // fallback below
  }

  // Direct CORS-enabled iNaturalist fallback for local preview without Worker
  try {
    const direct = new URL('https://api.inaturalist.org/v1/taxa');
    direct.searchParams.set('is_active', 'true');
    direct.searchParams.set('rank', 'species');
    direct.searchParams.set('per_page', '24');
    direct.searchParams.set('page', String(params.page ?? 1));
    direct.searchParams.set('locale', params.locale ?? 'ko');
    if (params.q) direct.searchParams.set('q', params.q);
    else {
      const fallbackMap: Record<string, string> = {
        cetaceans: '152870,46308',
        macro: '47113',
        shark: '47273',
        ray: '47273',
        fish: '47178',
        coral: '47534',
        cephalopod: '47459',
        turtle: '39532',
      };
      direct.searchParams.set('taxon_id', fallbackMap[params.group ?? 'all'] ?? '47273,47178,39532,47459,47113,152870');
    }

    const res = await fetch(direct.toString());
    if (res.ok) {
      const d = (await res.json()) as {
        total_results?: number;
        results?: Array<{
          id: number;
          name: string;
          preferred_common_name?: string;
          english_common_name?: string;
          iconic_taxon_name?: string;
          observations_count?: number;
          wikipedia_url?: string;
          default_photo?: { medium_url?: string; square_url?: string; attribution?: string };
        }>;
      };
      const items = (d.results ?? [])
        .filter((r) => Boolean(r.default_photo?.medium_url))
        .map((r) => ({
          id: r.id,
          scientificName: r.name,
          commonKo: r.preferred_common_name || r.english_common_name || r.name,
          commonEn: r.english_common_name || r.preferred_common_name || r.name,
          iconicTaxon: r.iconic_taxon_name ?? 'Marine',
          observationsCount: r.observations_count ?? 0,
          photoUrl: r.default_photo?.medium_url || '',
          attribution: r.default_photo?.attribution || 'iNaturalist (CC)',
          wikipediaUrl: r.wikipedia_url || null,
        }));
      return { items, total: d.total_results ?? items.length, source: 'iNaturalist Public API (CC)' };
    }
  } catch {}

  return { items: [], total: 0, source: '오프라인 내장 도감' };
}

export async function fetchOpenPhoto(kind: 'species' | 'site', query: string): Promise<OpenPhotoResult> {
  const key = `${kind}:${query.toLowerCase()}`;
  if (memPhotoCache.has(key)) return memPhotoCache.get(key)!;
  const stored = loadPhotoCache()[key];
  if (stored) {
    memPhotoCache.set(key, stored);
    return stored;
  }

  try {
    const res = await fetch(`/api/atlas/photo?kind=${kind}&q=${encodeURIComponent(query)}`);
    if (res.ok) {
      const data = (await res.json()) as OpenPhotoResult;
      if (data.photoUrl) {
        savePhotoCache(key, data);
        return data;
      }
    }
  } catch {}

  // Direct verified species fallback when running without Worker
  if (kind === 'species') {
    try {
      const qLower = query.trim().toLowerCase();
      const qGenus = qLower.split(/\s+/)[0] ?? '';
      const res = await fetch(`https://api.inaturalist.org/v1/taxa?q=${encodeURIComponent(query)}&per_page=5&is_active=true`);
      if (res.ok) {
        const d = (await res.json()) as {
          results?: Array<{ name?: string; iconic_taxon_name?: string; default_photo?: { medium_url?: string; attribution?: string }; wikipedia_url?: string }>;
        };
        const match = (d.results ?? []).find(
          (item) =>
            item.default_photo?.medium_url &&
            item.name &&
            (item.name.toLowerCase() === qLower || (qGenus.length >= 4 && item.name.toLowerCase().startsWith(`${qGenus} `))),
        );
        if (match?.default_photo?.medium_url) {
          const out: OpenPhotoResult = {
            photoUrl: match.default_photo.medium_url,
            attribution: match.default_photo.attribution || 'iNaturalist (CC)',
            wikipediaUrl: match.wikipedia_url || null,
          };
          savePhotoCache(key, out);
          return out;
        }
      }
    } catch {}
  }

  return { photoUrl: null };
}

export async function fetchOsmDiveSitesNearby(
  lat: number,
  lng: number,
  radiusM = 75000,
): Promise<{ sites: OsmDiveSiteItem[]; shops: OsmDiveShopItem[]; source: string }> {
  try {
    const res = await fetch(`/api/atlas/osm-sites?lat=${lat}&lng=${lng}&radiusM=${radiusM}`);
    if (res.ok) {
      const data = (await res.json()) as { sites?: OsmDiveSiteItem[]; shops?: OsmDiveShopItem[]; source?: string };
      return {
        sites: data.sites ?? [],
        shops: data.shops ?? [],
        source: data.source ?? 'OpenStreetMap (ODbL)',
      };
    }
  } catch {}
  return { sites: [], shops: [], source: 'OpenStreetMap (오프라인)' };
}
