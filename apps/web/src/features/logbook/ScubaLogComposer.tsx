import { useEffect, useMemo, useState } from 'react';
import {
  buildLinkedBuddyTag,
  computeExitTime,
  computeNitroxModM,
  computeSacRateLMin,
  DEV_BUDDY_FRIENDS,
  findRegionForSiteOrName,
  getPlanEntitlements,
  translateUi,
  WORLD_DIVE_REGIONS,
  type BuddyTag,
  type BuoyancyFeel,
  type DiveMode,
  type DiveRecord,
  type EntryType,
  type EqualizationType,
  type FreediveDiscipline,
  type GasMixType,
  type SubscriptionPlan,
  type TechConfigType,
  type UserDiveSettings,
  type WaterType,
} from '@divebook/domain';
import { AppIcon } from '../../components/AppIcon';
import { BubuSvg } from '../../components/BubuSvg';
import { DestinationPickerModal } from '../../components/DestinationPickerModal';
import { SpeciesIcon } from '../../components/SpeciesIcon';
import { fetchLatestDiveFromComputer, type ImportedComputerDive } from '../../lib/dive-computer';
import { compressDivePhotoToWebP } from '../../lib/image-compress';

interface ScubaLogComposerProps {
  mode: DiveMode;
  locale: string;
  subscriptionPlan?: SubscriptionPlan;
  settings: UserDiveSettings;
  existingDives: DiveRecord[];
  initialTourId?: string;
  initialTourName?: string;
  initialSite?: string;
  initialRegion?: string;
  initialCountry?: string;
  initialPrevDive?: DiveRecord;
  pendingComputerImport?: ImportedComputerDive | null;
  onConsumeComputerImport: () => void;
  onOpenSettings: () => void;
  onSaveDive: (payload: Omit<DiveRecord, 'id' | 'ownerId' | 'offlineClientId' | 'num' | 'synced'>, elapsedSec: number) => Promise<void>;
  onCancel: () => void;
  onToast: (msg: string) => void;
}

const SUIT_OPTIONS = ['3mm 풀슈트', '5mm 풀슈트', '7mm 풀슈트', '3mm 쇼티', '드라이슈트', '래쉬가드'];
const TANK_OPTIONS = ['12L 알루미늄', '11L 알루미늄', '10L 스틸', '15L 스틸', '더블탱크'];
const MOODS = ['평온', '감동', '추움', '조류', '놀람', '집중'];
const BWRAF_ITEMS = ['BCD (부력기)', 'Weights (웨이트)', 'Releases (버클)', 'Air / Nitrox O₂ 확인', 'Final OK'];

function ReqBadge() {
  return (
    <span
      style={{
        fontSize: 10,
        fontWeight: 900,
        padding: '2px 6px',
        borderRadius: 99,
        background: '#FDEEEF',
        color: '#C94F3D',
        marginLeft: 4,
      }}
    >
      필수
    </span>
  );
}

function OptBadge() {
  return (
    <span
      style={{
        fontSize: 10,
        fontWeight: 800,
        padding: '2px 6px',
        borderRadius: 99,
        background: '#F0F5F7',
        color: '#6F8B98',
        marginLeft: 4,
      }}
    >
      선택
    </span>
  );
}

