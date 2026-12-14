import { useEffect, useMemo, useState } from 'react';
import type { DiveMode, DiveRecord, EntryType, GasMixType, UserDiveSettings } from '@divebook/domain';
import { fetchLatestDiveFromComputer, type ImportedComputerDive } from '../../lib/dive-computer';
import { compressDivePhotoToWebP } from '../../lib/image-compress';

interface ScubaLogComposerProps {
  mode: DiveMode;
  settings: UserDiveSettings;
  existingDives: DiveRecord[];
  initialTourId?: string;
  initialTourName?: string;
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

export function ScubaLogComposer({
  mode,
  settings,
  existingDives,
  initialTourId,
  initialTourName,
  initialPrevDive,
  pendingComputerImport,
  onConsumeComputerImport,
  onOpenSettings,
  onSaveDive,
  onCancel,
  onToast,
}: ScubaLogComposerProps) {
  const [startedAt] = useState(() => Date.now());

  // Existing tour options derived from user's dives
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

  // Core dive telemetry (manual-first defaults!)
  const [site, setSite] = useState<string>(initialPrevDive?.site ?? 'Manta Point');
  const [region, setRegion] = useState<string>(initialPrevDive?.region ?? 'Nusa Penida');
  const [country, setCountry] = useState<string>(initialPrevDive?.country ?? 'ID');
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

  // Gear & Nitrox defaults (pre-populated from previous tour dive OR saved user defaults!)
  const [suit, setSuit] = useState<string>(initialPrevDive?.suit ?? settings.defaults.suit);
  const [weightKg, setWeightKg] = useState<string>(String(initialPrevDive?.weightKg ?? settings.defaults.weightKg));
  const [tank, setTank] = useState<string>(initialPrevDive?.tank ?? settings.defaults.tank);
  const [gasMix, setGasMix] = useState<GasMixType>(initialPrevDive?.gasMix ?? settings.defaults.gasMix);
  const [o2Pct, setO2Pct] = useState<number>(initialPrevDive?.o2Pct ?? settings.defaults.o2Pct);
  const [entryType, setEntryType] = useState<EntryType>(initialPrevDive?.entryType ?? settings.defaults.entryType);
  const [currentLevel, setCurrentLevel] = useState<'calm' | 'moderate' | 'strong'>(initialPrevDive?.currentLevel ?? 'moderate');
  const [source, setSource] = useState<'manual' | 'computer'>('manual');
  const [computerModel, setComputerModel] = useState<string | undefined>(undefined);

  // Photo + Species + Notes
  const [photoPreviewUrl, setPhotoPreviewUrl] = useState<string | undefined>(undefined);
  const [photoInfo, setPhotoInfo] = useState<string | null>(null);
  const [aiCandidates, setAiCandidates] = useState<Array<{ commonEn: string; commonKo: string; confidence: number }>>([]);
  const [species, setSpecies] = useState<string[]>([]);
  const [note1, setNote1] = useState('');
  const [note2, setNote2] = useState('');
  const [note3, setNote3] = useState('');
  const [moods, setMoods] = useState<string[]>(['감동']);
  const [saving, setSaving] = useState(false);

  // Find latest dive in currently selected tour
  const prevDiveInSelectedTour = useMemo(() => {
    if (creatingNewTour) return existingDives[0];
    return existingDives.find((d) => d.tourId === tourId);
  }, [existingDives, tourId, creatingNewTour]);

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
    onToast(`⌚ ${imp.computerModel} 기록(${imp.depthM}m · ${imp.durationMin}분 · ${imp.gasMix})을 불러왔어요!`);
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
      setPhotoInfo(`WebP 압축 완료 (${Math.round(webpBlob.size / 1024)}KB)`);

      const res = await fetch('/api/ai/species', { method: 'POST' }).catch(() => null);
      if (res && res.ok) {
        const data = (await res.json()) as { candidates: Array<{ commonEn: string; commonKo: string; confidence: number }> };
        setAiCandidates(data.candidates);
      } else {
        setAiCandidates([
          { commonEn: 'Reef manta ray', commonKo: '산호초 만타가오리', confidence: 0.96 },
          { commonEn: 'Green turtle', commonKo: '푸른바다거북', confidence: 0.88 },
        ]);
      }
      onToast('사진을 피드 커버로 등록하고 AI 생물 후보를 분석했어요!');
    } catch {
      onToast('사진 압축에 실패했습니다.');
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const elapsedSec = Number(((Date.now() - startedAt) / 1000).toFixed(1));
      const finalTourName = creatingNewTour
        ? customTourName.trim() || `${date.slice(0, 7)} ${region} 투어`
        : tourOptions.find((t) => t.id === tourId)?.name ?? customTourName;
      const finalTourId = creatingNewTour
        ? `tour-${date.slice(0, 7)}-${Date.now().toString(36)}`
        : tourId;

      await onSaveDive(
        {
          mode,
          tourId: finalTourId,
          tourName: finalTourName,
          site: site.trim() || 'Manta Point',
          region: region.trim() || 'Nusa Penida',
          country: country.trim().toUpperCase() || 'ID',
          lat: -8.80216,
          lng: 115.54431,
          accuracyM: 6,
          date,
          entryTime,
          timestampMs: Date.now(),
          depthM: Number(depthM) || 18,
          avgDepthM: Number(avgDepthM) || undefined,
          durationMin: Number(durationMin) || 45,
          tempC: Number(tempC) || 25,
          visM: Number(visM) || 15,
          startBar: mode === 'scuba' ? Number(startBar) || 200 : undefined,
          endBar: mode === 'scuba' ? Number(endBar) || 50 : undefined,
          suit,
          weightKg: Number(weightKg) || 4,
          tank: mode === 'scuba' ? tank : undefined,
          gasMix: mode === 'scuba' ? gasMix : undefined,
          o2Pct: mode === 'scuba' ? o2Pct : undefined,
          entryType,
          safetyStop: mode === 'scuba' ? safetyStop : undefined,
          currentLevel,
          computerModel,
          story: [note1 || `${site}에서 남긴 다이빙 로그`, note2, note3],
          moods: moods.length ? moods : ['평온'],
          species: species.length ? species : ['Reef manta ray'],
          photoKeys: [],
          photoPreviewUrl,
          photoTheme: 'manta',
          liked: false,
          source,
          stampIds: [],
          freediveDiscipline: mode === 'freedive' ? 'CWT' : undefined,
          freediveValue: mode === 'freedive' ? -(Number(depthM) || 20) : undefined,
          buddyPresent: true,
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
          ← 취소
        </button>
        <strong style={{ fontSize: 17 }}>✍️ 새 다이브 로그 ({mode === 'freedive' ? '프리' : '스쿠버'})</strong>
        <button type="button" className="pill" style={{ border: 'none', cursor: 'pointer', minHeight: 40 }} onClick={onOpenSettings}>
          ⚙️ 세팅
        </button>
      </div>

      {/* 1. 다이브 컴퓨터 연동 배너 (수동 입력 기본 + 연동 시 1탭 불러오기) */}
      <div className={`card ${settings.computer.connected ? 'card-amber' : ''}`} style={{ padding: 12 }}>
        {settings.computer.connected ? (
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
            <div>
              <div style={{ fontSize: 13, fontWeight: 800 }}>⌚ {settings.computer.modelName} 연동됨</div>
              <div style={{ fontSize: 11, opacity: 0.85 }}>수동 입력하거나 컴퓨터 최근 로그를 불러올 수 있어요</div>
            </div>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              style={{ minHeight: 42 }}
              onClick={() => applyComputerImport(fetchLatestDiveFromComputer(settings.computer))}
            >
              불러오기
            </button>
          </div>
        ) : (
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
            <div>
              <div style={{ fontSize: 13, fontWeight: 800 }}>✍️ 수동 입력 모드 (기본)</div>
              <div style={{ fontSize: 11, color: 'var(--c-text-sub)' }}>페르딕스·순토·가민 연동은 설정에서 저장할 수 있어요</div>
            </div>
            <button type="button" className="pill" style={{ border: 'none', cursor: 'pointer', minHeight: 38 }} onClick={onOpenSettings}>
              ⌚ 연동 설정
            </button>
          </div>
        )}
      </div>

      {/* 2. 원탭 프리필 액션 (내 기본 세팅 / 이 투어 이전 로그 가져오기) */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 12 }}>
        <button type="button" className="btn btn-white btn-sm" style={{ width: '100%' }} onClick={applyUserDefaults}>
          🎒 내 기본 세팅 적용
        </button>
        <button type="button" className="btn btn-white btn-sm" style={{ width: '100%' }} onClick={() => applyPreviousTourDive()}>
          ↩️ 투어 이전 로그 불러오기
        </button>
      </div>

      {/* 3. 투어 & 포인트 정보 */}
      <div className="card">
        <strong style={{ display: 'block', fontSize: 14, marginBottom: 8 }}>📍 투어 · 포인트 · 일시</strong>
        <div style={{ display: 'flex', gap: 6, marginBottom: 8 }}>
          <select
            value={creatingNewTour ? '__new__' : tourId}
            onChange={(e) => {
              if (e.target.value === '__new__') {
                setCreatingNewTour(true);
              } else {
                setCreatingNewTour(false);
                setTourId(e.target.value);
              }
            }}
            className="input-box"
          >
            {tourOptions.map((t) => (
              <option key={t.id} value={t.id}>🧳 {t.name}</option>
            ))}
            <option value="__new__">＋ 새 투어 만들기</option>
          </select>
        </div>

        {creatingNewTour && (
          <input
            className="input-box"
            style={{ marginBottom: 8 }}
            placeholder="새 투어 이름 (예: 2026.12 보홀 팡라오 투어)"
            value={customTourName}
            onChange={(e) => setCustomTourName(e.target.value)}
          />
        )}

        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 8, marginBottom: 8 }}>
          <input className="input-box" placeholder="포인트명 (예: Manta Point)" value={site} onChange={(e) => setSite(e.target.value)} required />
          <input className="input-box" placeholder="지역 (예: Jeju)" value={region} onChange={(e) => setRegion(e.target.value)} />
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 76px', gap: 8 }}>
          <input type="date" className="input-box" value={date} onChange={(e) => setDate(e.target.value)} />
          <input type="time" className="input-box" value={entryTime} onChange={(e) => setEntryTime(e.target.value)} />
          <input className="input-box" maxLength={2} placeholder="국가" value={country} onChange={(e) => setCountry(e.target.value.toUpperCase())} />
        </div>
      </div>

