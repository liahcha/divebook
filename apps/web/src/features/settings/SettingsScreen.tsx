import { useState } from 'react';
import type { DiveComputerBrand, EntryType, GasMixType, UserDiveSettings } from '@divebook/domain';
import { DIVE_COMPUTER_PRESETS, pairDiveComputer, parseDiveComputerFile, type ImportedComputerDive } from '../../lib/dive-computer';

interface SettingsScreenProps {
  settings: UserDiveSettings;
  onSave: (next: UserDiveSettings) => void;
  onBack: () => void;
  onImportToNewLog: (dive: ImportedComputerDive) => void;
  onToast: (msg: string) => void;
}

const SUIT_OPTIONS = ['3mm 풀슈트', '5mm 풀슈트', '7mm 풀슈트', '3mm 쇼티', '드라이슈트', '래쉬가드'];
const TANK_OPTIONS = ['12L 알루미늄', '11L 알루미늄', '10L 스틸', '15L 스틸', '더블탱크'];

export function SettingsScreen({ settings, onSave, onBack, onImportToNewLog, onToast }: SettingsScreenProps) {
  const [draft, setDraft] = useState<UserDiveSettings>(() => structuredClone(settings));
  const [selectedBrand, setSelectedBrand] = useState<Exclude<DiveComputerBrand, 'none'>>(
    settings.computer.brand === 'none' ? 'perdix' : settings.computer.brand,
  );
  const activePreset = DIVE_COMPUTER_PRESETS.find((p) => p.brand === selectedBrand) ?? DIVE_COMPUTER_PRESETS[0];
  const [selectedModel, setSelectedModel] = useState<string>(
    settings.computer.brand === selectedBrand ? settings.computer.modelName : activePreset.models[0],
  );
  const [pairing, setPairing] = useState(false);

  async function handlePair() {
    setPairing(true);
    try {
      const res = await pairDiveComputer(selectedBrand, selectedModel);
      const updated: UserDiveSettings = { ...draft, computer: res.config };
      setDraft(updated);
      onSave(updated);
      onToast(res.message);
    } finally {
      setPairing(false);
    }
  }

  function handleDisconnect() {
    const updated: UserDiveSettings = {
      ...draft,
      computer: {
        brand: 'none',
        modelName: '미연결 (수동 입력 기본)',
        connectionType: 'ble',
        connected: false,
        autoImportOnNewLog: false,
      },
    };
    setDraft(updated);
    onSave(updated);
    onToast('다이브 컴퓨터 연동을 해제했어요. 수동 입력이 기본 적용됩니다.');
  }

  function handleGasChange(mix: GasMixType) {
    const o2 = mix === 'AIR' ? 21 : mix === 'EAN32' ? 32 : mix === 'EAN36' ? 36 : draft.defaults.o2Pct;
    setDraft((prev) => ({ ...prev, defaults: { ...prev.defaults, gasMix: mix, o2Pct: o2 } }));
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
        <button className="pill" style={{ border: 'none', cursor: 'pointer', minHeight: 40 }} onClick={onBack}>
          ← 뒤로
        </button>
        <strong style={{ fontSize: 17 }}>⚙️ 다이빙 세팅 &amp; 컴퓨터 연동</strong>
        <span style={{ width: 48 }} />
      </div>

      {/* 1. 다이브 컴퓨터 연동 (Perdix / Suunto / Garmin) */}
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
          <strong style={{ fontSize: 15 }}>⌚ 다이브 컴퓨터 연동</strong>
          <span
            className="pill"
            style={{
              background: draft.computer.connected ? 'var(--c-primary-soft)' : '#F3F6F8',
              color: draft.computer.connected ? 'var(--c-primary-deep)' : 'var(--c-text-sub)',
            }}
          >
            {draft.computer.connected ? `연동됨 · ${draft.computer.modelName}` : '미연결 (수동 기본)'}
          </span>
        </div>

        <p style={{ margin: '0 0 10px', fontSize: 12, color: 'var(--c-text-sub)' }}>
          컴퓨터가 없거나 보트 위에서 연결이 안 될 때는 <strong>수동 입력이 기본</strong>이며, 아래에서 페르딕스·순토·가민을 연동해 두면 로그 작성 시 1탭으로 불러올 수 있습니다.
        </p>

        {/* 브랜드 선택 3종 */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6, marginBottom: 10 }}>
          {DIVE_COMPUTER_PRESETS.map((preset) => {
            const active = selectedBrand === preset.brand;
            return (
              <button
                key={preset.brand}
                type="button"
                onClick={() => {
                  setSelectedBrand(preset.brand);
                  setSelectedModel(preset.models[0]);
                }}
                style={{
                  minHeight: 54,
                  borderRadius: 14,
                  border: '1.5px solid',
                  borderColor: active ? 'var(--c-primary)' : 'var(--c-border)',
                  background: active ? 'var(--c-primary-soft)' : 'var(--c-surface)',
                  fontWeight: 800,
                  fontSize: 12,
                  cursor: 'pointer',
                  padding: '6px 4px',
                }}
              >
                <div>{preset.brand === 'perdix' ? '🟦 페르딕스' : preset.brand === 'suunto' ? '⬛ 순토' : '🟧 가민'}</div>
                <div style={{ fontSize: 10, color: 'var(--c-text-sub)', marginTop: 2 }}>{preset.title.split(' ')[0]}</div>
              </button>
            );
          })}
        </div>

        {/* 모델 선택 */}
        <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--c-text-sub)', marginBottom: 6 }}>
          모델 선택 ({activePreset.description})
        </div>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 12 }}>
          {activePreset.models.map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setSelectedModel(m)}
              className="pill"
              style={{
                minHeight: 38,
                cursor: 'pointer',
                border: '1.5px solid',
                borderColor: selectedModel === m ? 'var(--c-primary)' : 'var(--c-border)',
                background: selectedModel === m ? 'var(--c-primary-soft)' : 'var(--c-surface)',
                color: 'var(--c-text)',
              }}
            >
              {m}
            </button>
          ))}
        </div>

        <div style={{ display: 'flex', gap: 8 }}>
          <button type="button" disabled={pairing} className="btn btn-primary" style={{ flex: 1 }} onClick={() => void handlePair()}>
            {pairing ? '검색 중…' : `🔗 ${selectedModel} 연동 저장`}
          </button>
          {draft.computer.connected && (
            <button type="button" className="btn btn-white btn-sm" onClick={handleDisconnect}>
              해제
            </button>
          )}
        </div>

        {/* 파일 직접 가져오기 (.uddf / .xml / .json / .csv) */}
        <div style={{ marginTop: 10, paddingTop: 10, borderTop: '1px dashed var(--c-border)' }}>
          <label
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 6,
              minHeight: 46,
              borderRadius: 14,
              border: '1.5px dashed var(--c-border)',
              cursor: 'pointer',
              fontSize: 13,
              fontWeight: 700,
              color: 'var(--c-text)',
            }}
          >
            📂 로그 파일로 바로 가져오기 ({activePreset.fileHint})
            <input
              type="file"
              accept=".json,.csv,.xml,.uddf,.fit"
              style={{ display: 'none' }}
              onChange={async (e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                const parsed = await parseDiveComputerFile(file, selectedModel);
                onImportToNewLog(parsed);
              }}
            />
          </label>
        </div>
      </div>

      {/* 2. 내 기본 다이빙 세팅 저장 (수트 / 웨이트 / 탱크 / 나이트록스) */}
      <div className="card card-paper">
        <strong style={{ fontSize: 15, display: 'block', marginBottom: 4 }}>🎒 내 기본 다이빙 세팅 (자동 프리필)</strong>
        <p style={{ margin: '0 0 12px', fontSize: 12, color: 'var(--p-text-sub)' }}>
          한 번 저장해 두면 새 로그 작성 시 수트·웨이트·탱크·나이트록스(EAN) 기본값이 자동으로 채워집니다.
        </p>

        <div style={{ fontSize: 12, fontWeight: 800, marginBottom: 6 }}>수트</div>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 12 }}>
          {SUIT_OPTIONS.map((suit) => (
            <button
              key={suit}
              type="button"
              className="pill"
              onClick={() => setDraft((p) => ({ ...p, defaults: { ...p.defaults, suit } }))}
              style={{
                minHeight: 38,
                cursor: 'pointer',
                border: '1.5px solid',
                borderColor: draft.defaults.suit === suit ? 'var(--c-primary)' : 'var(--p-border)',
                background: draft.defaults.suit === suit ? 'var(--c-primary-soft)' : 'var(--p-surface)',
                color: 'var(--p-text)',
              }}
            >
              {suit}
            </button>
          ))}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 12 }}>
          <div>
            <div style={{ fontSize: 12, fontWeight: 800, marginBottom: 4 }}>웨이트 (kg)</div>
            <input
              type="number"
              min={0}
              max={20}
              step={0.5}
              value={draft.defaults.weightKg}
              onChange={(e) => setDraft((p) => ({ ...p, defaults: { ...p.defaults, weightKg: Number(e.target.value) || 0 } }))}
              className="input-box"
            />
          </div>
          <div>
            <div style={{ fontSize: 12, fontWeight: 800, marginBottom: 4 }}>탱크</div>
            <select
              value={draft.defaults.tank}
              onChange={(e) => setDraft((p) => ({ ...p, defaults: { ...p.defaults, tank: e.target.value } }))}
              className="input-box"
            >
              {TANK_OPTIONS.map((tk) => (
                <option key={tk} value={tk}>{tk}</option>
              ))}
            </select>
          </div>
        </div>

        <div style={{ fontSize: 12, fontWeight: 800, marginBottom: 6 }}>가스 / 나이트록스 (Nitrox)</div>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
          {(['AIR', 'EAN32', 'EAN36', 'CUSTOM'] as GasMixType[]).map((mix) => (
            <button
              key={mix}
              type="button"
              className="pill"
              onClick={() => handleGasChange(mix)}
              style={{
                minHeight: 40,
                cursor: 'pointer',
                border: '1.5px solid',
                borderColor: draft.defaults.gasMix === mix ? 'var(--c-primary)' : 'var(--p-border)',
                background: draft.defaults.gasMix === mix ? 'var(--c-primary-soft)' : 'var(--p-surface)',
                color: 'var(--p-text)',
              }}
            >
              {mix === 'AIR' ? 'Air (21%)' : mix === 'CUSTOM' ? `직접 (${draft.defaults.o2Pct}%)` : mix}
            </button>
          ))}
        </div>

        {draft.defaults.gasMix === 'CUSTOM' && (
          <div style={{ marginBottom: 12 }}>
            <div style={{ fontSize: 12, fontWeight: 700 }}>산소 비율 O₂: {draft.defaults.o2Pct}%</div>
            <input
              type="range"
              min={21}
              max={40}
              value={draft.defaults.o2Pct}
              onChange={(e) => setDraft((p) => ({ ...p, defaults: { ...p.defaults, o2Pct: Number(e.target.value) } }))}
              style={{ width: '100%' }}
            />
          </div>
        )}

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8, marginBottom: 14 }}>
          <div>
            <div style={{ fontSize: 11, fontWeight: 800, marginBottom: 4 }}>입수 방식</div>
            <select
              value={draft.defaults.entryType}
              onChange={(e) => setDraft((p) => ({ ...p, defaults: { ...p.defaults, entryType: e.target.value as EntryType } }))}
              className="input-box"
              style={{ padding: '0 8px' }}
            >
              <option value="boat">보트</option>
              <option value="shore">비치</option>
              <option value="drift">드리프트</option>
              <option value="liveaboard">리브어보드</option>
            </select>
          </div>
          <div>
            <div style={{ fontSize: 11, fontWeight: 800, marginBottom: 4 }}>시작 잔압(bar)</div>
            <input
              type="number"
              value={draft.defaults.startBar}
              onChange={(e) => setDraft((p) => ({ ...p, defaults: { ...p.defaults, startBar: Number(e.target.value) || 200 } }))}
              className="input-box"
            />
          </div>
          <div>
            <div style={{ fontSize: 11, fontWeight: 800, marginBottom: 4 }}>종료 잔압(bar)</div>
            <input
              type="number"
              value={draft.defaults.endBar}
              onChange={(e) => setDraft((p) => ({ ...p, defaults: { ...p.defaults, endBar: Number(e.target.value) || 50 } }))}
              className="input-box"
            />
          </div>
        </div>

        <button
          type="button"
          className="btn btn-primary"
          onClick={() => {
            onSave(draft);
            onToast('기본 다이빙 세팅(수트·웨이트·나이트록스)을 저장했어요!');
          }}
        >
          ✓ 내 기본 세팅 저장하기
        </button>
      </div>
    </div>
  );
}
