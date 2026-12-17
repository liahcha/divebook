import { useState } from 'react';
import {
  DIVE_AGENCIES_BY_TRACK,
  getPlanEntitlements,
  WORLD_LANGUAGES,
  type DevAccountProfile,
  type DiveComputerBrand,
  type DiverLicense,
  type DiverTrack,
  type DrinkingStyle,
  type EntryType,
  type GasMixType,
  type GenderType,
  type SmokingStyle,
  type TravelBudgetStyle,
  type UserDiveSettings,
  type UserRole,
} from '@divebook/domain';
import { AppIcon } from '../../components/AppIcon';
import { BubuSvg } from '../../components/BubuSvg';
import { DIVE_COMPUTER_PRESETS, pairDiveComputer, parseDiveComputerFile, type ImportedComputerDive } from '../../lib/dive-computer';
import { compressDivePhotoToWebP } from '../../lib/image-compress';
import { isFirebaseConfigured } from '../../lib/firebase';

interface SettingsScreenProps {
  profile: DevAccountProfile;
  settings: UserDiveSettings;
  locale: string;
  embedded?: boolean;
  section?: 'all' | 'profile' | 'settings';
  onUpdateProfile: (next: DevAccountProfile) => void;
  onChangeLocale: (lang: string) => void;
  onSaveSettings: (next: UserDiveSettings) => void;
  onBack: () => void;
  onImportToNewLog: (dive: ImportedComputerDive) => void;
  onLogout: () => void;
  onToast: (msg: string) => void;
}

const AGENCIES = ['PADI', 'SSI', 'NAUI', 'CMAS', 'SDI/TDI', 'RAID', 'BSAC', 'AIDA', 'Molchanovs'];
const CERT_LEVELS = [
  'Open Water',
  'Advanced OW',
  'Rescue Diver',
  'Divemaster',
  'Instructor',
  'Course Director',
  'AIDA 2 / 3',
  'AIDA 4 / Instructor',
];
const SUIT_OPTIONS = ['3mm 풀슈트', '5mm 풀슈트', '7mm 풀슈트', '3mm 쇼티', '드라이슈트', '래쉬가드'];
const TANK_OPTIONS = ['12L 알루미늄', '11L 알루미늄', '10L 스틸', '15L 스틸', '더블탱크'];