export function ScubaLogComposer({
  mode,
  locale,
  subscriptionPlan = 'free',
  settings,
  existingDives,
  initialTourId,
  initialTourName,
  initialSite,
  initialRegion,
  initialCountry,
  initialPrevDive,
  pendingComputerImport,
  onConsumeComputerImport,
  onOpenSettings,
  onSaveDive,
  onCancel,
  onToast,
}: ScubaLogComposerProps) {
  const [startedAt] = useState(() => Date.now());
  const ui = (k: string) => translateUi(locale, k);
  const entitlements = useMemo(() => getPlanEntitlements(subscriptionPlan), [subscriptionPlan]);
  const [activeMode, setActiveMode] = useState<DiveMode>(mode);

  const tourOptions = useMemo(() => {
    const map = new Map<string, string>();
    for (const d of existingDives) {
      if (d.tourId && !map.has(d.tourId)) map.set(d.tourId, d.tourName);
    }
    return Array.from(map.entries()).map(([id, name]) => ({ id, name }));
  }, [existingDives]);

  const defaultTourId = initialTourId ?? tourOptions[0]?.id ?? 'tour-custom-new';
  const defaultTourName = initialTourName ?? tourOptions[0]?.name ?? '2026.12 새 다이빙 투어';

  const [tourId, setTourId] = useState<string>(defaultTourId);
  const [customTourName, setCustomTourName] = useState<string>(defaultTourName);
  const [creatingNewTour, setCreatingNewTour] = useState<boolean>(tourOptions.length === 0);

  const [site, setSite] = useState<string>(initialSite ?? initialPrevDive?.site ?? 'Manta Point');
  const [region, setRegion] = useState<string>(initialRegion ?? initialPrevDive?.region ?? 'Nusa Penida');
  const [country, setCountry] = useState<string>(initialCountry ?? initialPrevDive?.country ?? 'ID');
  const [regionPickerOpen, setRegionPickerOpen] = useState<boolean>(false);
  const [date, setDate] = useState<string>(() => new Date().toISOString().slice(0, 10));
  const [entryTime, setEntryTime] = useState<string>('09:30');
  const [depthM, setDepthM] = useState<string>(String(initialPrevDive?.depthM ?? 18.5));
  const [avgDepthM, setAvgDepthM] = useState<string>(String(initialPrevDive?.avgDepthM ?? 12.4));
  const [durationMin, setDurationMin] = useState<string>(String(initialPrevDive?.durationMin ?? 45));
  const [tempC, setTempC] = useState<string>(String(initialPrevDive?.tempC ?? 26));
  const [visM, setVisM] = useState<string>(String(initialPrevDive?.visM ?? 18));
  const [startBar, setStartBar] = useState<string>(String(initialPrevDive?.startBar ?? settings.defaults.startBar));
  const [endBar, setEndBar] = useState<string>(String(initialPrevDive?.endBar ?? settings.defaults.endBar));
  const [safetyStop, setSafetyStop] = useState<boolean>(initialPrevDive?.safetyStop ?? settings.defaults.safetyStop);

  const [suit, setSuit] = useState<string>(initialPrevDive?.suit ?? settings.defaults.suit);
  const [weightKg, setWeightKg] = useState<string>(String(initialPrevDive?.weightKg ?? settings.defaults.weightKg));
  const [tank, setTank] = useState<string>(initialPrevDive?.tank ?? settings.defaults.tank);
  const [gasMix, setGasMix] = useState<GasMixType>(initialPrevDive?.gasMix ?? settings.defaults.gasMix);
  const [o2Pct, setO2Pct] = useState<number>(initialPrevDive?.o2Pct ?? settings.defaults.o2Pct);
  const [entryType, setEntryType] = useState<EntryType>(initialPrevDive?.entryType ?? settings.defaults.entryType);
  const [currentLevel, setCurrentLevel] = useState<'calm' | 'moderate' | 'strong'>(initialPrevDive?.currentLevel ?? 'moderate');
  const [surfaceIntervalMin, setSurfaceIntervalMin] = useState<string>(String(initialPrevDive?.surfaceIntervalMin ?? 65));
  const [waterType, setWaterType] = useState<WaterType>(initialPrevDive?.waterType ?? 'salt');
  const [buoyancyFeel, setBuoyancyFeel] = useState<BuoyancyFeel>(initialPrevDive?.buoyancyFeel ?? 'neutral');
  const [diveCenterName, setDiveCenterName] = useState<string>(initialPrevDive?.diveCenterName ?? '');
  // Technical Diving specialized state
  const [techConfig, setTechConfig] = useState<TechConfigType>(initialPrevDive?.techConfig ?? 'backmount_twin');
  const [techDiveType, setTechDiveType] = useState<'deco' | 'cave' | 'wreck' | 'deep'>(initialPrevDive?.techDiveType ?? 'deco');
  const [bottomGas, setBottomGas] = useState<string>(initialPrevDive?.bottomGas ?? 'Trimix 21/35');
  const [hePct, setHePct] = useState<string>(String(initialPrevDive?.hePct ?? 35));
  const [decoGas, setDecoGas] = useState<string>(initialPrevDive?.decoGas ?? 'EAN50 + O₂ 100%');
  const [ttsMin, setTtsMin] = useState<string>(String(initialPrevDive?.ttsMin ?? 18));
  const [gfSetting, setGfSetting] = useState<string>(initialPrevDive?.gfSetting ?? '30/75');
  const [ccrSetpoint, setCcrSetpoint] = useState<string>(String(initialPrevDive?.ccrSetpoint ?? 1.3));
  const [cnsPct, setCnsPct] = useState<string>(String(initialPrevDive?.cnsPct ?? 24));
  // Freediving specialized state
  const [fdDiscipline, setFdDiscipline] = useState<FreediveDiscipline>(initialPrevDive?.freediveDiscipline ?? 'CWT');
  const [fdDrops, setFdDrops] = useState<string>(String(initialPrevDive?.freediveDrops ?? 8));
  const [fdEqualization, setFdEqualization] = useState<EqualizationType>(initialPrevDive?.equalization ?? 'frenzel');
  const [fdNeckWeight, setFdNeckWeight] = useState<string>(String(initialPrevDive?.neckWeightKg ?? 1.5));
  const [fdContraction, setFdContraction] = useState<string>(initialPrevDive?.contractionNote ?? '');
  const [fdRecoveryOk, setFdRecoveryOk] = useState<boolean>(true);
  const [fdBuddyPresent, setFdBuddyPresent] = useState<boolean>(true);
  const [fdSafetyBuddy, setFdSafetyBuddy] = useState<string>('');
  const [source, setSource] = useState<'manual' | 'computer'>('manual');
  const [computerModel, setComputerModel] = useState<string | undefined>(undefined);

  // Region -> Site cascading selector + Regional Species
  const regionsInCountry = useMemo(() => {
    const list = WORLD_DIVE_REGIONS.filter((r) => r.countryCode === country);
    return list.length > 0 ? list : WORLD_DIVE_REGIONS;
  }, [country]);
  const matchedRegion = useMemo(
    () =>
      regionsInCountry.find((r) => r.nameEn.toLowerCase() === region.toLowerCase() || r.nameKo === region) ??
      findRegionForSiteOrName(region) ??
      findRegionForSiteOrName(site) ??
      regionsInCountry[0] ??
      WORLD_DIVE_REGIONS[0],
    [regionsInCountry, region, site],
  );
  const autoExitTime = useMemo(() => computeExitTime(entryTime, Number(durationMin) || 0), [entryTime, durationMin]);
  const [species, setSpecies] = useState<string[]>([]);
  const [manualSpeciesInput, setManualSpeciesInput] = useState('');
  const [taggedHandles, setTaggedHandles] = useState<Array<{ handle: string; displayName: string; agency?: string; level?: string; sampleNote?: string; samplePhoto?: string }>>([]);
  const [customBuddyInput, setCustomBuddyInput] = useState('');

  // Pre-dive BWRAF check (Pro Course Director feature)
  const [showBwraf, setShowBwraf] = useState(false);
  const [bwrafChecked, setBwrafChecked] = useState<string[]>([]);

  // Photo + Notes
  const [photoPreviewUrl, setPhotoPreviewUrl] = useState<string | undefined>(undefined);
  const [photoInfo, setPhotoInfo] = useState<string | null>(null);
  const [note1, setNote1] = useState('');
  const [note2, setNote2] = useState('');
  const [note3, setNote3] = useState('');
  const [moods, setMoods] = useState<string[]>(['감동']);
  const [saving, setSaving] = useState(false);

  const prevDiveInSelectedTour = useMemo(() => {
    if (creatingNewTour) return existingDives[0];
    return existingDives.find((d) => d.tourId === tourId);
  }, [existingDives, tourId, creatingNewTour]);

  // Pro Diver Calculations (informational only, P3 compliant)
  const tankLiters = tank.includes('15L') ? 15 : tank.includes('10L') ? 10 : tank.includes('11L') ? 11 : 12;
  const sacRate = useMemo(
    () =>
      computeSacRateLMin({
        startBar: Number(startBar) || 0,
        endBar: Number(endBar) || 0,
        tankLiters,
        avgDepthM: Number(avgDepthM) || Number(depthM) * 0.65 || 12,
        durationMin: Number(durationMin) || 0,
      }),
    [startBar, endBar, tankLiters, avgDepthM, depthM, durationMin],
  );
  const nitroxMod = useMemo(() => (gasMix === 'AIR' ? null : computeNitroxModM(o2Pct)), [gasMix, o2Pct]);

  function addManualSpecies() {
    const val = manualSpeciesInput.trim();
    if (!val) return;
    if (!species.includes(val)) setSpecies((prev) => [...prev, val]);
    setManualSpeciesInput('');
  }

  function addCustomBuddy() {
    const raw = customBuddyInput.trim();
    if (!raw) return;
    const handle = raw.startsWith('@') ? raw : `@${raw.replace(/\s+/g, '_').toLowerCase()}`;
    if (!taggedHandles.some((b) => b.handle.toLowerCase() === handle.toLowerCase())) {
      setTaggedHandles((prev) => [...prev, { handle, displayName: raw.replace(/^@/, ''), agency: 'PADI', level: 'Diver' }]);
    }
    setCustomBuddyInput('');
  }

  function applyUserDefaults() {
    const df = settings.defaults;
    setSuit(df.suit);
    setWeightKg(String(df.weightKg));
    setTank(df.tank);
    setGasMix(df.gasMix);
    setO2Pct(df.o2Pct);
    setEntryType(df.entryType);
    setStartBar(String(df.startBar));
    setEndBar(String(df.endBar));
    setSafetyStop(df.safetyStop);
    onToast('저장된 내 기본 세팅(수트·웨이트·나이트록스)을 적용했어요!');
  }

  function applyPreviousTourDive(target?: DiveRecord) {
    const prev = target ?? prevDiveInSelectedTour;
    if (!prev) {
      onToast('이 투어에 이전 로그가 아직 없어요.');
      return;
    }
    setSite(prev.site);
    setRegion(prev.region);
    setCountry(prev.country);
    setTempC(String(prev.tempC));
    setVisM(String(prev.visM));
    if (prev.suit) setSuit(prev.suit);
    if (prev.weightKg !== undefined) setWeightKg(String(prev.weightKg));
    if (prev.tank) setTank(prev.tank);
    if (prev.gasMix) setGasMix(prev.gasMix);
    if (prev.o2Pct !== undefined) setO2Pct(prev.o2Pct);
    if (prev.entryType) setEntryType(prev.entryType);
    if (prev.startBar !== undefined) setStartBar(String(prev.startBar));
    if (prev.endBar !== undefined) setEndBar(String(prev.endBar));
    if (prev.currentLevel) setCurrentLevel(prev.currentLevel);
    onToast(`이전 로그(#${prev.num} ${prev.site})의 장비·가스·환경 세팅을 가져왔어요!`);
  }

  function applyComputerImport(imp: ImportedComputerDive) {
    setSource('computer');
    setComputerModel(imp.computerModel);
    setDate(imp.date);
    setEntryTime(imp.entryTime);
    setDepthM(String(imp.depthM));
    setAvgDepthM(String(imp.avgDepthM));
    setDurationMin(String(imp.durationMin));
    setTempC(String(imp.tempC));
    setStartBar(String(imp.startBar));
    setEndBar(String(imp.endBar));
    setGasMix(imp.gasMix);
    setO2Pct(imp.o2Pct);
    setSafetyStop(imp.safetyStop);
    onToast(`${imp.computerModel} 기록(${imp.depthM}m · ${imp.durationMin}분 · ${imp.gasMix})을 불러왔어요!`);
  }

  useEffect(() => {
    if (pendingComputerImport) {
      applyComputerImport(pendingComputerImport);
      onConsumeComputerImport();
    }
  }, [pendingComputerImport]);

  async function handlePhotoPick(file: File | null) {
    if (!file) return;
    try {
      const webpBlob = await compressDivePhotoToWebP(file, 1080, 0.78);
      const dataUrl = await new Promise<string>((resolve) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.readAsDataURL(webpBlob);
      });
      setPhotoPreviewUrl(dataUrl);
      setPhotoInfo(`사진 첨부 완료`);
      onToast('사진이 추가되었어요.');
    } catch {
      onToast('사진 압축에 실패했습니다.');
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!region.trim()) {
      onToast('다이빙 지역은 필수 항목이에요.');
      setRegionPickerOpen(true);
      return;
    }
    if (!site.trim()) {
      onToast('다이브 포인트는 필수 항목이에요.');
      return;
    }
    const finalDate = date.trim() || new Date().toISOString().slice(0, 10);
    setSaving(true);
    try {
      const elapsedSec = Number(((Date.now() - startedAt) / 1000).toFixed(1));
      const finalTourName = creatingNewTour
        ? customTourName.trim() || `${finalDate.slice(0, 7)} ${region} 투어`
        : tourOptions.find((t) => t.id === tourId)?.name ?? customTourName;
      const finalTourId = creatingNewTour
        ? `tour-${finalDate.slice(0, 7)}-${Date.now().toString(36)}`
        : tourId;

      const finalSpecies = species.length ? species : [matchedRegion.species[0]?.commonEn ?? 'Reef manta ray'];
      const finalSite = site.trim();
      const finalDepth = Number(depthM) || 18;
      const finalDur = Number(durationMin) || 45;
      const linkedBuddies: BuddyTag[] | undefined =
        taggedHandles.length > 0
          ? taggedHandles.map((b) =>
              buildLinkedBuddyTag(b, {
                id: `d-${Date.now().toString(36)}`,
                num: existingDives.length + 1,
                site: finalSite,
                depthM: finalDepth,
                durationMin: finalDur,
                species: finalSpecies,
              }),
            )
          : undefined;

      await onSaveDive(
        {
          mode: activeMode,
          tourId: finalTourId,
          tourName: finalTourName,
          site: finalSite,
          region: region.trim() || 'Nusa Penida',
          country: country.trim().toUpperCase() || 'ID',
          lat: matchedRegion.lat,
          lng: matchedRegion.lng,
          accuracyM: 6,
          date: finalDate,
          entryTime,
          exitTime: autoExitTime || undefined,
          timestampMs: Date.now(),
          depthM: finalDepth,
          avgDepthM: Number(avgDepthM) || undefined,
          durationMin: finalDur,
          tempC: Number(tempC) || 25,
          visM: Number(visM) || 15,
          surfaceIntervalMin: Number(surfaceIntervalMin) || undefined,
          waterType,
          buoyancyFeel,
          diveCenterName: diveCenterName.trim() || undefined,
          startBar: activeMode !== 'freedive' ? Number(startBar) || 200 : undefined,
          endBar: activeMode !== 'freedive' ? Number(endBar) || 50 : undefined,
          suit,
          weightKg: Number(weightKg) || 4,
          tank: activeMode !== 'freedive' ? tank : undefined,
          gasMix: activeMode === 'technical' ? 'TRIMIX' : activeMode === 'scuba' ? gasMix : undefined,
          o2Pct: activeMode !== 'freedive' ? o2Pct : undefined,
          entryType,
          safetyStop: activeMode !== 'freedive' ? safetyStop : undefined,
          currentLevel,
          techConfig: activeMode === 'technical' ? techConfig : undefined,
          techDiveType: activeMode === 'technical' ? techDiveType : undefined,
          bottomGas: activeMode === 'technical' ? bottomGas : undefined,
          hePct: activeMode === 'technical' ? Number(hePct) || 0 : undefined,
          decoGas: activeMode === 'technical' ? decoGas : undefined,
          ttsMin: activeMode === 'technical' ? Number(ttsMin) || 0 : undefined,
          gfSetting: activeMode === 'technical' ? gfSetting : undefined,
          ccrSetpoint: activeMode === 'technical' && techConfig === 'ccr' ? Number(ccrSetpoint) || 1.3 : undefined,
          cnsPct: activeMode === 'technical' ? Number(cnsPct) || 0 : undefined,
          computerModel,
          story: [note1 || `${finalSite}에서 남긴 다이빙 로그`, note2, note3],
          moods: moods.length ? moods : ['평온'],
          species: finalSpecies,
          photoKeys: [],
          photoPreviewUrl,
          photoTheme: 'manta',
          liked: false,
          source,
          stampIds: [],
          buddies: linkedBuddies,
          freediveDiscipline: activeMode === 'freedive' ? fdDiscipline : undefined,
          freediveValue: activeMode === 'freedive' ? (fdDiscipline === 'STA' || fdDiscipline === 'DYN' || fdDiscipline === 'DYNB' || fdDiscipline === 'DNF' ? finalDepth : -finalDepth) : undefined,
          freediveDrops: activeMode === 'freedive' ? Number(fdDrops) || 1 : undefined,
          equalization: activeMode === 'freedive' ? fdEqualization : undefined,
          neckWeightKg: activeMode === 'freedive' ? Number(fdNeckWeight) || 0 : undefined,
          contractionNote: activeMode === 'freedive' ? fdContraction || undefined : undefined,
          recoveryOk: activeMode === 'freedive' ? fdRecoveryOk : undefined,
          safetyBuddyName: activeMode === 'freedive' ? fdSafetyBuddy || undefined : undefined,
          buddyPresent: activeMode === 'freedive' ? fdBuddyPresent : true,
        },
        elapsedSec,
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
        <button type="button" className="pill" style={{ border: 'none', cursor: 'pointer', minHeight: 40 }} onClick={onCancel}>
          <AppIcon name="back" size={15} /> 취소
        </button>
        <strong style={{ fontSize: 16 }}>새 다이브 로그</strong>
        <button type="button" className="pill" style={{ border: 'none', cursor: 'pointer', minHeight: 40 }} onClick={onOpenSettings}>
          <AppIcon name="settings" size={15} />
        </button>
      </div>

      {/* Friendly Bubu Guide + 3-Track Mode Switcher (Recreational / Technical / Freediving) */}
      <div className="card card-mint" style={{ padding: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
          <BubuSvg stage={3} expression="happy" size={50} />
          <div style={{ background: '#FFFFFF', borderRadius: '14px 14px 14px 4px', padding: '7px 11px', fontSize: 12, fontWeight: 700, flex: 1, border: '1px solid var(--c-border)' }}>
            {activeMode === 'technical'
              ? '테크니컬 다이브네요! 트윈·CCR·트라이믹스·감압 기록까지 깔끔하게 남겨봐요.'
              : activeMode === 'freedive'
                ? '프리다이빙 세션! 종목·이퀄라이징·세이프티 버디를 편하게 기록해요.'
                : '오늘 바다 어땠나요? 기본값 프리필로 45초 안에 가볍게 기록해봐요!'}
          </div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 6 }}>
          {([
            ['scuba', '레크레이셔널', '#14C7AB'],
            ['technical', '테크니컬', '#2A4A72'],
            ['freedive', '프리다이빙', '#7B4FD6'],
          ] as const).map(([m, lbl, col]) => (
            <button
              key={m}
              type="button"
              className="pill"
              onClick={() => setActiveMode(m)}
              style={{
                justifyContent: 'center',
                minHeight: 38,
                cursor: 'pointer',
                border: '1.5px solid',
                borderColor: activeMode === m ? col : 'var(--c-border)',
                background: activeMode === m ? col : '#FFFFFF',
                color: activeMode === m ? '#FFFFFF' : 'var(--c-text)',
              }}
            >
              {lbl}
            </button>
          ))}
        </div>
      </div>

      {/* 1. 다이브 컴퓨터 연동 배너 */}
      <div className={`card ${settings.computer.connected ? 'card-amber' : ''}`} style={{ padding: 12 }}>
        {settings.computer.connected ? (
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <AppIcon name="computer" size={20} color="#9B6207" />
              <div>
                <div style={{ fontSize: 13, fontWeight: 800 }}>{settings.computer.modelName} 연동됨</div>
                <div style={{ fontSize: 11, opacity: 0.85 }}>수동 입력하거나 컴퓨터 최근 로그를 불러올 수 있어요</div>
              </div>
            </div>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              style={{ minHeight: 40 }}
              onClick={() => applyComputerImport(fetchLatestDiveFromComputer(settings.computer))}
            >
              불러오기
            </button>
          </div>
        ) : (
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <AppIcon name="computer" size={18} color="#0D9E88" />
              <div>
                <div style={{ fontSize: 13, fontWeight: 800 }}>다이브 컴퓨터 연동</div>
                <div style={{ fontSize: 11, color: 'var(--c-text-sub)' }}>페르딕스 · 순토 · 가민 기록 불러오기</div>
              </div>
            </div>
            <button type="button" className="pill" style={{ border: 'none', cursor: 'pointer', minHeight: 36 }} onClick={onOpenSettings}>
              <AppIcon name="computer" size={14} /> 연동
            </button>
          </div>
        )}
      </div>

      {/* 2. 원탭 프리필 액션 */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 12 }}>
        <button type="button" className="btn btn-white btn-sm" style={{ width: '100%' }} onClick={applyUserDefaults}>
          <AppIcon name="gear" size={15} /> 내 기본 세팅
        </button>
        <button type="button" className="btn btn-white btn-sm" style={{ width: '100%' }} onClick={() => applyPreviousTourDive()}>
          <AppIcon name="undo" size={15} /> 투어 이전 로그
        </button>
      </div>

      {/* 3. 지역 · 포인트 · 날짜 (지역/포인트 필수, 날짜 기본 오늘) */}
      <div className="card">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontWeight: 800, fontSize: 14 }}>
            <AppIcon name="pin" size={16} color="#0D9E88" />
            <span>지역 · 포인트 · 날짜</span>
            <ReqBadge />
          </div>
          <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--c-text-sub)' }}>필수 입력</span>
        </div>

        {/* MyRealTrip-style Region Picker Trigger */}
        <div style={{ fontSize: 11.5, fontWeight: 800, color: 'var(--c-text)', marginBottom: 4 }}>
          다이빙 지역 <ReqBadge />
        </div>
        <button
          type="button"
          onClick={() => setRegionPickerOpen(true)}
          style={{
            width: '100%',
            minHeight: 46,
            borderRadius: 12,
            border: '1.5px solid #14C7AB',
            background: '#EAFAF7',
            padding: '0 12px',
            marginBottom: 10,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            cursor: 'pointer',
            fontFamily: 'inherit',
          }}
        >
          <span style={{ fontSize: 13.5, fontWeight: 900, color: 'var(--c-text)' }}>
            {matchedRegion.countryKo} · {matchedRegion.nameKo}
          </span>
          <span style={{ fontSize: 11.5, fontWeight: 800, color: '#0D9E88' }}>지역 변경 ▾</span>
        </button>

        <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: 8, marginBottom: 10 }}>
          <div>
            <div style={{ fontSize: 11.5, fontWeight: 800, color: 'var(--c-text)', marginBottom: 4 }}>
              다이브 포인트 <ReqBadge />
            </div>
            <input
              list="dive-site-suggestions"
              className="input-box"
              placeholder="포인트명 선택 또는 입력"
              value={site}
              onChange={(e) => setSite(e.target.value)}
              required
            />
            <datalist id="dive-site-suggestions">
              {matchedRegion.sites.map((s) => (
                <option key={s.slug} value={s.name} />
              ))}
            </datalist>
          </div>
          <div>
            <div style={{ fontSize: 11.5, fontWeight: 800, color: 'var(--c-text-sub)', marginBottom: 4 }}>
              다이빙 날짜 <OptBadge />
            </div>
            <input type="date" className="input-box" value={date} onChange={(e) => setDate(e.target.value)} />
          </div>
        </div>

        <div style={{ fontSize: 11.5, fontWeight: 800, color: 'var(--c-text-sub)', marginBottom: 4 }}>
          투어 묶기 <OptBadge />
        </div>
        <select
          value={creatingNewTour ? '__new__' : tourId}
          onChange={(e) => {
            if (e.target.value === '__new__') setCreatingNewTour(true);
            else { setCreatingNewTour(false); setTourId(e.target.value); }
          }}
          className="input-box"
          style={{ marginBottom: creatingNewTour ? 8 : 0 }}
        >
          {tourOptions.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
          <option value="__new__">+ 새 투어 만들기</option>
        </select>

        {creatingNewTour && (
          <input className="input-box" placeholder="새 투어 이름 (예: 2026.12 보홀 팡라오 투어)" value={customTourName} onChange={(e) => setCustomTourName(e.target.value)} />
        )}
      </div>

      {/* 4. 다이빙 데이터 */}
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontWeight: 800, fontSize: 14 }}>
            <AppIcon name="tank" size={16} color="#0D9E88" />
            <span>다이빙 데이터</span>
            <ReqBadge />
          </div>
          {sacRate !== null && mode === 'scuba' && (
            <span className="pill">RMV {sacRate} L/min</span>
          )}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 8 }}>
          <div>
            <div style={{ fontSize: 11, fontWeight: 800, color: 'var(--c-text-sub)', marginBottom: 3 }}>입수 시간 <OptBadge /></div>
            <input type="time" className="input-box" value={entryTime} onChange={(e) => setEntryTime(e.target.value)} />
          </div>
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 3 }}>
              <span style={{ fontSize: 11, fontWeight: 800, color: 'var(--c-text)' }}>다이브타임 (분) <ReqBadge /></span>
              {autoExitTime && (
                <span style={{ fontSize: 10, fontWeight: 800, color: 'var(--c-primary-deep)' }}>
                  출수 {autoExitTime}
                </span>
              )}
            </div>
            <input type="number" className="input-box" value={durationMin} onChange={(e) => setDurationMin(e.target.value)} required />
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 8, marginBottom: 8 }}>
          <div>
            <div style={{ fontSize: 11, fontWeight: 800, color: 'var(--c-text)', marginBottom: 3 }}>최대 수심 (m) <ReqBadge /></div>
            <input type="number" step="0.1" className="input-box" value={depthM} onChange={(e) => setDepthM(e.target.value)} required />
          </div>
          <div>
            <div style={{ fontSize: 11, fontWeight: 800, color: 'var(--c-text-sub)', marginBottom: 3 }}>평균 수심 (m) <OptBadge /></div>
            <input type="number" step="0.1" className="input-box" value={avgDepthM} onChange={(e) => setAvgDepthM(e.target.value)} />
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 6, marginBottom: 10 }}>
          <div>
            <div style={{ fontSize: 11, fontWeight: 800, color: 'var(--c-text-sub)', marginBottom: 3 }}>수온 (°C)</div>
            <input type="number" step="0.5" className="input-box" style={{ padding: '0 8px' }} value={tempC} onChange={(e) => setTempC(e.target.value)} />
          </div>
          <div>
            <div style={{ fontSize: 11, fontWeight: 800, color: 'var(--c-text-sub)', marginBottom: 3 }}>시야 (m)</div>
            <input type="number" className="input-box" style={{ padding: '0 8px' }} value={visM} onChange={(e) => setVisM(e.target.value)} />
          </div>
          <div>
            <div style={{ fontSize: 11, fontWeight: 800, color: 'var(--c-text-sub)', marginBottom: 3 }}>시작 (bar)</div>
            <input type="number" className="input-box" style={{ padding: '0 8px' }} value={startBar} onChange={(e) => setStartBar(e.target.value)} />
          </div>
          <div>
            <div style={{ fontSize: 11, fontWeight: 800, color: 'var(--c-text-sub)', marginBottom: 3 }}>종료 (bar)</div>
            <input type="number" className="input-box" style={{ padding: '0 8px' }} value={endBar} onChange={(e) => setEndBar(e.target.value)} />
          </div>
        </div>

        {/* 수면휴식시간(SI) · 수역 · 부력감(Buoyancy) · 다이브센터 (시중 앱 핵심 필수 항목) */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 6, marginBottom: 10 }}>
          <div>
            <div style={{ fontSize: 11, fontWeight: 800, color: 'var(--c-text-sub)', marginBottom: 3 }}>수면휴식 SI (분)</div>
            <input type="number" className="input-box" style={{ padding: '0 8px' }} value={surfaceIntervalMin} onChange={(e) => setSurfaceIntervalMin(e.target.value)} />
          </div>
          <div>
            <div style={{ fontSize: 11, fontWeight: 800, color: 'var(--c-text-sub)', marginBottom: 3 }}>수역 유형</div>
            <select className="input-box" style={{ padding: '0 6px', fontSize: 12 }} value={waterType} onChange={(e) => setWaterType(e.target.value as WaterType)}>
              <option value="salt">바다 (해수)</option>
              <option value="fresh">담수 (호수/풀)</option>
              <option value="cave">동굴/세노테</option>
              <option value="wreck">난파선</option>
            </select>
          </div>
          <div>
            <div style={{ fontSize: 11, fontWeight: 800, color: 'var(--c-text-sub)', marginBottom: 3 }}>부력감</div>
            <select className="input-box" style={{ padding: '0 6px', fontSize: 12 }} value={buoyancyFeel} onChange={(e) => setBuoyancyFeel(e.target.value as BuoyancyFeel)}>
              <option value="neutral">적정 (중성)</option>
              <option value="light">가벼움 (웨이트+)</option>
              <option value="heavy">무거움 (웨이트-)</option>
            </select>
          </div>
        </div>

        <input
          className="input-box"
          style={{ marginBottom: 10, fontSize: 13 }}
          placeholder="이용 다이브 리조트 / 가이드명 (선택 — 예: Penida Blue · Daniel)"
          value={diveCenterName}
          onChange={(e) => setDiveCenterName(e.target.value)}
        />

        {activeMode !== 'freedive' && (
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, fontWeight: 700 }}>
              <input type="checkbox" checked={safetyStop} onChange={(e) => setSafetyStop(e.target.checked)} />
              안전정지 완료 (5m · 3분)
            </label>
            <button type="button" className="pill" style={{ border: 'none', cursor: 'pointer' }} onClick={() => setShowBwraf((v) => !v)}>
              <AppIcon name="checklist" size={13} /> BWRAF 체크
            </button>
          </div>
        )}

        {showBwraf && (
          <div style={{ marginTop: 10, padding: 10, borderRadius: 12, background: '#F3FAFC' }}>
            <div style={{ fontSize: 11, fontWeight: 800, marginBottom: 6 }}>입수 전 버디 안전 체크 (BWRAF)</div>
            {BWRAF_ITEMS.map((item) => (
              <label key={item} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, fontWeight: 700, padding: '3px 0' }}>
                <input
                  type="checkbox"
                  checked={bwrafChecked.includes(item)}
                  onChange={() =>
                    setBwrafChecked((prev) => (prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item]))
                  }
                />
                {item}
              </label>
            ))}
          </div>
        )}
      </div>

      {/* 4B. TECHNICAL DIVING SPECIALIZED MODULE (Shearwater/Subsurface standard) */}
      {activeMode === 'technical' && (
        <div className="card" style={{ borderColor: '#2A4A72', background: '#F4F8FC' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
            <strong style={{ fontSize: 14, color: '#2A4A72' }}>테크니컬 다이빙 전용 데이터</strong>
            <span className="pill" style={{ background: entitlements.canUseTechnicalDecoLog ? '#2A4A72' : '#7B4FD6', color: '#fff' }}>
              {entitlements.canUseTechnicalDecoLog ? 'TDI · GUE · XR' : '어드밴스드 플랜 전용'}
            </span>
          </div>
          {!entitlements.canUseTechnicalDecoLog && (
            <div style={{ fontSize: 11.5, fontWeight: 800, color: '#5B35AD', background: '#F2ECFE', borderRadius: 10, padding: '8px 10px', marginBottom: 8 }}>
              트라이믹스 · CCR · 감압(TTS/GF) 기록은 어드밴스드(고급) 플랜에서 정식 제공됩니다.
            </div>
          )}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 8 }}>
            <div>
              <div style={{ fontSize: 11, fontWeight: 800, color: '#2A4A72', marginBottom: 3 }}>장비 구성</div>
              <select className="input-box" value={techConfig} onChange={(e) => setTechConfig(e.target.value as TechConfigType)}>
                <option value="backmount_twin">백마운트 트윈 (Double)</option>
                <option value="sidemount">사이드마운트 (Sidemount)</option>
                <option value="ccr">CCR 재호흡기</option>
              </select>
            </div>
            <div>
              <div style={{ fontSize: 11, fontWeight: 800, color: '#2A4A72', marginBottom: 3 }}>테크 다이브 유형</div>
              <select className="input-box" value={techDiveType} onChange={(e) => setTechDiveType(e.target.value as 'deco' | 'cave' | 'wreck' | 'deep')}>
                <option value="deco">감압 다이빙 (Deco)</option>
                <option value="cave">동굴 (Cave / Cavern)</option>
                <option value="wreck">난파선 침투 (Wreck)</option>
                <option value="deep">딥 트라이믹스 (Deep)</option>
              </select>
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1.3fr 0.7fr', gap: 8, marginBottom: 8 }}>
            <div>
              <div style={{ fontSize: 11, fontWeight: 800, color: '#2A4A72', marginBottom: 3 }}>바텀 가스 (Trimix / Diluent)</div>
              <input className="input-box" value={bottomGas} onChange={(e) => setBottomGas(e.target.value)} placeholder="예: Trimix 21/35" />
            </div>
            <div>
              <div style={{ fontSize: 11, fontWeight: 800, color: '#2A4A72', marginBottom: 3 }}>He (%)</div>
              <input type="number" className="input-box" value={hePct} onChange={(e) => setHePct(e.target.value)} />
            </div>
          </div>
          <div style={{ marginBottom: 8 }}>
            <div style={{ fontSize: 11, fontWeight: 800, color: '#2A4A72', marginBottom: 3 }}>감압 / 스테이지 가스</div>
            <input className="input-box" value={decoGas} onChange={(e) => setDecoGas(e.target.value)} placeholder="예: EAN50 + O2 100%" />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: techConfig === 'ccr' ? 'repeat(4, 1fr)' : 'repeat(3, 1fr)', gap: 6 }}>
            <div>
              <div style={{ fontSize: 10, fontWeight: 800, color: '#2A4A72', marginBottom: 2 }}>TTS (분)</div>
              <input type="number" className="input-box" style={{ padding: '0 8px' }} value={ttsMin} onChange={(e) => setTtsMin(e.target.value)} />
            </div>
            <div>
              <div style={{ fontSize: 10, fontWeight: 800, color: '#2A4A72', marginBottom: 2 }}>GF (Low/Hi)</div>
              <input className="input-box" style={{ padding: '0 8px' }} value={gfSetting} onChange={(e) => setGfSetting(e.target.value)} />
            </div>
            <div>
              <div style={{ fontSize: 10, fontWeight: 800, color: '#2A4A72', marginBottom: 2 }}>CNS (%)</div>
              <input type="number" className="input-box" style={{ padding: '0 8px' }} value={cnsPct} onChange={(e) => setCnsPct(e.target.value)} />
            </div>
            {techConfig === 'ccr' && (
              <div>
                <div style={{ fontSize: 10, fontWeight: 800, color: '#2A4A72', marginBottom: 2 }}>SP (PO₂)</div>
                <input type="number" step="0.1" className="input-box" style={{ padding: '0 8px' }} value={ccrSetpoint} onChange={(e) => setCcrSetpoint(e.target.value)} />
              </div>
            )}
          </div>
          <div style={{ fontSize: 10, color: '#4A6B82', marginTop: 8 }}>
            참고 기록용이며 감압 알고리즘 계산·다이브 플래닝을 대체하지 않습니다.
          </div>
        </div>
      )}

      {/* 4C. FREEDIVING SPECIALIZED MODULE (AIDA/Molchanovs/Garmin standard) */}
      {activeMode === 'freedive' && (
        <div className="card" style={{ borderColor: '#7B4FD6', background: '#F7F3FD' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
            <strong style={{ fontSize: 14, color: '#5B35AD' }}>프리다이빙 전용 세션 데이터</strong>
            <span className="pill" style={{ background: '#7B4FD6', color: '#fff' }}>AIDA · Molchanovs</span>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 8 }}>
            <div>
              <div style={{ fontSize: 11, fontWeight: 800, color: '#5B35AD', marginBottom: 3 }}>종목 (Discipline)</div>
              <select className="input-box" value={fdDiscipline} onChange={(e) => setFdDiscipline(e.target.value as FreediveDiscipline)}>
                <option value="CWT">CWT (모노핀/고정웨이트)</option>
                <option value="CWTB">CWTB (바이핀)</option>
                <option value="CNF">CNF (노핀)</option>
                <option value="FIM">FIM (프리이머전)</option>
                <option value="STA">STA (스태틱)</option>
                <option value="DYN">DYN / DYNB (다이나믹)</option>
                <option value="DNF">DNF (노핀 다이나믹)</option>
              </select>
            </div>
            <div>
              <div style={{ fontSize: 11, fontWeight: 800, color: '#5B35AD', marginBottom: 3 }}>이퀄라이징 방식</div>
              <select className="input-box" value={fdEqualization} onChange={(e) => setFdEqualization(e.target.value as EqualizationType)}>
                <option value="frenzel">Frenzel (프렌젤)</option>
                <option value="mouthfill">Mouthfill (마우스필)</option>
                <option value="hands_free">Hands-free (BTV)</option>
                <option value="valsalva">Valsalva (발살바)</option>
              </select>
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 8 }}>
            <div>
              <div style={{ fontSize: 11, fontWeight: 800, color: '#5B35AD', marginBottom: 3 }}>총 드롭 횟수 (Drops)</div>
              <input type="number" className="input-box" value={fdDrops} onChange={(e) => setFdDrops(e.target.value)} />
            </div>
            <div>
              <div style={{ fontSize: 11, fontWeight: 800, color: '#5B35AD', marginBottom: 3 }}>넥 웨이트 (kg)</div>
              <input type="number" step="0.5" className="input-box" value={fdNeckWeight} onChange={(e) => setFdNeckWeight(e.target.value)} />
            </div>
          </div>
          <input className="input-box" style={{ marginBottom: 8, fontSize: 13 }} placeholder="컨트랙션 시작 시점 / 편안함 메모 (선택)" value={fdContraction} onChange={(e) => setFdContraction(e.target.value)} />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginBottom: 8 }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, fontWeight: 800 }}>
              <input type="checkbox" checked={fdBuddyPresent} onChange={(e) => setFdBuddyPresent(e.target.checked)} />
              세이프티 버디 동반 확인 (원업 원다운)
            </label>
            {fdBuddyPresent && (
              <input className="input-box" style={{ minHeight: 38, fontSize: 12 }} placeholder="세이프티 버디 이름/핸들" value={fdSafetyBuddy} onChange={(e) => setFdSafetyBuddy(e.target.value)} />
            )}
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, fontWeight: 700 }}>
              <input type="checkbox" checked={fdRecoveryOk} onChange={(e) => setFdRecoveryOk(e.target.checked)} />
              출수 후 회복호흡(Recovery Breathing) 정상 완료
            </label>
          </div>
          {!fdBuddyPresent && (
            <div className="card card-danger" style={{ padding: 8, margin: 0, fontSize: 11, fontWeight: 800 }}>
              버디 없는 세션은 기록만 저장되며 랭킹·PB·뱃지에 반영되지 않습니다.
            </div>
          )}
        </div>
      )}

      {/* 5. 장비 & 나이트록스 (선택) */}
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontWeight: 800, fontSize: 14 }}>
            <AppIcon name="gear" size={16} color="#0D9E88" />
            <span>장비 · 가스</span>
            <OptBadge />
          </div>
          {nitroxMod !== null && mode === 'scuba' && (
            <span className="pill" style={{ background: '#FFF3DF', color: '#9B6207' }}>MOD {nitroxMod}m</span>
          )}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 84px', gap: 8, marginBottom: 8 }}>
          <select className="input-box" value={suit} onChange={(e) => setSuit(e.target.value)}>
            {SUIT_OPTIONS.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
          <input type="number" step="0.5" className="input-box" value={weightKg} onChange={(e) => setWeightKg(e.target.value)} aria-label="웨이트 kg" />
        </div>

        {mode === 'scuba' && (
          <>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 8 }}>
              <select className="input-box" value={tank} onChange={(e) => setTank(e.target.value)}>
                {TANK_OPTIONS.map((tk) => <option key={tk} value={tk}>{tk}</option>)}
              </select>
              <select className="input-box" value={entryType} onChange={(e) => setEntryType(e.target.value as EntryType)}>
                <option value="boat">보트 입수</option>
                <option value="shore">비치 입수</option>
                <option value="drift">드리프트</option>
                <option value="liveaboard">리브어보드</option>
              </select>
            </div>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
              {(['AIR', 'EAN32', 'EAN36', 'CUSTOM'] as GasMixType[]).map((mix) => (
                <button
                  key={mix}
                  type="button"
                  className="pill"
                  onClick={() => {
                    setGasMix(mix);
                    if (mix === 'AIR') setO2Pct(21);
                    if (mix === 'EAN32') setO2Pct(32);
                    if (mix === 'EAN36') setO2Pct(36);
                  }}
                  style={{
                    minHeight: 38,
                    cursor: 'pointer',
                    border: '1.5px solid',
                    borderColor: gasMix === mix ? 'var(--c-primary)' : 'var(--c-border)',
                    background: gasMix === mix ? 'var(--c-primary-soft)' : 'var(--c-surface)',
                    color: 'var(--c-text)',
                  }}
                >
                  {mix === 'AIR' ? 'Air 21%' : mix === 'CUSTOM' ? `O₂ ${o2Pct}%` : mix}
                </button>
              ))}
            </div>
          </>
        )}

        <div style={{ display: 'flex', gap: 6 }}>
          {([['calm', '조류 약'], ['moderate', '조류 보통'], ['strong', '조류 강']] as const).map(([lv, label]) => (
            <button
              key={lv}
              type="button"
              className="pill"
              onClick={() => setCurrentLevel(lv)}
              style={{
                flex: 1,
                justifyContent: 'center',
                minHeight: 38,
                cursor: 'pointer',
                border: '1.5px solid',
                borderColor: currentLevel === lv ? 'var(--c-primary)' : 'var(--c-border)',
                background: currentLevel === lv ? 'var(--c-primary-soft)' : 'var(--c-surface)',
                color: 'var(--c-text)',
              }}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* 6. 다이빙 메모 (생물 도감 위로 배치!) */}
      <div className="card card-paper">
        <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontWeight: 800, fontSize: 14, marginBottom: 8 }}>
          <AppIcon name="camera" size={16} color="#C2621F" />
          <span>다이빙 메모</span>
          <OptBadge />
        </div>
        <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, minHeight: 48, borderRadius: 14, border: '1.5px dashed var(--p-border)', cursor: 'pointer', fontWeight: 800, fontSize: 13, marginBottom: 8 }}>
          <AppIcon name="camera" size={16} />
          <span>수중 사진 추가</span>
          <input type="file" accept="image/*" style={{ display: 'none' }} onChange={(e) => void handlePhotoPick(e.target.files?.[0] ?? null)} />
        </label>

        {photoPreviewUrl && (
          <div style={{ marginBottom: 8 }}>
            <img src={photoPreviewUrl} alt="Dive preview" style={{ width: '100%', borderRadius: 12, maxHeight: 170, objectFit: 'cover' }} />
            {photoInfo && <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--c-primary-deep)' }}>{photoInfo}</div>}
          </div>
        )}

        <input className="input-paper" placeholder="메모 1 — 포인트 특징 · 시야 · 기억할 장면" value={note1} onChange={(e) => setNote1(e.target.value)} />
        <input className="input-paper" placeholder="메모 2 — 함께한 순간이나 인상 깊었던 점" value={note2} onChange={(e) => setNote2(e.target.value)} />
        <input className="input-paper" placeholder="메모 3 — 다음 다이빙 참고 메모" value={note3} onChange={(e) => setNote3(e.target.value)} />

        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
          {MOODS.map((m) => {
            const on = moods.includes(m);
            return (
              <button
                key={m}
                type="button"
                className="pill"
                onClick={() => setMoods((prev) => (on ? prev.filter((x) => x !== m) : prev.length < 3 ? [...prev, m] : prev))}
                style={{
                  minHeight: 36,
                  cursor: 'pointer',
                  border: '1.5px solid',
                  borderColor: on ? 'var(--c-primary)' : 'var(--p-border)',
                  background: on ? 'var(--c-primary-soft)' : 'transparent',
                }}
              >
                {m}
              </button>
            );
          })}
        </div>
      </div>

      {/* 7. 생물 도감 (선택) */}
      <div className="card">
        <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontWeight: 800, fontSize: 14, marginBottom: 6 }}>
          <AppIcon name="species" size={16} color="#0D9E88" />
          <span>생물 도감 ({matchedRegion.nameKo})</span>
          <OptBadge />
        </div>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 10 }}>
          {matchedRegion.species.map((sp) => {
            const label = locale === 'ko' ? sp.commonKo : sp.commonEn;
            const picked = species.includes(sp.commonEn) || species.includes(label);
            return (
              <button
                key={sp.scientificName}
                type="button"
                className="pill"
                onClick={() =>
                  setSpecies((prev) =>
                    picked ? prev.filter((x) => x !== sp.commonEn && x !== label) : [...prev, sp.commonEn],
                  )
                }
                style={{
                  minHeight: 40,
                  padding: '4px 10px 4px 6px',
                  cursor: 'pointer',
                  border: '1.5px solid',
                  borderColor: picked ? 'var(--c-primary)' : 'var(--c-border)',
                  background: picked ? 'var(--c-primary-soft)' : 'var(--c-surface)',
                  color: 'var(--c-text)',
                }}
              >
                <SpeciesIcon iconKey={sp.iconKey} size={22} />
                <span>{label}</span>
                {picked && <AppIcon name="check" size={12} color="#0D9E88" />}
              </button>
            );
          })}
        </div>

        <div style={{ display: 'flex', gap: 6, marginBottom: species.length ? 8 : 0 }}>
          <input
            className="input-box"
            placeholder={ui('log.manual_species_ph')}
            value={manualSpeciesInput}
            onChange={(e) => setManualSpeciesInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                addManualSpecies();
              }
            }}
          />
          <button type="button" className="btn btn-white btn-sm" onClick={addManualSpecies}>
            {ui('log.add')}
          </button>
        </div>

        {species.length > 0 && (
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {species.map((sp) => (
              <button
                key={sp}
                type="button"
                className="pill"
                style={{ border: 'none', cursor: 'pointer', background: '#17323D', color: '#fff', padding: '4px 10px 4px 5px' }}
                onClick={() => setSpecies((prev) => prev.filter((x) => x !== sp))}
              >
                <SpeciesIcon speciesName={sp} size={18} />
                <span>{sp} ×</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* 8. 함께한 버디 (선택) */}
      <div className="card">
        <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontWeight: 800, fontSize: 14, marginBottom: 8 }}>
          <AppIcon name="user" size={16} color="#0D9E88" />
          <span>함께한 버디</span>
          <OptBadge />
        </div>

        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
          {DEV_BUDDY_FRIENDS.map((f) => {
            const on = taggedHandles.some((b) => b.handle === f.handle);
            return (
              <button
                key={f.handle}
                type="button"
                className="pill"
                onClick={() =>
                  setTaggedHandles((prev) =>
                    on ? prev.filter((x) => x.handle !== f.handle) : [...prev, f],
                  )
                }
                style={{
                  minHeight: 36,
                  cursor: 'pointer',
                  border: '1.5px solid',
                  borderColor: on ? 'var(--c-primary)' : 'var(--c-border)',
                  background: on ? 'var(--c-primary-soft)' : 'var(--c-surface)',
                  color: 'var(--c-text)',
                }}
              >
                <span>{f.handle}</span>
                <span style={{ opacity: 0.7 }}>{f.displayName}</span>
                {on && <AppIcon name="check" size={12} color="#0D9E88" />}
              </button>
            );
          })}
        </div>

        <div style={{ display: 'flex', gap: 6, marginBottom: taggedHandles.length ? 8 : 0 }}>
          <input
            className="input-box"
            placeholder="@버디 핸들 또는 이름 입력"
            value={customBuddyInput}
            onChange={(e) => setCustomBuddyInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                addCustomBuddy();
              }
            }}
          />
          <button type="button" className="btn btn-white btn-sm" onClick={addCustomBuddy}>
            추가
          </button>
        </div>

        {taggedHandles.length > 0 && (
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {taggedHandles.map((b) => (
              <button
                key={b.handle}
                type="button"
                className="pill"
                style={{ border: 'none', cursor: 'pointer', background: '#17323D', color: '#fff' }}
                onClick={() => setTaggedHandles((prev) => prev.filter((x) => x.handle !== b.handle))}
              >
                {b.handle} ({b.displayName}) ×
              </button>
            ))}
          </div>
        )}
      </div>

      <button type="submit" disabled={saving} className="btn btn-primary">
        <AppIcon name="check" size={18} color="#fff" />
        <span>{saving ? '저장 중…' : '다이브 로그 저장하기'}</span>
      </button>

      <DestinationPickerModal
        open={regionPickerOpen}
        title="다이빙 지역 선택 (필수)"
        selectedId={matchedRegion.id}
        onSelect={(opt) => {
          if (opt?.region) {
            setRegion(opt.region.nameEn);
            setCountry(opt.region.countryCode);
            if (opt.region.sites[0]) setSite(opt.region.sites[0].name);
          }
        }}
        onClose={() => setRegionPickerOpen(false)}
      />
    </form>
  );
}
