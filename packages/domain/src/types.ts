export type UserRole = 'diver' | 'instructor' | 'resort';
export type DiveMode = 'scuba' | 'technical' | 'freedive';
export type DiverTrack = 'recreational' | 'technical' | 'freedive';
export type SubscriptionTier = 'free' | 'openwater' | 'advanced';
export type BillingCycle = 'monthly' | 'annual';
export type SubscriptionPlan =
  | 'free'
  | 'openwater_monthly'
  | 'openwater_annual'
  | 'advanced_monthly'
  | 'advanced_annual';
export type TravelBudgetStyle = 'value' | 'balanced' | 'premium';
export type GenderType = 'female' | 'male' | 'private';
export type DrinkingStyle = 'none' | 'light' | 'moderate' | 'enjoy';
export type SmokingStyle = 'non_smoker' | 'vape' | 'smoker';
export type AppTheme = 'pastel' | 'paper' | 'dark';
export type Locale = string;
export type BubuExpression = 'idle' | 'happy' | 'celebrate' | 'sleep' | 'curious' | 'sad';
export type StampShape = 'circle' | 'square' | 'hexagon' | 'shield' | 'shell' | 'ribbon';
export type StampBorder = 'solid' | 'double' | 'dashed' | 'rope' | 'bubble';
export type StampInk = 'coral' | 'navy' | 'forest' | 'sunset' | 'aqua' | 'ink' | 'burgundy' | 'violet';
export type StampEmblem = 'manta' | 'turtle' | 'anchor' | 'fin' | 'mask' | 'bubble' | 'shark' | 'coral';
export type FreediveDiscipline = 'CWT' | 'CWTB' | 'CNF' | 'FIM' | 'STA' | 'DYN' | 'DYNB' | 'DNF';
export type DiveComputerBrand = 'perdix' | 'suunto' | 'garmin' | 'none';
export type GasMixType = 'AIR' | 'EAN32' | 'EAN36' | 'EAN50' | 'TRIMIX' | 'CUSTOM';
export type EntryType = 'boat' | 'shore' | 'drift' | 'liveaboard';
export type WaterType = 'salt' | 'fresh' | 'cave' | 'wreck';
export type BuoyancyFeel = 'neutral' | 'light' | 'heavy';
export type TechConfigType = 'backmount_twin' | 'sidemount' | 'ccr';
export type EqualizationType = 'frenzel' | 'mouthfill' | 'valsalva' | 'hands_free';

export interface DiverLicense {
  id: string;
  track: DiverTrack;
  agency: string;
  level: string;
  certNumber?: string;
  isInstructorLevel?: boolean;
}

export interface CommunityContribution {
  id: string;
  kind: 'site_map' | 'species_photo';
  targetId: string;
  targetName: string;
  regionName?: string;
  authorId: string;
  authorName: string;
  authorHandle: string;
  authorIsPro?: boolean;
  imageUrl: string;
  note: string;
  depthNote?: string;
  approvals: string[];
  rejections: string[];
  weightedScore: number;
  status: 'pending' | 'verified' | 'rejected';
  createdAtMs: number;
}

export interface BuddyTag {
  handle: string;
  displayName: string;
  agency?: string;
  level?: string;
  linkedDiveId?: string;
  linkedDiveSummary?: {
    diveNum: number;
    depthM: number;
    durationMin: number;
    note: string;
    species: string[];
    photoPreviewUrl?: string;
    stampedBy?: string;
  };
}

export interface BubuCosmetics {
  head: 'none' | 'beanie' | 'crown' | 'straw_hat';
  face: 'none' | 'mask' | 'sunglasses' | 'snorkel';
  back: 'none' | 'tank' | 'shell_pack' | 'camera';
  aura: 'none' | 'bubbles' | 'stars' | 'plankton';
}

export interface GearAndGasDefaults {
  suit: string;
  weightKg: number;
  tank: string;
  gasMix: GasMixType;
  o2Pct: number;
  entryType: EntryType;
  startBar: number;
  endBar: number;
  safetyStop: boolean;
}