export function SettingsScreen({
  profile,
  settings,
  locale,
  embedded = false,
  section = 'all',
  onUpdateProfile,
  onChangeLocale,
  onSaveSettings,
  onBack,
  onImportToNewLog,
  onLogout,
  onToast,
}: SettingsScreenProps) {
  const [profDraft, setProfDraft] = useState<DevAccountProfile>(() => ({ ...profile }));
  const [newLicTrack, setNewLicTrack] = useState<DiverTrack>('technical');
  const [newLicAgency, setNewLicAgency] = useState<string>('TDI');
  const [newLicLevel, setNewLicLevel] = useState<string>('Advanced Nitrox & Deco');
  const [newLicCert, setNewLicCert] = useState<string>('');
  const [draft, setDraft] = useState<UserDiveSettings>(() => structuredClone(settings));
  const [selectedBrand, setSelectedBrand] = useState<Exclude<DiveComputerBrand, 'none'>>(
    settings.computer.brand === 'none' ? 'perdix' : settings.computer.brand,
  );
  const activePreset = DIVE_COMPUTER_PRESETS.find((p) => p.brand === selectedBrand) ?? DIVE_COMPUTER_PRESETS[0];
  const [selectedModel, setSelectedModel] = useState<string>(
    settings.computer.brand === selectedBrand ? settings.computer.modelName : activePreset.models[0],
  );
  const [pairing, setPairing] = useState(false);

  async function handleAvatarUpload(file: File | null) {
    if (!file) return;
    try {
      const blob = await compressDivePhotoToWebP(file, 320, 0.82);
      const dataUrl = await new Promise<string>((resolve) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.readAsDataURL(blob);
      });
      const updated = { ...profDraft, avatarUrl: dataUrl };
      setProfDraft(updated);
      onUpdateProfile(updated);
      onToast('프로필 사진을 업데이트했어요!');
    } catch {
      onToast('프로필 사진 처리에 실패했습니다.');
    }
  }

  const entitlements = getPlanEntitlements(profile.subscriptionPlan);

  async function handlePair() {
    if (!entitlements.canSyncDiveComputer) {
      onToast('다이브 컴퓨터 연동은 오픈워터 이상 플랜에서 이용할 수 있어요!');
      return;
    }
    setPairing(true);
    try {
      const res = await pairDiveComputer(selectedBrand, selectedModel);
      const updated: UserDiveSettings = { ...draft, computer: res.config };
      setDraft(updated);
      onSaveSettings(updated);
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
    onSaveSettings(updated);
    onToast('다이브 컴퓨터 연동을 해제했어요.');
  }

  function handleGasChange(mix: GasMixType) {
    const o2 = mix === 'AIR' ? 21 : mix === 'EAN32' ? 32 : mix === 'EAN36' ? 36 : draft.defaults.o2Pct;
    setDraft((prev) => ({ ...prev, defaults: { ...prev.defaults, gasMix: mix, o2Pct: o2 } }));
  }

  const showProfile = section === 'all' || section === 'profile';
  const showSettings = section === 'all' || section === 'settings';

  return (
    <div>
      {!embedded && (
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <button className="pill" style={{ border: 'none', cursor: 'pointer', minHeight: 40 }} onClick={onBack}>
            <AppIcon name="back" size={16} /> 뒤로
          </button>
          <strong style={{ fontSize: 16 }}>프로필 · 라이선스 · 설정</strong>
          <button
            className="pill"
            style={{ border: 'none', cursor: 'pointer', minHeight: 38, background: '#FDEEEF', color: '#842029' }}
            onClick={onLogout}
          >
            <AppIcon name="logout" size={14} color="#842029" />
          </button>
        </div>
      )}

      {/* 1. 내 프로필 & 사진 & 다이빙 라이선스 */}
      {showProfile && (
      <div className="card">
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 14 }}>
          <label style={{ position: 'relative', cursor: 'pointer', flexShrink: 0 }}>
            {profDraft.avatarUrl ? (
              <img
                src={profDraft.avatarUrl}
                alt="Profile"
                style={{ width: 68, height: 68, borderRadius: '50%', objectFit: 'cover', border: '2.5px solid var(--c-primary)' }}
              />
            ) : (
              <div style={{ width: 68, height: 68, borderRadius: '50%', background: 'var(--c-primary-soft)', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '2px dashed var(--c-primary)' }}>
                <BubuSvg stage={profDraft.bubuStage} expression="happy" size={56} />
              </div>
            )}
            <span
              style={{
                position: 'absolute',
                right: -2,
                bottom: -2,
                width: 24,
                height: 24,
                borderRadius: '50%',
                background: '#17323D',
                color: '#fff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <AppIcon name="camera" size={13} color="#fff" />
            </span>
            <input type="file" accept="image/*" style={{ display: 'none' }} onChange={(e) => void handleAvatarUpload(e.target.files?.[0] ?? null)} />
          </label>
          <div style={{ flex: 1 }}>
            <strong style={{ fontSize: 16, display: 'block' }}>{profDraft.displayName}</strong>
            <div style={{ fontSize: 12, color: 'var(--c-text-sub)', fontWeight: 700 }}>{profDraft.email}</div>
            <div style={{ marginTop: 4, display: 'flex', gap: 4, flexWrap: 'wrap' }}>
              <span className="pill">{profDraft.agency} · {profDraft.level}</span>
              <span className="pill" style={{ background: '#F3FAFC', color: 'var(--c-text-sub)' }}>
                {isFirebaseConfigured ? '클라우드 동기화' : '기기 저장'}
              </span>
            </div>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 8 }}>
          <div>
            <div style={{ fontSize: 11, fontWeight: 800, color: 'var(--c-text-sub)', marginBottom: 3 }}>이름 / 닉네임</div>
            <input className="input-box" value={profDraft.displayName} onChange={(e) => setProfDraft({ ...profDraft, displayName: e.target.value })} />
          </div>
          <div>
            <div style={{ fontSize: 11, fontWeight: 800, color: 'var(--c-text-sub)', marginBottom: 3 }}>핸들</div>
            <input className="input-box" value={profDraft.handle} onChange={(e) => setProfDraft({ ...profDraft, handle: e.target.value })} />
          </div>
        </div>

        <div style={{ marginBottom: 10 }}>
          <div style={{ fontSize: 11, fontWeight: 800, color: 'var(--c-text-sub)', marginBottom: 3 }}>소개 (Bio)</div>
          <input className="input-box" placeholder="좋아하는 바다나 다이빙 스타일…" value={profDraft.bio ?? ''} onChange={(e) => setProfDraft({ ...profDraft, bio: e.target.value })} />
        </div>

        {/* 내 다이빙 · 여행 성향 프로필 (로그수 · MBTI · 성별 · 여행지출 · 주량 · 흡연여부) */}
        <div style={{ background: '#F4FAFC', borderRadius: 14, padding: 11, border: '1px solid var(--c-border)', marginBottom: 12 }}>
          <div style={{ fontSize: 12, fontWeight: 900, color: '#0D9E88', marginBottom: 8 }}>
            여행 · 동행 성향 정보
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 6, marginBottom: 8 }}>
            <div>
              <div style={{ fontSize: 10.5, fontWeight: 800, color: 'var(--c-text-sub)', marginBottom: 2 }}>누적 로그 수</div>
              <input
                type="number"
                min={0}
                className="input-box"
                style={{ minHeight: 38, padding: '0 8px', fontSize: 13 }}
                value={profDraft.logCount ?? 0}
                onChange={(e) => setProfDraft({ ...profDraft, logCount: Number(e.target.value) || 0 })}
              />
            </div>
            <div>
              <div style={{ fontSize: 10.5, fontWeight: 800, color: 'var(--c-text-sub)', marginBottom: 2 }}>MBTI</div>
              <select
                className="input-box"
                style={{ minHeight: 38, padding: '0 6px', fontSize: 12.5 }}
                value={profDraft.mbti ?? 'ENFP'}
                onChange={(e) => setProfDraft({ ...profDraft, mbti: e.target.value })}
              >
                {['ENFP', 'INFP', 'ENFJ', 'INFJ', 'ENTP', 'INTP', 'ENTJ', 'INTJ', 'ESFP', 'ISFP', 'ESTP', 'ISTP', 'ESFJ', 'ISFJ', 'ESTJ', 'ISTJ'].map((m) => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </select>
            </div>
            <div>
              <div style={{ fontSize: 10.5, fontWeight: 800, color: 'var(--c-text-sub)', marginBottom: 2 }}>성별</div>
              <select
                className="input-box"
                style={{ minHeight: 38, padding: '0 6px', fontSize: 12.5 }}
                value={profDraft.gender ?? 'private'}
                onChange={(e) => setProfDraft({ ...profDraft, gender: e.target.value as GenderType })}
              >
                <option value="female">여성</option>
                <option value="male">남성</option>
                <option value="private">비공개</option>
              </select>
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 6 }}>
            <div>
              <div style={{ fontSize: 10.5, fontWeight: 800, color: 'var(--c-text-sub)', marginBottom: 2 }}>여행 지출</div>
              <select
                className="input-box"
                style={{ minHeight: 38, padding: '0 4px', fontSize: 12 }}
                value={profDraft.budgetStyle ?? 'balanced'}
                onChange={(e) => setProfDraft({ ...profDraft, budgetStyle: e.target.value as TravelBudgetStyle })}
              >
                <option value="value">가성비 알뜰</option>
                <option value="balanced">적당히 균형</option>
                <option value="premium">여유·프리미엄</option>
              </select>
            </div>
            <div>
              <div style={{ fontSize: 10.5, fontWeight: 800, color: 'var(--c-text-sub)', marginBottom: 2 }}>주량</div>
              <select
                className="input-box"
                style={{ minHeight: 38, padding: '0 4px', fontSize: 12 }}
                value={profDraft.drinking ?? 'light'}
                onChange={(e) => setProfDraft({ ...profDraft, drinking: e.target.value as DrinkingStyle })}
              >
                <option value="none">안 마심</option>
                <option value="light">가볍게 1~2잔</option>
                <option value="moderate">적당히 즐김</option>
                <option value="enjoy">애주가</option>
              </select>
            </div>
            <div>
              <div style={{ fontSize: 10.5, fontWeight: 800, color: 'var(--c-text-sub)', marginBottom: 2 }}>흡연 여부</div>
              <select
                className="input-box"
                style={{ minHeight: 38, padding: '0 4px', fontSize: 12 }}
                value={profDraft.smoking ?? 'non_smoker'}
                onChange={(e) => setProfDraft({ ...profDraft, smoking: e.target.value as SmokingStyle })}
              >
                <option value="non_smoker">비흡연</option>
                <option value="vape">전자담배</option>
                <option value="smoker">흡연</option>
              </select>
            </div>
          </div>
        </div>

        {/* 다이빙 라이선스 에이전시 / 등급 / 번호 */}
        <div style={{ fontSize: 12, fontWeight: 800, marginBottom: 6, display: 'flex', alignItems: 'center', gap: 5 }}>
          <AppIcon name="award" size={15} color="#0D9E88" />
          <span>다이빙 라이선스 (에이전시 · 등급 · 자격번호)</span>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 8 }}>
          <select className="input-box" value={profDraft.agency} onChange={(e) => setProfDraft({ ...profDraft, agency: e.target.value })}>
            {AGENCIES.map((ag) => <option key={ag} value={ag}>{ag}</option>)}
          </select>
          <select className="input-box" value={profDraft.level} onChange={(e) => setProfDraft({ ...profDraft, level: e.target.value })}>
            {CERT_LEVELS.map((lv) => <option key={lv} value={lv}>{lv}</option>)}
          </select>
        </div>
        <input
          className="input-box"
          style={{ marginBottom: 10 }}
          placeholder="라이선스 번호 (선택 · 예: PADI-26018492)"
          value={profDraft.certNumber ?? ''}
          onChange={(e) => setProfDraft({ ...profDraft, certNumber: e.target.value })}
        />

        {/* 역할 모드 (다이버 / 강사 / 리조트 오너) */}
        <div style={{ fontSize: 12, fontWeight: 800, marginBottom: 6 }}>계정 역할 (뷰 전환)</div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6, marginBottom: 12 }}>
          {([
            ['diver', '다이버'],
            ['instructor', '강사'],
            ['resort', '리조트 오너'],
          ] as Array<[UserRole, string]>).map(([r, label]) => (
            <button
              key={r}
              type="button"
              onClick={() => setProfDraft({ ...profDraft, role: r, isInstructor: r !== 'diver' })}
              style={{
                minHeight: 42,
                borderRadius: 12,
                border: '1.5px solid',
                borderColor: profDraft.role === r ? 'var(--c-primary)' : 'var(--c-border)',
                background: profDraft.role === r ? 'var(--c-primary-soft)' : 'var(--c-surface)',
                fontWeight: 800,
                fontSize: 12,
                cursor: 'pointer',
              }}
            >
              {label}
            </button>
          ))}
        </div>

        {/* 다중 트랙 라이선스 관리 (레크레이셔널 · 테크니컬 · 프리다이빙 · 강사/단체 구분) */}
        <div style={{ background: '#F4F9FB', borderRadius: 14, padding: 10, marginBottom: 12, border: '1px solid var(--c-border)' }}>
          <div style={{ fontSize: 12, fontWeight: 800, marginBottom: 6 }}>
            보유 자격증 목록 (레크 · 테크 · 프리 · 강사 다중 등록)
          </div>
          {(profDraft.licenses ?? []).length > 0 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 5, marginBottom: 8 }}>
              {(profDraft.licenses ?? []).map((lic: DiverLicense) => (
                <div key={lic.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#fff', borderRadius: 10, padding: '6px 9px', border: '1px solid var(--c-border)', fontSize: 12 }}>
                  <div>
                    <strong style={{ color: lic.track === 'technical' ? '#2A4A72' : lic.track === 'freedive' ? '#5B35AD' : '#0D9E88' }}>
                      [{DIVE_AGENCIES_BY_TRACK[lic.track].labelKo}]
                    </strong>{' '}
                    <strong>{lic.agency}</strong> {lic.level}
                    {lic.certNumber && <span style={{ fontSize: 10, color: 'var(--c-text-sub)' }}> ({lic.certNumber})</span>}
                  </div>
                  <button
                    type="button"
                    style={{ border: 'none', background: 'none', color: '#E05A63', fontWeight: 800, cursor: 'pointer' }}
                    onClick={() =>
                      setProfDraft({
                        ...profDraft,
                        licenses: (profDraft.licenses ?? []).filter((x) => x.id !== lic.id),
                      })
                    }
                  >
                    삭제
                  </button>
                </div>
              ))}
            </div>
          )}

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, marginBottom: 6 }}>
            <select
              className="input-box"
              style={{ minHeight: 38, fontSize: 12, padding: '0 8px' }}
              value={newLicTrack}
              onChange={(e) => {
                const tr = e.target.value as DiverTrack;
                setNewLicTrack(tr);
                setNewLicAgency(DIVE_AGENCIES_BY_TRACK[tr].agencies[0]);
                setNewLicLevel(DIVE_AGENCIES_BY_TRACK[tr].levels[0]);
              }}
            >
              <option value="recreational">레크레이셔널 스쿠버</option>
              <option value="technical">테크니컬 다이빙</option>
              <option value="freedive">프리다이빙</option>
            </select>
            <select
              className="input-box"
              style={{ minHeight: 38, fontSize: 12, padding: '0 8px' }}
              value={newLicAgency}
              onChange={(e) => setNewLicAgency(e.target.value)}
            >
              {DIVE_AGENCIES_BY_TRACK[newLicTrack].agencies.map((ag) => (
                <option key={ag} value={ag}>{ag}</option>
              ))}
            </select>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 0.8fr', gap: 6, marginBottom: 6 }}>
            <select
              className="input-box"
              style={{ minHeight: 38, fontSize: 12, padding: '0 8px' }}
              value={newLicLevel}
              onChange={(e) => setNewLicLevel(e.target.value)}
            >
              {DIVE_AGENCIES_BY_TRACK[newLicTrack].levels.map((lv) => (
                <option key={lv} value={lv}>{lv}</option>
              ))}
            </select>
            <input
              className="input-box"
              style={{ minHeight: 38, fontSize: 12, padding: '0 8px' }}
              placeholder="자격번호"
              value={newLicCert}
              onChange={(e) => setNewLicCert(e.target.value)}
            />
          </div>
          <button
            type="button"
            className="btn btn-white btn-sm"
            style={{ width: '100%', minHeight: 36, fontSize: 12 }}
            onClick={() => {
              const next: DiverLicense = {
                id: `lic-${Date.now().toString(36)}`,
                track: newLicTrack,
                agency: newLicAgency,
                level: newLicLevel,
                certNumber: newLicCert.trim() || undefined,
                isInstructorLevel: newLicLevel.toLowerCase().includes('instructor') || newLicLevel.includes('Director'),
              };
              const list = [...(profDraft.licenses ?? []), next];
              setProfDraft({
                ...profDraft,
                licenses: list,
                agency: Array.from(new Set(list.map((l) => l.agency))).join(' / '),
              });
              setNewLicCert('');
              onToast(`${newLicAgency} ${newLicLevel} 자격증을 추가했어요!`);
            }}
          >
            + 보유 자격증 추가
          </button>
        </div>

        <button
          type="button"
          className="btn btn-primary"
          onClick={() => {
            onUpdateProfile(profDraft);
            onToast('프로필과 다이빙 라이선스 정보를 저장했어요!');
          }}
        >
          <AppIcon name="check" size={18} color="#fff" />
          <span>프로필 &amp; 라이선스 저장</span>
        </button>
      </div>
      )}

      {/* 2. 전세계 언어 설정 */}
      {showSettings && (
      <>
      <div className="card">
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 800, fontSize: 15, marginBottom: 6 }}>
          <AppIcon name="globe" size={18} color="#0D9E88" />
          <span>언어 설정 (Language · 16개 언어)</span>
        </div>
        <p style={{ margin: '0 0 8px', fontSize: 12, color: 'var(--c-text-sub)' }}>
          한국어·영어를 비롯해 전세계 주요 다이빙 지역 언어를 선택할 수 있습니다.
        </p>
        <select
          className="input-box"
          value={locale}
          onChange={(e) => {
            onChangeLocale(e.target.value);
            onToast(`언어가 ${WORLD_LANGUAGES.find((l) => l.code === e.target.value)?.nativeName ?? e.target.value}(으)로 변경되었습니다.`);
          }}
        >
          <optgroup label="추천 언어">
            {WORLD_LANGUAGES.filter((l) => l.tier === 'primary').map((l) => (
              <option key={l.code} value={l.code}>{l.nativeName} ({l.englishName})</option>
            ))}
          </optgroup>
          <optgroup label="Global Languages">
            {WORLD_LANGUAGES.filter((l) => l.tier === 'global').map((l) => (
              <option key={l.code} value={l.code}>{l.nativeName} — {l.englishName}</option>
            ))}
          </optgroup>
        </select>
      </div>

      {/* 3. 다이브 컴퓨터 연동 (Perdix / Suunto / Garmin) */}
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 800, fontSize: 15 }}>
            <AppIcon name="computer" size={18} color="#0D9E88" />
            <span>다이브 컴퓨터 연동</span>
          </div>
          <span
            className="pill"
            style={{
              background: !entitlements.canSyncDiveComputer
                ? '#FFF3DF'
                : draft.computer.connected
                  ? 'var(--c-primary-soft)'
                  : '#F3F6F8',
              color: !entitlements.canSyncDiveComputer
                ? '#9B6207'
                : draft.computer.connected
                  ? 'var(--c-primary-deep)'
                  : 'var(--c-text-sub)',
            }}
          >
            {!entitlements.canSyncDiveComputer
              ? '오픈워터+ 전용'
              : draft.computer.connected
                ? draft.computer.modelName
                : '미연결'}
          </span>
        </div>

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
                  minHeight: 52,
                  borderRadius: 14,
                  border: '1.5px solid',
                  borderColor: active ? 'var(--c-primary)' : 'var(--c-border)',
                  background: active ? 'var(--c-primary-soft)' : 'var(--c-surface)',
                  fontWeight: 800,
                  fontSize: 12,
                  cursor: 'pointer',
                }}
              >
                <div>{preset.brand === 'perdix' ? '페르딕스' : preset.brand === 'suunto' ? '순토' : '가민'}</div>
                <div style={{ fontSize: 10, color: 'var(--c-text-sub)' }}>{preset.title.split(' ')[0]}</div>
              </button>
            );
          })}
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
            {pairing ? '검색 중…' : `${selectedModel} 연동 저장`}
          </button>
          {draft.computer.connected && (
            <button type="button" className="btn btn-white btn-sm" onClick={handleDisconnect}>해제</button>
          )}
        </div>

        <div style={{ marginTop: 10, paddingTop: 10, borderTop: '1px dashed var(--c-border)' }}>
          <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, minHeight: 46, borderRadius: 14, border: '1.5px dashed var(--c-border)', cursor: 'pointer', fontSize: 13, fontWeight: 700 }}>
            <AppIcon name="book" size={16} />
            <span>로그 파일 가져오기 ({activePreset.fileHint})</span>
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

      {/* 4. 내 기본 다이빙 세팅 저장 */}
      <div className="card card-paper">
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 800, fontSize: 15, marginBottom: 6 }}>
          <AppIcon name="gear" size={18} color="#C2621F" />
          <span>내 기본 다이빙 세팅 (수트 · 나이트록스)</span>
        </div>

        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 10 }}>
          {SUIT_OPTIONS.map((suit) => (
            <button
              key={suit}
              type="button"
              className="pill"
              onClick={() => setDraft((p) => ({ ...p, defaults: { ...p.defaults, suit } }))}
              style={{
                minHeight: 36,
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

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 10 }}>
          <input
            type="number"
            min={0}
            max={20}
            step={0.5}
            value={draft.defaults.weightKg}
            onChange={(e) => setDraft((p) => ({ ...p, defaults: { ...p.defaults, weightKg: Number(e.target.value) || 0 } }))}
            className="input-box"
            aria-label="웨이트 kg"
          />
          <select
            value={draft.defaults.tank}
            onChange={(e) => setDraft((p) => ({ ...p, defaults: { ...p.defaults, tank: e.target.value } }))}
            className="input-box"
          >
            {TANK_OPTIONS.map((tk) => <option key={tk} value={tk}>{tk}</option>)}
          </select>
        </div>

        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 10 }}>
          {(['AIR', 'EAN32', 'EAN36', 'CUSTOM'] as GasMixType[]).map((mix) => (
            <button
              key={mix}
              type="button"
              className="pill"
              onClick={() => handleGasChange(mix)}
              style={{
                minHeight: 38,
                cursor: 'pointer',
                border: '1.5px solid',
                borderColor: draft.defaults.gasMix === mix ? 'var(--c-primary)' : 'var(--p-border)',
                background: draft.defaults.gasMix === mix ? 'var(--c-primary-soft)' : 'var(--p-surface)',
                color: 'var(--p-text)',
              }}
            >
              {mix === 'AIR' ? 'Air 21%' : mix === 'CUSTOM' ? `O₂ ${draft.defaults.o2Pct}%` : mix}
            </button>
          ))}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8, marginBottom: 12 }}>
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
          <input type="number" value={draft.defaults.startBar} onChange={(e) => setDraft((p) => ({ ...p, defaults: { ...p.defaults, startBar: Number(e.target.value) || 200 } }))} className="input-box" />
          <input type="number" value={draft.defaults.endBar} onChange={(e) => setDraft((p) => ({ ...p, defaults: { ...p.defaults, endBar: Number(e.target.value) || 50 } }))} className="input-box" />
        </div>

        <button
          type="button"
          className="btn btn-primary"
          onClick={() => {
            onSaveSettings(draft);
            onToast('내 기본 다이빙 세팅을 저장했어요!');
          }}
        >
          <AppIcon name="check" size={18} color="#fff" />
          <span>내 기본 세팅 저장</span>
        </button>
      </div>
      {embedded && (
        <button
          type="button"
          className="btn btn-white"
          style={{ color: 'var(--c-danger)', borderColor: 'var(--c-danger)', minHeight: 46 }}
          onClick={onLogout}
        >
          <AppIcon name="logout" size={17} color="#E05A63" />
          <span>로그아웃</span>
        </button>
      )}
      </>
      )}
    </div>
  );
}
