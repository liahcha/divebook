import { describe, expect, it } from 'vitest';
import {
  applySafeXp,
  BADGES_CATALOG,
  BUBU_COSMETIC_SHOP,
  BUBU_XP_ACTIVITIES,
  computeBubuLevelProgress,
  computeExitTime,
  computeNitroxModM,
  computeSacRateLMin,
  DEFAULT_FREEDIVE_GOALS,
  DEV_ACCOUNTS,
  DIVE_AGENCIES_BY_TRACK,
  evaluateNewBadges,
  FREEDIVE_COMPETITIONS,
  generateDevDiverDives,
  generateDevStamps,
  getAllBookSpecies,
  getAllThemedMarineBooks,
  getAllUniqueSpecies,
  getLiveaboardsForRegion,
  getPlanEntitlements,
  getWorldCountries,
  GLOBAL_LIVEABOARDS,
  MARINE_GUIDE_BOOKS,
  SEED_COMMUNITY_CONTRIBUTIONS,
  SEED_COMPANION_PROFILES,
  SEED_TOGETHER_POSTS,
  SUBSCRIPTION_PLAN_TIERS,
  translateUi,
  validateStampIssue,
  WORLD_DIVE_REGIONS,
  WORLD_LANGUAGES,
} from '../src';

describe('P3 Safety-Neutral XP Guard', () => {
  it('allows whitelisted XP kinds', () => {
    expect(applySafeXp(100, 10, 'log_save')).toEqual({ ok: true, xp: 110 });
    expect(applySafeXp(100, 25, 'instructor_stamp')).toEqual({ ok: true, xp: 125 });
  });

  it('blocks non-whitelisted unsafe XP kinds', () => {
    expect(applySafeXp(100, 50, 'depth_rank')).toEqual({ ok: false, xp: 100 });
    expect(applySafeXp(100, 50, 'daily_dive_streak')).toEqual({ ok: false, xp: 100 });
  });
});

describe('R1~R10 Stamp Issuance Validator', () => {
  const now = Date.now();
  const baseCtx = {
    dive: { id: 'd1', timestampMs: now - 3_600_000, lat: -8.80216, lng: 115.54431 },
    issuer: { id: 'inst1', instructorVerified: true, approvedAtMs: now - 30 * 86_400_000 },
    recipientId: 'diver1',
    method: 'qr' as const,
    nowMs: now,
    issuerGeo: { lat: -8.80216, lng: 115.54431 },
    existingStamps: [],
    recentIssues: { last24h: 5, last1h: 2 },
  };

  it('passes valid QR stamp', () => {
    expect(validateStampIssue(baseCtx)).toEqual({ ok: true, fraudScore: 0 });
  });

  it('rejects unverified instructor (DJ-STAMP-403)', () => {
    const res = validateStampIssue({ ...baseCtx, issuer: { ...baseCtx.issuer, instructorVerified: false } });
    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.code).toBe('DJ-STAMP-403');
  });

  it('rejects duplicate dive+issuer (DJ-STAMP-409)', () => {
    const res = validateStampIssue({
      ...baseCtx,
      existingStamps: [{ diveId: 'd1', issuerId: 'inst1', state: 'issued' }],
    });
    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.code).toBe('DJ-STAMP-409');
  });

  it('rejects >72h dive (DJ-STAMP-410)', () => {
    const res = validateStampIssue({ ...baseCtx, dive: { ...baseCtx.dive, timestampMs: now - 80 * 3_600_000 } });
    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.code).toBe('DJ-STAMP-410');
  });

  it('rejects geofence >50km on request method (DJ-STAMP-412)', () => {
    const res = validateStampIssue({
      ...baseCtx,
      method: 'request',
      issuerGeo: { lat: 37.5665, lng: 126.978 },
    });
    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.code).toBe('DJ-STAMP-412');
  });

  it('rejects rate limit exceeded (DJ-STAMP-429)', () => {
    const res = validateStampIssue({ ...baseCtx, recentIssues: { last24h: 60, last1h: 25 } });
    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.code).toBe('DJ-STAMP-429');
  });

  it('holds high fraud score >= 70 (DJ-STAMP-451)', () => {
    const res = validateStampIssue({
      ...baseCtx,
      pairHistory: { mutualLast7d: 4 },
      fraudSignals: { accountAgeDays: 1, logCompleteness: 0.1, locationMismatch: true, networkDup: true },
    });
    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.code).toBe('DJ-STAMP-451');
  });
});