export interface DiveComputerConfig {
  brand: DiveComputerBrand;
  modelName: string;
  connectionType: 'ble' | 'cloud' | 'file';
  connected: boolean;
  deviceId?: string;
  lastSyncedAt?: string;
  autoImportOnNewLog: boolean;
}

export interface UserDiveSettings {
  defaults: GearAndGasDefaults;
  computer: DiveComputerConfig;
}

export interface DevAccountProfile {
  id: string;
  email: string;
  displayName: string;
  handle: string;
  avatarUrl?: string;
  bio?: string;
  certNumber?: string;
  language?: string;
  logCount?: number;
  mbti?: string;
  budgetStyle?: TravelBudgetStyle;
  gender?: GenderType;
  drinking?: DrinkingStyle;
  smoking?: SmokingStyle;
  companionRegistered?: boolean;
  role: UserRole;
  preferredMode: DiveMode;
  diverTracks?: DiverTrack[];
  licenses?: DiverLicense[];
  subscriptionPlan?: SubscriptionPlan;
  agency: string;
  level: string;
  isInstructor: boolean;
  instructorVerified: boolean;
  xp: number;
  levelNum: number;
  pearls: number;
  bubuStage: 1 | 2 | 3 | 4 | 5;
  quizStreakDays: number;
  logStreakWeeks: number;
  tanks: number;
}

export interface StampDesign {
  shape: StampShape;
  border: StampBorder;
  ink: StampInk;
  emblem: StampEmblem;
  topText: string;
  bottomText: string;
  texture: number;
  signature: boolean;
  sigPath: string;
}

export interface DiveRecord {
  id: string;
  ownerId: string;
  offlineClientId: string;
  num: number;
  mode: DiveMode;
  tourId: string;
  tourName: string;
  site: string;
  region: string;
  country: string;
  lat: number;
  lng: number;
  accuracyM: number;
  date: string;
  entryTime?: string;
  exitTime?: string;
  timestampMs: number;
  depthM: number;
  avgDepthM?: number;
  durationMin: number;
  tempC: number;
  visM: number;
  startBar?: number;
  endBar?: number;
  suit?: string;
  weightKg?: number;
  tank?: string;
  gasMix?: GasMixType;
  o2Pct?: number;
  entryType?: EntryType;
  safetyStop?: boolean;
  currentLevel?: 'calm' | 'moderate' | 'strong';
  surfaceIntervalMin?: number;
  waterType?: WaterType;
  weather?: 'sunny' | 'cloudy' | 'rainy' | 'windy';
  waveLevel?: 'flat' | 'moderate' | 'rough';
  buoyancyFeel?: BuoyancyFeel;
  diveCenterName?: string;
  guideName?: string;
  // Technical Diving specialized fields
  techConfig?: TechConfigType;
  bottomGas?: string;
  hePct?: number;
  decoGas?: string;
  ttsMin?: number;
  gfSetting?: string;
  ccrSetpoint?: number;
  cnsPct?: number;
  techDiveType?: 'deco' | 'cave' | 'wreck' | 'deep';
  computerModel?: string;
  story: [string, string, string];
  moods: string[];
  species: string[];
  photoKeys: string[];
  photoPreviewUrl?: string;
  photoTheme?: 'reef' | 'manta' | 'deep' | 'sunset' | 'kelp' | 'wall';
  liked?: boolean;
  source: 'computer' | 'manual';
  stampIds: string[];
  buddies?: BuddyTag[];
  // Freediving specialized fields
  freediveDiscipline?: FreediveDiscipline;
  freediveValue?: number;
  freediveDrops?: number;
  equalization?: EqualizationType;
  neckWeightKg?: number;
  contractionNote?: string;
  recoveryOk?: boolean;
  safetyBuddyName?: string;
  buddyPresent: boolean;
  synced: boolean;
}

export interface StampRecord {
  id: string;
  ownerId: string;
  type: 'instructor' | 'buddy' | 'shop';
  issuer: string;
  agency: string;
  level: string;
  site: string;
  country: string;
  date: string;
  issuedAtMs: number;
  diveId: string;
  ink: StampInk;
  emblem: StampEmblem;
  shape: StampShape;
  border: StampBorder;
  state: 'issued' | 'pending_review' | 'revoked';
  message: string;
}