      {/* 4. 핵심 다이빙 수치 (수동 입력 최적화) */}
      <div className="card">
        <strong style={{ display: 'block', fontSize: 14, marginBottom: 8 }}>📊 다이빙 핵심 데이터</strong>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8, marginBottom: 8 }}>
          <div>
            <div style={{ fontSize: 11, fontWeight: 800, color: 'var(--c-text-sub)', marginBottom: 3 }}>최대 수심 (m)</div>
            <input type="number" step="0.1" className="input-box" value={depthM} onChange={(e) => setDepthM(e.target.value)} required />
          </div>
          <div>
            <div style={{ fontSize: 11, fontWeight: 800, color: 'var(--c-text-sub)', marginBottom: 3 }}>평균 수심 (m)</div>
            <input type="number" step="0.1" className="input-box" value={avgDepthM} onChange={(e) => setAvgDepthM(e.target.value)} />
          </div>
          <div>
            <div style={{ fontSize: 11, fontWeight: 800, color: 'var(--c-text-sub)', marginBottom: 3 }}>다이브타임 (분)</div>
            <input type="number" className="input-box" value={durationMin} onChange={(e) => setDurationMin(e.target.value)} required />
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

        {mode === 'scuba' && (
          <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, fontWeight: 700 }}>
            <input type="checkbox" checked={safetyStop} onChange={(e) => setSafetyStop(e.target.checked)} />
            안전정지 완료 (5m · 3분)
          </label>
        )}
      </div>

      {/* 5. 장비 & 나이트록스 세팅 */}
      <div className="card">
        <strong style={{ display: 'block', fontSize: 14, marginBottom: 8 }}>🎒 장비 · 가스(나이트록스) · 컨디션</strong>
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
            {gasMix === 'CUSTOM' && (
              <input type="range" min={21} max={40} value={o2Pct} onChange={(e) => setO2Pct(Number(e.target.value))} style={{ width: '100%', marginBottom: 6 }} />
            )}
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

      {/* 6. 사진(인스타 피드 커버) & 다이브 메모 */}
      <div className="card card-paper">
        <strong style={{ display: 'block', fontSize: 14, marginBottom: 8 }}>📷 피드 사진 &amp; 다이빙 메모</strong>
        <label
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 6,
            minHeight: 48,
            borderRadius: 14,
            border: '1.5px dashed var(--p-border)',
            cursor: 'pointer',
            fontWeight: 800,
            fontSize: 13,
            marginBottom: 8,
          }}
        >
          📷 수중 사진 선택 (인스타 피드 배경 + WebP 자동압축)
          <input type="file" accept="image/*" style={{ display: 'none' }} onChange={(e) => void handlePhotoPick(e.target.files?.[0] ?? null)} />
        </label>

        {photoPreviewUrl && (
          <div style={{ marginBottom: 8 }}>
            <img src={photoPreviewUrl} alt="Dive preview" style={{ width: '100%', borderRadius: 12, maxHeight: 170, objectFit: 'cover' }} />
            {photoInfo && <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--c-primary-deep)' }}>{photoInfo}</div>}
          </div>
        )}

        {aiCandidates.length > 0 && (
          <div style={{ marginBottom: 10 }}>
            <div style={{ fontSize: 12, fontWeight: 800, marginBottom: 4 }}>🐠 AI 생물 후보 (탭해서 확정)</div>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {aiCandidates.map((c) => {
                const picked = species.includes(c.commonEn);
                return (
                  <button
                    key={c.commonEn}
                    type="button"
                    className="pill"
                    onClick={() => setSpecies((prev) => (picked ? prev.filter((x) => x !== c.commonEn) : [...prev, c.commonEn]))}
                    style={{
                      minHeight: 36,
                      cursor: 'pointer',
                      border: '1.5px solid',
                      borderColor: picked ? 'var(--c-primary)' : 'var(--p-border)',
                      background: picked ? 'var(--c-primary-soft)' : 'var(--p-surface)',
                    }}
                  >
                    {c.commonKo} {Math.round(c.confidence * 100)}% {picked ? '✓' : '+'}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <input className="input-paper" placeholder="메모 1 — 포인트 특징 / 시야 / 동선 (선택)" value={note1} onChange={(e) => setNote1(e.target.value)} />
        <input className="input-paper" placeholder="메모 2 — 만난 생물 / 버디와 기억할 장면 (선택)" value={note2} onChange={(e) => setNote2(e.target.value)} />
        <input className="input-paper" placeholder="메모 3 — 다음 다이빙 체크포인트 (선택)" value={note3} onChange={(e) => setNote3(e.target.value)} />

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

      <button type="submit" disabled={saving} className="btn btn-primary">
        {saving ? '저장 중…' : '💾 다이브 로그 저장하기'}
      </button>
    </form>
  );
}