describe('Badge Rule Engine', () => {
  it('unlocks big5_manta when Reef manta ray is recorded', () => {
    const earned = evaluateNewBadges(
      {
        dive_count: 1, site_count: 1, country_count: 1, trip_count: 1,
        species_seen: ['Reef manta ray'], distinct_species: 1,
        story_count: 1, photo_count: 1, video_count: 0,
        stamp_count: 1, distinct_stamp_issuers: 1, distinct_stamp_countries: 1,
        max_same_issuer_count: 1, buddy_stamp_count: 0, shop_stamp_count: 0,
        friend_count: 0, invite_count: 0, cleanup_count: 0, quiz_streak: 0, log_streak_weeks: 1,
      },
      new Set(['first_dive']),
    );
    expect(earned.map((b) => b.code)).toContain('big5_manta');
    expect(earned.map((b) => b.code)).toContain('stamp_first');
  });
});

describe('Dev Accounts & 150-Log Seed Dataset', () => {
  it('provides diver and verified instructor dev profiles', () => {
    expect(DEV_ACCOUNTS.diver.role).toBe('diver');
    expect(DEV_ACCOUNTS.instructor.role).toBe('instructor');
    expect(DEV_ACCOUNTS.instructor.instructorVerified).toBe(true);
  });

  it('generates exactly 150 dives (100 scuba + 50 freedive), linked buddies, and 17 stamps including instructor + resort shop stamps', () => {
    const dives = generateDevDiverDives();
    const scuba = dives.filter((d) => d.mode === 'scuba');
    const freedive = dives.filter((d) => d.mode === 'freedive');
    const soloFreedive = freedive.filter((d) => !d.buddyPresent);
    const stamps = generateDevStamps(dives);

    expect(dives).toHaveLength(150);
    expect(scuba).toHaveLength(100);
    expect(freedive).toHaveLength(50);
    expect(soloFreedive.length).toBeGreaterThanOrEqual(2);
    expect(dives[0].buddies?.length).toBeGreaterThanOrEqual(2);
    expect(dives[0].buddies?.[0].linkedDiveSummary?.note).toBeTruthy();
    expect(stamps).toHaveLength(17);
    expect(stamps.some((s) => s.state === 'revoked')).toBe(true);
    expect(stamps.some((s) => s.type === 'shop' && s.diveId === 'd149')).toBe(true);
  });

  it('computes Bubu level, evolution stage, 5 XP quests, cosmetic catalog, and 8 multi-book marine guides safely', () => {
    const p1 = computeBubuLevelProgress(0);
    expect(p1.level).toBe(1);
    expect(p1.stage).toBe(1);
    const p4 = computeBubuLevelProgress(4820);
    expect(p4.level).toBe(33);
    expect(p4.stage).toBe(4);
    const p5 = computeBubuLevelProgress(7000);
    expect(p5.stage).toBe(5);
    expect(BUBU_XP_ACTIVITIES).toHaveLength(5);
    expect(BUBU_COSMETIC_SHOP.length).toBeGreaterThanOrEqual(12);
    expect(MARINE_GUIDE_BOOKS.length).toBeGreaterThanOrEqual(10);
    expect(getAllBookSpecies().length).toBeGreaterThanOrEqual(300);
    const nudiBook = MARINE_GUIDE_BOOKS.find((b) => b.id === 'book-nudibranch')!;
    expect(nudiBook.species.length).toBeGreaterThanOrEqual(24);
  });
});

describe('Custom Badges & Tour/Gear Seed Integrity', () => {
  it('defines 39 badges including all 12 monthly seasonal badges, yearly, rare limited, and community badges', () => {
    expect(BADGES_CATALOG).toHaveLength(39);
    expect(BADGES_CATALOG.filter((b) => b.tier === 'limited').length).toBeGreaterThanOrEqual(3);
    expect(BADGES_CATALOG.filter((b) => b.tier === 'monthly')).toHaveLength(12);
    expect(BADGES_CATALOG.filter((b) => b.tier === 'yearly').length).toBeGreaterThanOrEqual(2);
    expect(BADGES_CATALOG.filter((b) => b.cat === 'community').length).toBeGreaterThanOrEqual(3);
    expect(getAllThemedMarineBooks().length).toBeGreaterThanOrEqual(14);
    expect(Object.keys(DIVE_AGENCIES_BY_TRACK)).toEqual(['recreational', 'technical', 'freedive']);
    expect(SEED_COMMUNITY_CONTRIBUTIONS.length).toBeGreaterThanOrEqual(4);
  });

  it('groups 150 dives into 6 tours with scuba gear, demo photos, diver avatar, and auto exitTime', () => {
    const dives = generateDevDiverDives();
    const tours = new Set(dives.map((d) => d.tourId));
    expect(tours.size).toBe(6);
    expect(DEV_ACCOUNTS.diver.avatarUrl).toBe('/demo/diver-avatar.webp');
    const photoDives = dives.filter((d) => Boolean(d.photoPreviewUrl));
    expect(photoDives).toHaveLength(6);
    const sampleScuba = dives.find((d) => d.mode === 'scuba')!;
    expect(sampleScuba.suit).toBeTruthy();
    expect(sampleScuba.gasMix).toBeTruthy();
    expect(sampleScuba.startBar).toBeGreaterThan(0);
    expect(sampleScuba.exitTime).toMatch(/^\d{2}:\d{2}$/);
  });
});

