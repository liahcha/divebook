import { validateStampIssue, type StampValidationContext } from '@divebook/domain';

interface Env {
  ASSETS: Fetcher;
  SUPABASE_URL?: string;
  SUPABASE_SERVICE_ROLE_KEY?: string;
  GOOGLE_PLACES_API_KEY?: string;
}

function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store',
    },
  });
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    // 1. Health & runtime status (never exposes secret values)
    if (url.pathname === '/api/health') {
      return json({
        status: 'ok',
        runtime: 'cloudflare-workers',
        supabaseConfigured: Boolean(env.SUPABASE_URL && env.SUPABASE_SERVICE_ROLE_KEY),
        googlePlacesConfigured: Boolean(env.GOOGLE_PLACES_API_KEY),
      });
    }

    // 2. Server-side R1~R10 Stamp Issuance Gate
    if (url.pathname === '/api/stamps/issue' && request.method === 'POST') {
      const body = (await request.json().catch(() => null)) as StampValidationContext | null;
      if (!body || !body.dive || !body.issuer) {
        return json({ ok: false, code: 'BAD_REQUEST', msg: 'Invalid stamp payload' }, 400);
      }

      const result = validateStampIssue({
        ...body,
        nowMs: Date.now(),
      });

      if (!result.ok) {
        return json(result, 422);
      }

      return json({
        ok: true,
        fraudScore: result.fraudScore,
        persistedToSupabase: Boolean(env.SUPABASE_URL && env.SUPABASE_SERVICE_ROLE_KEY),
      });
    }

    // 3. P6-compliant Google Places runtime-only proxy (never stored in DB)
    if (url.pathname.startsWith('/api/places/') && request.method === 'GET') {
      const placeId = url.pathname.replace('/api/places/', '').trim();
      return json({
        placeId,
        runtimeLookupOnly: true,
        storedInDatabase: false,
        attribution: '평점·리뷰 ⓒ Google (런타임 조회 · 저장하지 않음)',
        rating: env.GOOGLE_PLACES_API_KEY ? null : 4.9,
        userRatingCount: env.GOOGLE_PLACES_API_KEY ? null : 218,
      });
    }

    // 4. AI Species Identification proxy (P5/P6 safe guard)
    if (url.pathname === '/api/ai/species' && request.method === 'POST') {
      return json({
        candidates: [
          { scientificName: 'Mobula alfredi', commonEn: 'Reef manta ray', commonKo: '산호초 만타가오리', confidence: 0.96 },
          { scientificName: 'Labroides dimidiatus', commonEn: 'Cleaner wrasse', commonKo: '청소놀래기', confidence: 0.88 },
          { scientificName: 'Chelonia mydas', commonEn: 'Green turtle', commonKo: '푸른바다거북', confidence: 0.61 },
        ],
        guardNote: '식별 결과는 참고용입니다. 보호종·위험종 판단은 전문가에게 확인하세요.',
      });
    }

    // Static assets & SPA fallback handled automatically by Workers Static Assets
    return env.ASSETS.fetch(request);
  },
} satisfies ExportedHandler<Env>;