export interface StampRequestRecord {
  id: string;
  targetType?: 'instructor' | 'shop';
  targetName?: string;
  fromName: string;
  fromHandle: string;
  diveId: string;
  site: string;
  date: string;
  state: 'pending' | 'approved' | 'rejected';
}

export type TogetherCategory = 'companion' | 'lightning' | 'board';

export interface TogetherComment {
  id: string;
  authorName: string;
  authorHandle: string;
  text: string;
  createdAtLabel: string;
}

export interface TogetherPost {
  id: string;
  category: TogetherCategory;
  diveTags: DiveMode[]; // 'scuba' | 'freedive' | 'technical'
  title: string;
  body: string;
  location: string;
  regionId?: string;
  country?: string;
  dateRange?: string; // e.g., '2027.01.18 ~ 01.22' or '오늘 오후 7시'
  maxMembers?: number;
  currentMembers?: number;
  joinedByMe?: boolean;
  levelRequirement?: string;
  authorName: string;
  authorHandle: string;
  authorBadge?: string;
  createdAtLabel: string;
  likes: number;
  likedByMe?: boolean;
  comments: TogetherComment[];
}

export interface CompanionDiverProfile {
  id: string;
  name: string;
  handle: string;
  ageGroup: string;
  genderLabel: string;
  mbti?: string;
  budgetStyle?: TravelBudgetStyle;
  drinking?: DrinkingStyle;
  smoking?: SmokingStyle;
  diveTags: DiveMode[];
  agency: string;
  level: string;
  logCount: number;
  targetRegionId: string;
  targetDestination: string;
  targetCountry: string;
  dateRange: string;
  styleTags: string[];
  bio: string;
  visitedPlaces: string[];
  avatarGradient: string;
  recentMood: string;
  matchedByMe?: boolean;
}

export interface FreediveCompetition {
  id: string;
  nameKo: string;
  nameEn: string;
  org: 'AIDA' | 'CMAS' | 'Molchanovs' | 'SSI';
  scope: 'domestic' | 'international';
  venueType: 'pool' | 'depth';
  location: string;
  countryCode: string;
  startDate: string; // YYYY-MM-DD
  endDate: string;
  disciplines: FreediveDiscipline[];
  registrationStatus: 'open' | 'upcoming' | 'closing_soon';
  entryRequirement: string;
  highlightNote: string;
  officialUrl: string;
}

export interface FreediveTrainingGoal {
  id: string;
  title: string;
  category: 'co2_o2' | 'equalization' | 'technique' | 'safety' | 'mobility';
  unit: string; // e.g. '회', '분', '세션'
  targetCount: number;
  completedCount: number;
  note: string;
  lastCheckedDate?: string;
}

export const INK_PRESETS: Record<StampInk, { name: string; hex: string }> = {
  coral:    { name: '코랄',     hex: '#C2621F' },
  navy:     { name: '네이비',   hex: '#2A4A72' },
  forest:   { name: '포레스트', hex: '#2F6B4A' },
  sunset:   { name: '선셋',     hex: '#C94F3D' },
  aqua:     { name: '아쿠아',   hex: '#1E8A94' },
  ink:      { name: '블랙잉크', hex: '#2B2B2B' },
  burgundy: { name: '버건디',   hex: '#7A2E3C' },
  violet:   { name: '바이올렛', hex: '#5B4A8F' },
};

export const DEFAULT_USER_DIVE_SETTINGS: UserDiveSettings = {
  defaults: {
    suit: '3mm 풀슈트',
    weightKg: 4,
    tank: '12L 알루미늄',
    gasMix: 'EAN32',
    o2Pct: 32,
    entryType: 'boat',
    startBar: 200,
    endBar: 50,
    safetyStop: true,
  },
  computer: {
    brand: 'none',
    modelName: '미연결 (수동 입력 기본)',
    connectionType: 'ble',
    connected: false,
    autoImportOnNewLog: false,
  },
};