describe('World Dive Atlas, 16-Language i18n & Pro Scuba Utilities', () => {
  it('provides 25+ global dive regions across 18+ countries with sites, species icons, and resorts', () => {
    expect(WORLD_DIVE_REGIONS.length).toBeGreaterThanOrEqual(25);
    expect(getWorldCountries().length).toBeGreaterThanOrEqual(18);
    expect(getAllUniqueSpecies().length).toBeGreaterThanOrEqual(20);
    for (const r of WORLD_DIVE_REGIONS) {
      expect(r.sites.length).toBeGreaterThanOrEqual(2);
      expect(r.species.length).toBeGreaterThanOrEqual(3);
      expect(r.resorts.length).toBeGreaterThanOrEqual(1);
      for (const sp of r.species) {
        expect(sp.iconKey).toBeTruthy();
      }
    }
  });

  it('computes automatic exit time from entry time and dive duration including midnight rollover', () => {
    expect(computeExitTime('09:15', 47)).toBe('10:02');
    expect(computeExitTime('23:40', 40)).toBe('00:20');
  });

  it('supports 16 world languages with ko and en as primary', () => {
    expect(WORLD_LANGUAGES.length).toBeGreaterThanOrEqual(16);
    expect(WORLD_LANGUAGES.filter((l) => l.tier === 'primary').map((l) => l.code)).toEqual(['ko', 'en']);
  });

  it('computes informational SAC/RMV and Nitrox MOD accurately', () => {
    // 140 bar used * 12L = 1680L / (45min * 2.5 ATA at 15m avg) = 14.9 L/min
    expect(computeSacRateLMin({ startBar: 200, endBar: 60, tankLiters: 12, avgDepthM: 15, durationMin: 45 })).toBe(14.9);
    // EAN32 MOD at PO2 1.4 = ((1.4 / 0.32) - 1) * 10 = 33.8m
    expect(computeNitroxModM(32)).toBe(33.8);
  });
});

