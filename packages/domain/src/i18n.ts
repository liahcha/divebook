export interface LanguageOption {
  code: string;
  nativeName: string;
  englishName: string;
  tier: 'primary' | 'global';
}

export const WORLD_LANGUAGES: LanguageOption[] = [
  { code: 'ko', nativeName: '한국어', englishName: 'Korean', tier: 'primary' },
  { code: 'en', nativeName: 'English', englishName: 'English', tier: 'primary' },
  { code: 'ja', nativeName: '日本語', englishName: 'Japanese', tier: 'global' },
  { code: 'zh-CN', nativeName: '简体中文', englishName: 'Chinese (Simplified)', tier: 'global' },
  { code: 'zh-TW', nativeName: '繁體中文', englishName: 'Chinese (Traditional)', tier: 'global' },
  { code: 'es', nativeName: 'Español', englishName: 'Spanish', tier: 'global' },
  { code: 'fr', nativeName: 'Français', englishName: 'French', tier: 'global' },
  { code: 'de', nativeName: 'Deutsch', englishName: 'German', tier: 'global' },
  { code: 'it', nativeName: 'Italiano', englishName: 'Italian', tier: 'global' },
  { code: 'pt', nativeName: 'Português', englishName: 'Portuguese', tier: 'global' },
  { code: 'id', nativeName: 'Bahasa Indonesia', englishName: 'Indonesian', tier: 'global' },
  { code: 'th', nativeName: 'ภาษาไทย', englishName: 'Thai', tier: 'global' },
  { code: 'vi', nativeName: 'Tiếng Việt', englishName: 'Vietnamese', tier: 'global' },
  { code: 'tl', nativeName: 'Filipino', englishName: 'Filipino', tier: 'global' },
  { code: 'ar', nativeName: 'العربية', englishName: 'Arabic', tier: 'global' },
  { code: 'ru', nativeName: 'Русский', englishName: 'Russian', tier: 'global' },
];

export const UI_LABELS: Record<string, Record<string, string>> = {
  ko: {
    'nav.feed': '피드',
    'nav.world': '다이브맵',
    'nav.together': '함께가요',
    'nav.species': '도감',
    'nav.stamps': '도장',
    'nav.issue': '강사 콘솔',
    'nav.resort': '리조트',
    'nav.bubu': '마이',
    'feed.stories': '스토리 뷰',
    'feed.gallery': '갤러리',
    'feed.tours': '투어별',
    'world.title': '다이브맵 · 입수 포인트 & 지형도',
    'world.progress': '정복한 바다 {n} / {total} 지역 · {c}개국',
    'world.scratch_on': '다녀온 바다 체크됨',
    'world.scratch_off': '다녀온 바다로 스크래치',
    'world.open_gmaps': '구글맵에서 열기',
    'world.resorts': '구글맵 기준 다이브 리조트',
    'world.ecosystem': '에코시스템 & 환경',
    'world.species': '주요 출몰 해양생물',
    'profile.title': '내 프로필 · 라이선스 · 설정',
    'profile.language': '앱 언어 (전세계 언어 지원)',
    'profile.license': '다이빙 라이선스 (에이전시 · 등급)',
    'log.regional_species': '이 지역 주요 출몰 생물 추천',
    'log.manual_species_ph': '목록에 없는 생물 직접 입력 (예: 쏠배감펭)',
    'log.add': '추가',
  },
  en: {
    'nav.feed': 'Feed',
    'nav.world': 'Dive Map',
    'nav.together': 'Together',
    'nav.species': 'Guide',
    'nav.stamps': 'Stamps',
    'nav.issue': 'Instructor',
    'nav.resort': 'Resort',
    'nav.bubu': 'My Page',
    'feed.stories': 'Stories',
    'feed.gallery': 'Gallery',
    'feed.tours': 'Trips',
    'world.title': 'Dive Map · Entry Sites & Topo Maps',
    'world.progress': 'Oceans Explored {n} / {total} regions · {c} countries',
    'world.scratch_on': 'Visited Ocean Scratched',
    'world.scratch_off': 'Scratch as Visited',
    'world.open_gmaps': 'Open in Google Maps',
    'world.resorts': 'Dive Resorts (Google Maps)',
    'world.ecosystem': 'Ecosystem & Conditions',
    'world.species': 'Signature Marine Life',
    'profile.title': 'Profile · License · Settings',
    'profile.language': 'App Language (Worldwide)',
    'profile.license': 'Diving Certification (Agency & Level)',
    'log.regional_species': 'Local Species Spotted Here',
    'log.manual_species_ph': 'Add unlisted species manually…',
    'log.add': 'Add',
  },
  ja: {
    'nav.feed': 'フィード',
    'nav.world': '世界マップ',
    'nav.stamps': 'スタンプ',
    'nav.issue': '発行',
    'nav.resort': 'リゾート',
    'nav.bubu': 'Bubu',
    'feed.stories': 'ストーリー',
    'feed.gallery': 'ギャラリー',
    'feed.tours': 'ツアー',
    'world.title': '世界ダイビング・スクラッチマップ',
    'profile.title': 'プロフィール・ライセンス・設定',
    'profile.language': '言語設定',
  },
  'zh-CN': {
    'nav.feed': '动态',
    'nav.world': '世界潜点',
    'nav.stamps': '印章',
    'nav.issue': '签发',
    'nav.resort': '潜店',
    'nav.bubu': 'Bubu',
    'feed.stories': '故事流',
    'feed.gallery': '相册',
    'feed.tours': '行程',
    'world.title': '全球潜水刮刮乐地图',
    'profile.title': '个人资料 · 潜水证 · 设置',
    'profile.language': '语言设置',
  },
  es: {
    'nav.feed': 'Diario',
    'nav.world': 'Mapa',
    'nav.stamps': 'Sellos',
    'nav.issue': 'Emitir',
    'nav.resort': 'Centro',
    'nav.bubu': 'Bubu',
    'feed.stories': 'Historias',
    'feed.gallery': 'Galería',
    'feed.tours': 'Viajes',
    'world.title': 'Mapa Mundial de Buceo',
    'profile.title': 'Perfil · Certificación · Ajustes',
    'profile.language': 'Idioma',
  },
};

export function translateUi(lang: string, key: string, vars: Record<string, string | number> = {}): string {
  const dict = UI_LABELS[lang] ?? UI_LABELS.en;
  let out = dict[key] ?? UI_LABELS.en[key] ?? UI_LABELS.ko[key] ?? key;
  for (const [k, v] of Object.entries(vars)) {
    out = out.replace(new RegExp(`\\{${k}\\}`, 'g'), String(v));
  }
  return out;
}
