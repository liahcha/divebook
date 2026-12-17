import { useMemo, useState } from 'react';
import {
  DEFAULT_FREEDIVE_GOALS,
  formatCopy,
  FREEDIVE_COMPETITIONS,
  type DiveRecord,
  type FreediveCompetition,
  type FreediveTrainingGoal,
} from '@divebook/domain';
import { AppIcon } from '../../components/AppIcon';

interface Props {
  dives: DiveRecord[];
  locale: string;
  onLogNewFreedive: () => void;
  onNotify: (msg: string) => void;
  onRewardXp?: (amount: number, reason: string) => void;
}

const GOALS_STORAGE_KEY = 'divebook_freedive_goals_v1';
const SAVED_COMPS_KEY = 'divebook_freedive_saved_comps_v1';

function loadGoals(): FreediveTrainingGoal[] {
  try {
    const raw = localStorage.getItem(GOALS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as FreediveTrainingGoal[];
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {}
  return DEFAULT_FREEDIVE_GOALS;
}

function loadSavedComps(): string[] {
  try {
    const raw = localStorage.getItem(SAVED_COMPS_KEY);
    if (raw) return JSON.parse(raw) as string[];
  } catch {}
  return ['comp-k26-pool-2027'];
}

const GOAL_CAT_LABEL: Record<FreediveTrainingGoal['category'], { ko: string; en: string; color: string }> = {
  equalization: { ko: '이퀄라이징', en: 'Equalization', color: '#7B4FD6' },
  co2_o2: { ko: '호흡 · 이완', en: 'Breath & Relax', color: '#0D9E88' },
  technique: { ko: '핀닝 · 폼', en: 'Technique', color: '#2A4A72' },
  safety: { ko: '세이프티', en: 'Safety', color: '#C94F3D' },
  mobility: { ko: '유연성', en: 'Mobility', color: '#D98E1B' },
};

function getDaysUntil(isoDate: string): number {
  const target = new Date(`${isoDate}T00:00:00`).getTime();
  const now = Date.now();
  return Math.ceil((target - now) / (1000 * 60 * 60 * 24));
}

export function FreediveHubScreen({ dives, locale, onLogNewFreedive, onNotify, onRewardXp }: Props) {
  const isKo = locale === 'ko';
  const [subTab, setSubTab] = useState<'training' | 'competitions' | 'sessions'>('training');
  const [goals, setGoals] = useState<FreediveTrainingGoal[]>(() => loadGoals());
  const [savedComps, setSavedComps] = useState<string[]>(() => loadSavedComps());
  const [compFilter, setCompFilter] = useState<'all' | 'domestic' | 'international' | 'pool' | 'depth'>('all');
  const [showAddGoal, setShowAddGoal] = useState(false);

  // Add Goal modal fields
  const [gTitle, setGTitle] = useState('');
  const [gCat, setGCat] = useState<FreediveTrainingGoal['category']>('equalization');
  const [gTarget, setGTarget] = useState(8);
  const [gUnit, setGUnit] = useState('회');
  const [gNote, setGNote] = useState('');

  // Prep checklist state for competitions
  const [prepChecks, setPrepChecks] = useState<Record<string, boolean>>({
    med: true,
    reg: true,
    ins: false,
    safety: true,
  });

  const freediveLogs = useMemo(() => dives.filter((d) => d.mode === 'freedive'), [dives]);

  const pbStats = useMemo(() => {
    const valid = freediveLogs.filter((d) => d.buddyPresent);
    const maxBy = (disc: string, fallback: number) => {
      const vals = valid.filter((d) => d.freediveDiscipline === disc).map((d) => d.freediveValue ?? d.depthM);
      return vals.length ? Math.max(...vals) : fallback;
    };
    return {
      CWT: maxBy('CWT', 38),
      FIM: maxBy('FIM', 31),
      STA: maxBy('STA', 252),
      DYN: maxBy('DYN', 86),
    };
  }, [freediveLogs]);

  const totalGoalProgress = useMemo(() => {
    const sumTarget = goals.reduce((acc, g) => acc + Math.max(1, g.targetCount), 0);
    const sumDone = goals.reduce((acc, g) => acc + Math.min(g.targetCount, g.completedCount), 0);
    return {
      done: sumDone,
      target: sumTarget,
      pct: sumTarget > 0 ? Math.round((sumDone / sumTarget) * 100) : 0,
      completedGoals: goals.filter((g) => g.completedCount >= g.targetCount).length,
    };
  }, [goals]);

  const saveGoals = (next: FreediveTrainingGoal[]) => {
    setGoals(next);
    try {
      localStorage.setItem(GOALS_STORAGE_KEY, JSON.stringify(next));
    } catch {}
  };

  const adjustGoal = (id: string, delta: number) => {
    const today = new Date().toISOString().slice(0, 10);
    let newlyCompletedTitle: string | null = null;
    const next = goals.map((g) => {
      if (g.id !== id) return g;
      const prev = g.completedCount;
      const updated = Math.max(0, Math.min(g.targetCount, prev + delta));
      if (prev < g.targetCount && updated >= g.targetCount) {
        newlyCompletedTitle = g.title;
      }
      return { ...g, completedCount: updated, lastCheckedDate: delta > 0 ? today : g.lastCheckedDate };
    });
    saveGoals(next);
    if (newlyCompletedTitle) {
      onNotify(isKo ? `목표 달성! '${newlyCompletedTitle}' 100% 채웠어요!` : `Goal completed: ${newlyCompletedTitle}!`);
      if (onRewardXp) onRewardXp(25, isKo ? '프리다이빙 훈련 목표 달성' : 'Training goal completed');
    } else if (delta > 0) {
      onNotify(isKo ? '훈련 체크인 완료!' : 'Training check-in saved!');
      if (onRewardXp) onRewardXp(5, isKo ? '프리다이빙 훈련 체크인' : 'Training check-in');
    }
  };

  const handleCreateGoal = () => {
    if (!gTitle.trim()) {
      onNotify(isKo ? '훈련 목표 이름을 입력해 주세요.' : 'Please enter a goal title.');
      return;
    }
    const newGoal: FreediveTrainingGoal = {
      id: `fg-${Date.now()}`,
      title: gTitle.trim(),
      category: gCat,
      unit: gUnit.trim() || '회',
      targetCount: Math.max(1, Math.min(60, gTarget)),
      completedCount: 0,
      note: gNote.trim() || (isKo ? '내 페이스에 맞춰 꾸준히 기록하기' : 'Stay relaxed and consistent'),
    };
    saveGoals([newGoal, ...goals]);
    setShowAddGoal(false);
    setGTitle('');
    setGNote('');
    onNotify(isKo ? '새 훈련 목표가 추가되었어요!' : 'Training goal added!');
  };

  const toggleSaveComp = (id: string, name: string) => {
    const exists = savedComps.includes(id);
    const next = exists ? savedComps.filter((x) => x !== id) : [...savedComps, id];
    setSavedComps(next);
    try {
      localStorage.setItem(SAVED_COMPS_KEY, JSON.stringify(next));
    } catch {}
    onNotify(
      exists
        ? isKo
          ? '관심 대회에서 제외했어요.'
          : 'Removed from saved events.'
        : isKo
          ? `'${name}' 관심 대회로 저장했어요.`
          : `Saved '${name}'.`,
    );
  };

  const filteredCompetitions = useMemo(() => {
    return FREEDIVE_COMPETITIONS.filter((c) => {
      if (compFilter === 'domestic') return c.scope === 'domestic';
      if (compFilter === 'international') return c.scope === 'international';
      if (compFilter === 'pool') return c.venueType === 'pool';
      if (compFilter === 'depth') return c.venueType === 'depth';
      return true;
    });
  }, [compFilter]);

  const statusBadge = (st: FreediveCompetition['registrationStatus']) => {
    if (st === 'open') return { text: isKo ? '접수중' : 'Open', bg: '#EAFAF7', fg: '#0D9E88' };
    if (st === 'closing_soon') return { text: isKo ? '마감임박' : 'Closing Soon', bg: '#FFF0F2', fg: '#E05A63' };
    return { text: isKo ? '예정' : 'Upcoming', bg: '#F2ECFE', fg: '#6B3FD0' };
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      {/* Hero Card with PB Summary & 3 Sub-Tabs */}
      <div
        className="card"
        style={{
          marginBottom: 0,
          background: 'linear-gradient(135deg, #341D68 0%, #6339C4 62%, #8C63E8 100%)',
          color: '#fff',
          border: 'none',
          padding: '15px 16px',
        }}
      >
        <div className="row" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <div style={{ fontSize: 18, fontWeight: 900 }}>
              {isKo ? '프리다이빙 훈련 · 대회 허브' : 'Freediving Training & Events'}
            </div>
            <div style={{ fontSize: 12, opacity: 0.88, marginTop: 2 }}>
              {isKo ? '나만의 안전한 훈련 목표와 국내·해외 공식 대회 일정' : 'Personal training habits & AIDA/CMAS competition calendar'}
            </div>
          </div>
          <button
            type="button"
            className="btn-3d btn-amber"
            style={{ minHeight: 38, width: 'auto', padding: '7px 12px', fontSize: 12.5 }}
            onClick={onLogNewFreedive}
          >
            + {isKo ? '세션 기록' : 'Log'}
          </button>
        </div>

        {/* Personal Best Strip (buddy-verified) */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 6, marginTop: 12 }}>
          {[
            { k: 'CWT', v: `-${pbStats.CWT}m` },
            { k: 'FIM', v: `-${pbStats.FIM}m` },
            { k: 'STA', v: `${Math.floor(pbStats.STA / 60)}:${String(pbStats.STA % 60).padStart(2, '0')}` },
            { k: 'DYN', v: `${pbStats.DYN}m` },
          ].map((b) => (
            <div
              key={b.k}
              style={{
                background: 'rgba(255,255,255,0.14)',
                borderRadius: 11,
                padding: '7px 4px',
                textAlign: 'center',
              }}
            >
              <div style={{ fontSize: 10, fontWeight: 800, opacity: 0.82 }}>{b.k} PB</div>
              <div style={{ fontSize: 14, fontWeight: 900, marginTop: 1 }}>{b.v}</div>
            </div>
          ))}
        </div>

        {/* 3 Sub-Tabs */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6, marginTop: 12 }}>
          {[
            { id: 'training' as const, label: isKo ? '훈련 목표' : 'Goals', icon: 'target' as const },
            { id: 'competitions' as const, label: isKo ? '대회 정보' : 'Competitions', icon: 'trophy' as const },
            { id: 'sessions' as const, label: isKo ? `세션 (${freediveLogs.length})` : `Sessions (${freediveLogs.length})`, icon: 'freedive' as const },
          ].map((tb) => {
            const active = subTab === tb.id;
            return (
              <button
                key={tb.id}
                type="button"
                onClick={() => setSubTab(tb.id)}
                style={{
                  borderRadius: 12,
                  border: active ? '2px solid #fff' : '1px solid rgba(255,255,255,0.25)',
                  background: active ? '#fff' : 'rgba(255,255,255,0.12)',
                  color: active ? '#341D68' : '#fff',
                  padding: '9px 6px',
                  fontSize: 12.5,
                  fontWeight: 900,
                  cursor: 'pointer',
                  fontFamily: 'inherit',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 5,
                }}
              >
                <AppIcon name={tb.icon} size={14} color={active ? '#6339C4' : '#fff'} />
                <span>{tb.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* P3 Mandatory Safety Banner */}
      <div
        className="card"
        style={{
          marginBottom: 0,
          background: '#FFF2F3',
          borderColor: '#F3B8BE',
          color: '#8E252D',
          padding: '10px 12px',
          display: 'flex',
          alignItems: 'flex-start',
          gap: 8,
        }}
      >
        <AppIcon name="warn" size={16} color="#E05A63" />
        <div style={{ fontSize: 12, fontWeight: 700, lineHeight: 1.45 }}>{formatCopy(locale, 'freedive.warn')}</div>
      </div>

      {/* SUB-TAB 1: TRAINING GOALS */}
      {subTab === 'training' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {/* Overall Goal Gauge */}
          <div className="card" style={{ marginBottom: 0 }}>
            <div className="row" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontSize: 14, fontWeight: 900, color: 'var(--c-text)' }}>
                  {isKo ? '이번 달 나의 훈련 달성률' : 'Monthly Training Completion'}
                </div>
                <div style={{ fontSize: 12, color: 'var(--c-text-sub)', marginTop: 2 }}>
                  {isKo
                    ? `${totalGoalProgress.completedGoals} / ${goals.length}개 목표 완료 · 총 ${totalGoalProgress.done}회 체크인`
                    : `${totalGoalProgress.completedGoals}/${goals.length} goals completed · ${totalGoalProgress.done} check-ins`}
                </div>
              </div>
              <div style={{ fontSize: 22, fontWeight: 900, color: '#6339C4' }}>{totalGoalProgress.pct}%</div>
            </div>
            <div style={{ height: 10, borderRadius: 99, background: '#EDE7FA', marginTop: 10, overflow: 'hidden' }}>
              <div
                style={{
                  width: `${totalGoalProgress.pct}%`,
                  height: '100%',
                  borderRadius: 99,
                  background: 'linear-gradient(90deg, #7B4FD6, #14C7AB)',
                  transition: 'width .25s ease',
                }}
              />
            </div>
            <div style={{ marginTop: 10, display: 'flex', justifyContent: 'flex-end' }}>
              <button
                type="button"
                className="btn-3d btn-white"
                style={{ minHeight: 38, width: 'auto', padding: '7px 14px', fontSize: 12.5, color: '#6339C4' }}
                onClick={() => setShowAddGoal(true)}
              >
                + {isKo ? '새 훈련 목표 추가' : 'Add Training Goal'}
              </button>
            </div>
          </div>

          {/* Goal Cards */}
          {goals.map((g) => {
            const pct = Math.min(100, Math.round((g.completedCount / Math.max(1, g.targetCount)) * 100));
            const done = g.completedCount >= g.targetCount;
            const meta = GOAL_CAT_LABEL[g.category];
            return (
              <div
                key={g.id}
                className="card"
                style={{
                  marginBottom: 0,
                  borderColor: done ? '#9AE3D6' : 'var(--c-border)',
                  background: done ? '#F4FCFA' : 'var(--c-surface)',
                }}
              >
                <div className="row" style={{ justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                  <span
                    style={{
                      fontSize: 11,
                      fontWeight: 800,
                      padding: '3px 9px',
                      borderRadius: 99,
                      background: `${meta.color}18`,
                      color: meta.color,
                    }}
                  >
                    {isKo ? meta.ko : meta.en}
                  </span>
                  <span style={{ fontSize: 12, fontWeight: 900, color: done ? '#0D9E88' : '#6339C4' }}>
                    {g.completedCount} / {g.targetCount}
                    {g.unit} ({pct}%)
                  </span>
                </div>
                <div style={{ fontSize: 14.5, fontWeight: 900, color: 'var(--c-text)', marginTop: 7 }}>{g.title}</div>
                <div style={{ fontSize: 12, color: 'var(--c-text-sub)', marginTop: 3, lineHeight: 1.45 }}>{g.note}</div>

                {/* Progress Bar */}
                <div style={{ height: 8, borderRadius: 99, background: '#EAEFF2', marginTop: 10, overflow: 'hidden' }}>
                  <div
                    style={{
                      width: `${pct}%`,
                      height: '100%',
                      borderRadius: 99,
                      background: done ? '#14C7AB' : meta.color,
                      transition: 'width .22s ease',
                    }}
                  />
                </div>

                {/* Check-in Controls */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 10, gap: 8 }}>
                  <span style={{ fontSize: 11, color: 'var(--c-text-sub)', fontWeight: 700 }}>
                    {g.lastCheckedDate
                      ? isKo
                        ? `최근 체크인: ${g.lastCheckedDate}`
                        : `Last check-in: ${g.lastCheckedDate}`
                      : isKo
                        ? '아직 기록 없음'
                        : 'Not started yet'}
                  </span>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button
                      type="button"
                      className="chip"
                      style={{ minHeight: 34, padding: '4px 10px' }}
                      disabled={g.completedCount <= 0}
                      onClick={() => adjustGoal(g.id, -1)}
                    >
                      -1
                    </button>
                    <button
                      type="button"
                      className={`btn-3d ${done ? 'btn-white' : 'btn-mint'}`}
                      style={{ minHeight: 34, width: 'auto', padding: '5px 13px', fontSize: 12 }}
                      disabled={done}
                      onClick={() => adjustGoal(g.id, 1)}
                    >
                      {done ? (isKo ? '달성 완료 ✓' : 'Completed ✓') : isKo ? `+1 ${g.unit} 채우기` : '+1 Check-in'}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* SUB-TAB 2: COMPETITIONS */}
      {subTab === 'competitions' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {/* Filter Chips */}
          <div className="card" style={{ marginBottom: 0, padding: '10px 12px' }}>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {[
                { id: 'all' as const, label: isKo ? '전체 대회' : 'All' },
                { id: 'domestic' as const, label: isKo ? '국내 (KR)' : 'Domestic' },
                { id: 'international' as const, label: isKo ? '해외 국제' : 'Global' },
                { id: 'pool' as const, label: isKo ? '풀 경기' : 'Pool' },
                { id: 'depth' as const, label: isKo ? '해양 딥' : 'Depth' },
              ].map((f) => (
                <button
                  key={f.id}
                  type="button"
                  className={`chip ${compFilter === f.id ? 'active' : ''}`}
                  onClick={() => setCompFilter(f.id)}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          {/* Competition Cards */}
          {filteredCompetitions.map((comp) => {
            const dDay = getDaysUntil(comp.startDate);
            const saved = savedComps.includes(comp.id);
            const st = statusBadge(comp.registrationStatus);
            return (
              <div key={comp.id} className="card" style={{ marginBottom: 0, padding: '14px 15px' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6 }}>
                  <div style={{ display: 'flex', gap: 5, alignItems: 'center', flexWrap: 'wrap' }}>
                    <span
                      style={{
                        fontSize: 11,
                        fontWeight: 900,
                        padding: '3px 8px',
                        borderRadius: 8,
                        background: '#341D68',
                        color: '#fff',
                      }}
                    >
                      {comp.org}
                    </span>
                    <span
                      style={{
                        fontSize: 11,
                        fontWeight: 800,
                        padding: '3px 8px',
                        borderRadius: 8,
                        background: comp.venueType === 'pool' ? '#E8F4FD' : '#EAFAF7',
                        color: comp.venueType === 'pool' ? '#1E5B88' : '#0D9E88',
                      }}
                    >
                      {comp.venueType === 'pool' ? (isKo ? '풀 경기' : 'Pool') : isKo ? '해양 딥' : 'Depth'}
                    </span>
                    <span
                      style={{
                        fontSize: 11,
                        fontWeight: 800,
                        padding: '3px 8px',
                        borderRadius: 8,
                        background: st.bg,
                        color: st.fg,
                      }}
                    >
                      {st.text}
                    </span>
                  </div>
                  <span style={{ fontSize: 12, fontWeight: 900, color: '#6339C4' }}>
                    {dDay > 0 ? `D-${dDay}` : isKo ? '진행중' : 'Live'}
                  </span>
                </div>

                <h3 style={{ margin: '8px 0 3px', fontSize: 15, fontWeight: 900, color: 'var(--c-text)' }}>
                  {isKo ? comp.nameKo : comp.nameEn}
                </h3>
                <div style={{ fontSize: 12, color: 'var(--c-text-sub)', fontWeight: 700 }}>
                  {comp.startDate} ~ {comp.endDate} · {comp.location}
                </div>

                {/* Disciplines */}
                <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap', marginTop: 8 }}>
                  {comp.disciplines.map((d) => (
                    <span
                      key={d}
                      style={{
                        fontSize: 11,
                        fontWeight: 800,
                        padding: '2px 8px',
                        borderRadius: 99,
                        background: '#F4F0FC',
                        color: '#5B34B8',
                      }}
                    >
                      {d}
                    </span>
                  ))}
                </div>

                <div
                  style={{
                    marginTop: 9,
                    padding: '8px 10px',
                    borderRadius: 10,
                    background: 'var(--c-bg)',
                    fontSize: 12,
                    color: '#314D58',
                    lineHeight: 1.45,
                  }}
                >
                  <div style={{ fontWeight: 800, color: 'var(--c-text)' }}>{comp.highlightNote}</div>
                  <div style={{ fontSize: 11.5, color: 'var(--c-text-sub)', marginTop: 3 }}>
                    {isKo ? '참가 준비:' : 'Requirements:'} {comp.entryRequirement}
                  </div>
                </div>

                <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
                  <button
                    type="button"
                    className={`btn-3d ${saved ? 'btn-amber' : 'btn-white'}`}
                    style={{ flex: 1, minHeight: 38, fontSize: 12.5 }}
                    onClick={() => toggleSaveComp(comp.id, isKo ? comp.nameKo : comp.nameEn)}
                  >
                    {saved ? (isKo ? '관심 대회 저장됨 ★' : 'Saved ★') : isKo ? '관심 대회 저장' : 'Save Event'}
                  </button>
                  <a
                    href={comp.officialUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="btn-3d btn-mint"
                    style={{
                      flex: 1,
                      minHeight: 38,
                      fontSize: 12.5,
                      textDecoration: 'none',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 5,
                    }}
                  >
                    <span>{isKo ? '공식 안내' : 'Official Info'}</span>
                    <AppIcon name="external" size={13} color="#fff" />
                  </a>
                </div>
              </div>
            );
          })}

          {/* Competition Prep Checklist */}
          <div className="card" style={{ marginBottom: 0 }}>
            <div style={{ fontSize: 14, fontWeight: 900, marginBottom: 8 }}>
              {isKo ? '대회 출전 체크리스트' : 'Competition Prep Checklist'}
            </div>
            {[
              { id: 'med', label: isKo ? '최근 1년 이내 영문 건강진단서 (Medical Statement)' : 'Medical Statement (< 12 months)' },
              { id: 'reg', label: isKo ? 'AIDA / CMAS 공식 선수 등록 및 연회비 납부' : 'AIDA / CMAS Athlete Registration' },
              { id: 'ins', label: isKo ? '프리다이빙 경기 보장 다이빙 보험 (DAN 등)' : 'Freediving Competition Insurance' },
              { id: 'safety', label: isKo ? '랜야드 · 노즈클립 · 규정 슈트 두께 사전 점검' : 'Lanyard, noseclip & suit check' },
            ].map((item) => (
              <label
                key={item.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 9,
                  padding: '7px 0',
                  borderBottom: '1px solid var(--c-border)',
                  fontSize: 12.5,
                  fontWeight: 700,
                  cursor: 'pointer',
                  color: prepChecks[item.id] ? 'var(--c-text-sub)' : 'var(--c-text)',
                  textDecoration: prepChecks[item.id] ? 'line-through' : 'none',
                }}
              >
                <input
                  type="checkbox"
                  checked={Boolean(prepChecks[item.id])}
                  onChange={() => setPrepChecks((p) => ({ ...p, [item.id]: !p[item.id] }))}
                  style={{ width: 17, height: 17, accentColor: '#7B4FD6' }}
                />
                <span>{item.label}</span>
              </label>
            ))}
          </div>
        </div>
      )}

      {/* SUB-TAB 3: SESSIONS */}
      {subTab === 'sessions' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
          {freediveLogs.length === 0 ? (
            <div className="card" style={{ textAlign: 'center', padding: '24px 16px' }}>
              <div style={{ fontSize: 14, fontWeight: 800 }}>
                {isKo ? '아직 기록된 프리다이빙 세션이 없어요.' : 'No freediving sessions logged yet.'}
              </div>
              <button
                type="button"
                className="btn-3d btn-mint"
                style={{ marginTop: 12 }}
                onClick={onLogNewFreedive}
              >
                + {isKo ? '첫 프리다이빙 세션 기록하기' : 'Log First Session'}
              </button>
            </div>
          ) : (
            freediveLogs.slice(0, 15).map((d) => (
              <div key={d.id} className="card" style={{ marginBottom: 0, padding: '12px 14px' }}>
                <div className="row" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <span
                      style={{
                        fontSize: 11,
                        fontWeight: 900,
                        padding: '3px 8px',
                        borderRadius: 8,
                        background: '#F2ECFE',
                        color: '#6339C4',
                      }}
                    >
                      {d.freediveDiscipline ?? 'CWT'}
                    </span>
                    <b style={{ fontSize: 14 }}>{d.site}</b>
                  </div>
                  <span style={{ fontSize: 11.5, color: 'var(--c-text-sub)', fontWeight: 700 }}>{d.date}</span>
                </div>
                <div style={{ fontSize: 12.5, color: 'var(--c-text-sub)', marginTop: 5, fontWeight: 700 }}>
                  {d.freediveDiscipline === 'STA'
                    ? `${Math.floor((d.freediveValue ?? d.durationMin * 60) / 60)}:${String((d.freediveValue ?? 0) % 60).padStart(2, '0')}`
                    : `${d.depthM}m`}{' '}
                  · {d.region} · {d.buddyPresent ? (isKo ? '버디 동반 ✓' : 'Buddy ✓') : isKo ? '단독 기록' : 'Solo'}
                  {d.equalization ? ` · ${d.equalization}` : ''}
                </div>
                {d.story[0] && (
                  <div style={{ fontSize: 12.5, color: 'var(--c-text)', marginTop: 5 }}>{d.story[0]}</div>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {/* Add Training Goal Modal */}
      {showAddGoal && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 80,
            background: 'rgba(13, 30, 38, 0.56)',
            display: 'flex',
            alignItems: 'flex-end',
            justifyContent: 'center',
            padding: 12,
          }}
          onClick={() => setShowAddGoal(false)}
        >
          <div
            className="card"
            style={{ width: '100%', maxWidth: 410, marginBottom: 0, padding: 16 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="row" style={{ justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <div style={{ fontSize: 16, fontWeight: 900 }}>{isKo ? '새 훈련 목표 만들기' : 'New Training Goal'}</div>
              <button type="button" className="chip" onClick={() => setShowAddGoal(false)}>
                {isKo ? '닫기' : 'Close'}
              </button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
              <input
                className="field-input"
                placeholder={isKo ? '목표 이름 (예: 마우스필 드라이 5분 루틴)' : 'Goal title'}
                value={gTitle}
                onChange={(e) => setGTitle(e.target.value)}
              />
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 0.7fr 0.7fr', gap: 7 }}>
                <select
                  className="field-input"
                  value={gCat}
                  onChange={(e) => setGCat(e.target.value as FreediveTrainingGoal['category'])}
                >
                  {(Object.keys(GOAL_CAT_LABEL) as FreediveTrainingGoal['category'][]).map((k) => (
                    <option key={k} value={k}>
                      {isKo ? GOAL_CAT_LABEL[k].ko : GOAL_CAT_LABEL[k].en}
                    </option>
                  ))}
                </select>
                <input
                  className="field-input"
                  type="number"
                  min={1}
                  max={60}
                  value={gTarget}
                  onChange={(e) => setGTarget(Number(e.target.value))}
                />
                <input
                  className="field-input"
                  value={gUnit}
                  onChange={(e) => setGUnit(e.target.value)}
                  placeholder="회"
                />
              </div>
              <input
                className="field-input"
                placeholder={isKo ? '메모 (안전 수칙, 연습 포인트)' : 'Notes'}
                value={gNote}
                onChange={(e) => setGNote(e.target.value)}
              />
              <button type="button" className="btn-3d btn-mint" onClick={handleCreateGoal}>
                {isKo ? '목표 추가하기' : 'Save Goal'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