describe('Cetaceans Field Guide, Expanded Fish Atlas, Together Community & Freedive Hub', () => {
  it('provides dedicated Whales & Cetaceans book and 300+ unique curated marine species across 14+ themed books', () => {
    const books = getAllThemedMarineBooks();
    expect(books.length).toBeGreaterThanOrEqual(14);
    const cetaceans = books.find((b) => b.id === 'book-cetaceans');
    expect(cetaceans).toBeDefined();
    expect(cetaceans!.species.length).toBeGreaterThanOrEqual(14);
    expect(cetaceans!.species.some((s) => s.scientificName === 'Physeter macrocephalus')).toBe(true);
    expect(getAllBookSpecies().length).toBeGreaterThanOrEqual(300);
  });

  it('seeds Together community across companion profiles, lightning meetups with regions, and board', () => {
    expect(SEED_COMPANION_PROFILES.length).toBeGreaterThanOrEqual(6);
    expect(SEED_COMPANION_PROFILES.every((p) => p.bio.length > 10 && p.styleTags.length > 0)).toBe(true);
    expect(SEED_TOGETHER_POSTS.some((p) => p.category === 'lightning' && Boolean(p.regionId))).toBe(true);
    expect(SEED_TOGETHER_POSTS.some((p) => p.category === 'board')).toBe(true);
    expect(translateUi('ko', 'nav.feed')).toBe('로그북');
    expect(translateUi('ko', 'log.regional_species')).toBe('생물 도감');
  });

  it('provides domestic & international freediving competitions and safety-neutral training goals', () => {
    expect(FREEDIVE_COMPETITIONS.some((c) => c.scope === 'domestic')).toBe(true);
    expect(FREEDIVE_COMPETITIONS.some((c) => c.scope === 'international')).toBe(true);
    expect(FREEDIVE_COMPETITIONS.some((c) => c.venueType === 'pool')).toBe(true);
    expect(FREEDIVE_COMPETITIONS.some((c) => c.venueType === 'depth')).toBe(true);
    expect(DEFAULT_FREEDIVE_GOALS.length).toBeGreaterThanOrEqual(5);
  });

  it('provides 130+ global dive regions across 65+ countries with zero duplicate IDs, granular Jeju island points, liveaboards, and tour recruitments', () => {
    expect(WORLD_DIVE_REGIONS.length).toBeGreaterThanOrEqual(130);
    const uniqueIds = new Set(WORLD_DIVE_REGIONS.map((r) => r.id));
    expect(uniqueIds.size).toBe(WORLD_DIVE_REGIONS.length);
    expect(getWorldCountries().length).toBeGreaterThanOrEqual(65);

    const totalSites = WORLD_DIVE_REGIONS.reduce((sum, r) => sum + r.sites.length, 0);
    const totalResorts = WORLD_DIVE_REGIONS.reduce((sum, r) => sum + r.resorts.length, 0);
    expect(totalSites).toBeGreaterThanOrEqual(500);
    expect(totalResorts).toBeGreaterThanOrEqual(450);

    // Granular Jeju Island sub-zones & resorts check
    const jejuRegions = WORLD_DIVE_REGIONS.filter((r) => r.id.startsWith('jeju'));
    expect(jejuRegions.length).toBe(4);
    const jejuSites = jejuRegions.flatMap((r) => r.sites);
    const jejuResorts = jejuRegions.flatMap((r) => r.resorts);
    const jejuSubZones = new Set(jejuSites.map((s) => s.subZone).filter(Boolean));
    expect(jejuSites.length).toBeGreaterThanOrEqual(45);
    expect(jejuResorts.length).toBeGreaterThanOrEqual(28);
    expect(jejuSubZones.has('문섬')).toBe(true);
    expect(jejuSubZones.has('범섬')).toBe(true);
    expect(jejuSubZones.has('섶섬')).toBe(true);
    expect(jejuSubZones.has('형제섬')).toBe(true);
    expect(jejuSubZones.has('마라도')).toBe(true);
    expect(jejuSubZones.has('우도')).toBe(true);
    expect(jejuSubZones.has('비양도')).toBe(true);
    expect(jejuResorts.every((res) => res.mapsQuery.length > 3)).toBe(true);

    // Global Liveaboards check
    expect(GLOBAL_LIVEABOARDS.length).toBeGreaterThanOrEqual(24);
    expect(getLiveaboardsForRegion('similan-kohtao').length).toBeGreaterThanOrEqual(1);
    expect(getLiveaboardsForRegion('tubbataha').length).toBeGreaterThanOrEqual(1);
    expect(getLiveaboardsForRegion('raja-ampat').length).toBeGreaterThanOrEqual(1);
    expect(getLiveaboardsForRegion('palau').length).toBeGreaterThanOrEqual(1);

    // Enriched Tour Recruitment posts check (Dec Anilao 3N5D & Feb 2027 Similan Liveaboard)
    const tourPosts = SEED_TOGETHER_POSTS.filter((p) => p.category === 'lightning');
    expect(tourPosts.length).toBeGreaterThanOrEqual(15);
    expect(tourPosts.some((p) => p.regionId === 'anilao' && p.title.includes('3박 5일'))).toBe(true);
    expect(tourPosts.some((p) => p.regionId === 'similan-kohtao' && p.title.includes('시밀란'))).toBe(true);

    const twRegions = WORLD_DIVE_REGIONS.filter((r) => r.countryCode === 'TW');
    expect(twRegions.length).toBeGreaterThanOrEqual(4);
    expect(twRegions.every((r) => r.continent === 'Asia')).toBe(true);

    expect(SUBSCRIPTION_PLAN_TIERS.map((p) => p.tier)).toEqual(['free', 'openwater', 'advanced']);
    expect(getPlanEntitlements('free').canSyncDiveComputer).toBe(false);
    expect(getPlanEntitlements('openwater_monthly').canSyncDiveComputer).toBe(true);
    expect(getPlanEntitlements('openwater_annual').canUseTechnicalDecoLog).toBe(false);
    expect(getPlanEntitlements('advanced_annual').canUseTechnicalDecoLog).toBe(true);
    expect(DEV_ACCOUNTS.diver.subscriptionPlan).toBe('free');
    expect(DEV_ACCOUNTS.diver_openwater.subscriptionPlan).toBe('openwater_monthly');
    expect(DEV_ACCOUNTS.diver_advanced.subscriptionPlan).toBe('advanced_annual');
  });
});
