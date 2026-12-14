import { useState } from 'react';
import {
  BADGES_CATALOG,
  BUBU_COSMETIC_SHOP,
  BUBU_XP_ACTIVITIES,
  computeBubuLevelProgress,
  formatCopy,
  type BubuCosmetics,
  type BubuXpActivity,
  type DevAccountProfile,
  type Locale,
} from '@divebook/domain';
import { AppIcon } from '../../components/AppIcon';
import { BadgeIcon } from '../../components/BadgeIcon';
import { BubuSvg, FriendSvg } from '../../components/BubuSvg';

interface BubuGrowAndBadgesScreenProps {
  profile: DevAccountProfile;
  locale: Locale;
  diveCount: number;
  stampCount: number;
  xp: number;
  pearls: number;
  cosmetics: BubuCosmetics;
  ownedCosmetics: Set<string>;
  completedActivities: Set<string>;
  earnedBadgeCodes: Set<string>;
  justLeveledUp: boolean;
  onClaimXpActivity: (act: BubuXpActivity) => void;
  onEquipOrBuyCosmetic: (slot: keyof BubuCosmetics, value: string, cost: number, name: string) => void;
  onGoStamps: () => void;
  onGoWorld: () => void;
  onGoSettings: () => void;
  onToast: (msg: string) => void;
}

const STAGE_ROADMAP = [
  { stage: 1 as const, lv: 1, name: '알 부부' },
  { stage: 2 as const, lv: 5, name: '핀치' },
  { stage: 3 as const, lv: 15, name: '주니어' },
  { stage: 4 as const, lv: 30, name: '어덜트' },
  { stage: 5 as const, lv: 45, name: '레전드' },
];

export function BubuGrowAndBadgesScreen({
  profile,
  locale,
  diveCount,
  stampCount,
  xp,
  pearls,
  cosmetics,
  ownedCosmetics,
  completedActivities,
  earnedBadgeCodes,
  justLeveledUp,
  onClaimXpActivity,
  onEquipOrBuyCosmetic,
  onGoStamps,
  onGoWorld,
  onGoSettings,
  onToast,
}: BubuGrowAndBadgesScreenProps) {
  const [wardrobeOpen, setWardrobeOpen] = useState(false);
  const [wardrobeSlot, setWardrobeSlot] = useState<keyof BubuCosmetics>('head');
  const [standardFilter, setStandardFilter] = useState<string>('all');

  const progress = computeBubuLevelProgress(xp);
  const t = (key: string) => formatCopy(locale, key);

  const limitedBadges = BADGES_CATALOG.filter((b) => b.tier === 'limited');
  const yearlyBadges = BADGES_CATALOG.filter((b) => b.tier === 'yearly');
  const monthlyBadges = BADGES_CATALOG.filter((b) => b.tier === 'monthly');
  const standardBadges = BADGES_CATALOG.filter((b) => b.tier === 'standard');
  const visibleStandard =
    standardFilter === 'all' ? standardBadges : standardBadges.filter((b) => b.cat === standardFilter);

  const limitedEarnedCount = limitedBadges.filter((b) => earnedBadgeCodes.has(b.code)).length;
  const periodEarnedCount = [...yearlyBadges, ...monthlyBadges].filter((b) => earnedBadgeCodes.has(b.code)).length;
  const standardEarnedCount = standardBadges.filter((b) => earnedBadgeCodes.has(b.code)).length;

  return (
    <div>
      {/* 1. BUBU LEVEL-UP & EVOLUTION HERO CARD */}
      <div className="card card-mint" style={{ textAlign: 'center', position: 'relative', overflow: 'hidden' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
          <span className="pill" style={{ background: '#17323D', color: '#fff' }}>
            Lv.{progress.level} · {progress.stageNameKo}
          </span>
          <span className="pill" style={{ background: '#FFF3DF', color: '#9B6207' }}>
            진주 {pearls} P
          </span>
        </div>

        <div style={{ margin: '4px auto' }}>
          <BubuSvg
            stage={progress.stage}
            expression={justLeveledUp ? 'celebrate' : 'happy'}
            size={146}
            cosmetics={cosmetics}
          />
        </div>

        {justLeveledUp && (
          <div style={{ display: 'inline-block', padding: '4px 12px', borderRadius: 99, background: '#FFB02E', color: '#372F26', fontSize: 12, fontWeight: 900, marginBottom: 6 }}>
            LEVEL UP! Bubu가 한 단계 더 자랐어요!
          </div>
        )}

        <h2 style={{ margin: '2px 0 4px', fontSize: 18 }}>
          {profile.displayName}의 {progress.stageNameKo}
        </h2>
        <div style={{ fontSize: 12, color: 'var(--c-text-sub)', fontWeight: 700, marginBottom: 10 }}>
          {profile.agency} {profile.level} · 기록 {diveCount}건 · 누적 {xp.toLocaleString()} XP
        </div>

        {/* XP Progress Bar */}
        <div style={{ textAlign: 'left', background: '#FFFFFF', borderRadius: 14, padding: '10px 12px', marginBottom: 10, border: '1px solid var(--c-border)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, fontWeight: 800, marginBottom: 5 }}>
            <span style={{ color: 'var(--c-primary-deep)' }}>다음 레벨 Lv.{progress.level + 1}까지</span>
            <span>{progress.xpInLevel} / {progress.xpForNextLevel} XP ({progress.progressPct}%)</span>
          </div>
          <div style={{ height: 10, borderRadius: 99, background: '#E3EEF2', overflow: 'hidden' }}>
            <div style={{ width: `${progress.progressPct}%`, height: '100%', background: 'linear-gradient(90deg, #14C7AB, #FFB02E)', borderRadius: 99, transition: 'width 300ms ease' }} />
          </div>
          <div style={{ fontSize: 10, color: 'var(--c-text-sub)', fontWeight: 700, marginTop: 5 }}>
            {progress.nextStageLevel
              ? `다음 진화 단계(Stage ${progress.stage + 1}) 목표: Lv.${progress.nextStageLevel} 달성!`
              : '최고 진화 단계(Legend Bubu)에 도달했어요!'}
          </div>
        </div>

        {/* 5-Stage Evolution Roadmap */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 4, marginBottom: 10 }}>
          {STAGE_ROADMAP.map((st) => {
            const unlocked = progress.stage >= st.stage;
            const current = progress.stage === st.stage;
            return (
              <div
                key={st.stage}
                style={{
                  background: current ? '#FFF3DF' : unlocked ? '#FFFFFF' : 'rgba(255,255,255,0.55)',
                  border: current ? '1.5px solid #FFB02E' : '1px solid var(--c-border)',
                  borderRadius: 12,
                  padding: '5px 2px',
                  opacity: unlocked ? 1 : 0.55,
                }}
              >
                <BubuSvg stage={st.stage} expression={unlocked ? 'idle' : 'sleep'} size={34} />
                <div style={{ fontSize: 9, fontWeight: 800, lineHeight: '11px' }}>{st.name}</div>
                <div style={{ fontSize: 8, color: 'var(--c-text-sub)', fontWeight: 700 }}>Lv.{st.lv}+</div>
              </div>
            );
          })}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, marginBottom: 6 }}>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            style={{ width: '100%', minHeight: 42, fontSize: 12 }}
            onClick={() => setWardrobeOpen((v) => !v)}
          >
            <AppIcon name="award" size={14} color="#fff" />
            <span>{wardrobeOpen ? '옷장 닫기' : '부부 꾸미기'}</span>
          </button>
          <button type="button" className="btn btn-white btn-sm" style={{ width: '100%', minHeight: 42, fontSize: 12 }} onClick={onGoStamps}>
            <AppIcon name="stamp" size={14} color="#C2621F" />
            <span>받은 도장 ({stampCount})</span>
          </button>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
          <button type="button" className="btn btn-white btn-sm" style={{ width: '100%', minHeight: 40, fontSize: 12 }} onClick={onGoWorld}>
            <AppIcon name="world" size={14} /> 월드맵
          </button>
          <button type="button" className="btn btn-white btn-sm" style={{ width: '100%', minHeight: 40, fontSize: 12 }} onClick={onGoSettings}>
            <AppIcon name="settings" size={14} /> 프로필·설정
          </button>
        </div>

        {/* Bubu Cosmetic Wardrobe */}
        {wardrobeOpen && (
          <div style={{ marginTop: 12, textAlign: 'left', background: '#FFFFFF', borderRadius: 16, padding: 12, border: '1.5px solid var(--c-primary)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <strong style={{ fontSize: 13 }}>Bubu 꾸미기 옷장 (진주 {pearls} P)</strong>
              <span style={{ fontSize: 11, color: 'var(--c-text-sub)', fontWeight: 700 }}>탭해서 장착/구매</span>
            </div>
            <div style={{ display: 'flex', gap: 6, marginBottom: 8 }}>
              {([
                ['head', '모자'],
                ['face', '마스크'],
                ['back', '등/장비'],
                ['aura', '오라'],
              ] as const).map(([sl, lbl]) => (
                <button
                  key={sl}
                  type="button"
                  className="pill"
                  onClick={() => setWardrobeSlot(sl)}
                  style={{
                    flex: 1,
                    justifyContent: 'center',
                    cursor: 'pointer',
                    border: '1.5px solid',
                    borderColor: wardrobeSlot === sl ? 'var(--c-primary)' : 'var(--c-border)',
                    background: wardrobeSlot === sl ? 'var(--c-primary-soft)' : 'var(--c-surface)',
                  }}
                >
                  {lbl}
                </button>
              ))}
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 6 }}>
              <button
                type="button"
                className="btn btn-white btn-sm"
                style={{
                  width: '100%',
                  minHeight: 40,
                  fontSize: 12,
                  borderColor: cosmetics[wardrobeSlot] === 'none' ? 'var(--c-primary)' : 'var(--c-border)',
                }}
                onClick={() => onEquipOrBuyCosmetic(wardrobeSlot, 'none', 0, '착용 해제')}
              >
                착용 안 함
              </button>
              {BUBU_COSMETIC_SHOP.filter((c) => c.slot === wardrobeSlot).map((item) => {
                const key = `${item.slot}:${item.value}`;
                const owned = item.costPearls === 0 || ownedCosmetics.has(key);
                const equipped = cosmetics[item.slot] === item.value;
                return (
                  <button
                    key={key}
                    type="button"
                    className="btn btn-white btn-sm"
                    style={{
                      width: '100%',
                      minHeight: 40,
                      fontSize: 12,
                      borderColor: equipped ? 'var(--c-primary)' : 'var(--c-border)',
                      background: equipped ? 'var(--c-primary-soft)' : '#fff',
                    }}
                    onClick={() => onEquipOrBuyCosmetic(item.slot, item.value, owned ? 0 : item.costPearls, item.name)}
                  >
                    <span>{item.name}</span>
                    <span style={{ fontSize: 10, color: owned ? '#0D9E88' : '#9B6207' }}>
                      {equipped ? '장착됨' : owned ? '장착' : `${item.costPearls}P`}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* 2. DIVERSE SAFETY-NEUTRAL XP ACTIVITIES (Level Up Booster) */}
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 800, fontSize: 15 }}>
            <AppIcon name="flame" size={17} color="#D98E1B" />
            <span>오늘의 부부 XP 모으기</span>
          </div>
          <span className="pill">
            {completedActivities.size} / {BUBU_XP_ACTIVITIES.length} 완료
          </span>
        </div>
        <div style={{ fontSize: 11, color: 'var(--c-text-sub)', fontWeight: 700, marginBottom: 10 }}>
          안전 중립 활동(퀴즈·바다 돌봄·도감 탐구·버디 태그·장비 관리)으로 XP와 진주를 모아 부부를 진화시키세요!
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {BUBU_XP_ACTIVITIES.map((act) => {
            const done = completedActivities.has(act.id);
            return (
              <div
                key={act.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  padding: '9px 10px',
                  borderRadius: 14,
                  border: '1.5px solid',
                  borderColor: done ? '#14C7AB' : 'var(--c-border)',
                  background: done ? '#EAFAF7' : '#FFFFFF',
                }}
              >
                <FriendSvg name={act.mascot} size={42} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 13, fontWeight: 800 }}>{act.title}</div>
                  <div style={{ fontSize: 11, color: 'var(--c-text-sub)' }}>{act.subtitle}</div>
                  <div style={{ fontSize: 10, fontWeight: 800, color: '#9B6207', marginTop: 2 }}>
                    +{act.xp} XP · +{act.pearls} 진주
                  </div>
                </div>
                <button
                  type="button"
                  className={`btn btn-sm ${done ? 'btn-white' : 'btn-primary'}`}
                  style={{ minHeight: 38, padding: '0 12px', fontSize: 12 }}
                  disabled={done}
                  onClick={() => onClaimXpActivity(act)}
                >
                  {done ? '완료됨' : act.actionType === 'claim' ? 'XP 받기' : '이동'}
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* 3. SEPARATED BADGE SECTION A: LIMITED-TIME RARE EVENT MISSIONS */}
      <div className="card" style={{ borderColor: '#FFB02E', background: 'linear-gradient(180deg, #FFFBF0 0%, #FFFFFF 100%)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 800, fontSize: 15 }}>
            <AppIcon name="award" size={17} color="#D98E1B" />
            <span>리미티드 미션 뱃지</span>
          </div>
          <span className="pill" style={{ background: '#FFF3DF', color: '#9B6207' }}>
            2026.12 한정 · {limitedEarnedCount}/{limitedBadges.length}
          </span>
        </div>
        <div style={{ fontSize: 11, color: '#9B6207', fontWeight: 700, marginBottom: 10 }}>
          이번 달에만 획득할 수 있는 희귀 시즌 리미티드 뱃지예요!
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
          {limitedBadges.map((b) => {
            const locked = !earnedBadgeCodes.has(b.code);
            return (
              <button
                key={b.code}
                type="button"
                onClick={() => onToast(`[리미티드] ${b.name} (${b.periodLabel}) — ${b.desc} (+${b.xp} XP)`)}
                style={{
                  position: 'relative',
                  border: '1.5px solid #FFB02E',
                  borderRadius: 16,
                  padding: '10px 6px',
                  textAlign: 'center',
                  background: locked ? '#FAF8F2' : '#FFFFFF',
                  opacity: locked ? 0.6 : 1,
                  cursor: 'pointer',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 4,
                }}
              >
                {b.endsLabel && (
                  <span style={{ position: 'absolute', top: 4, right: 4, fontSize: 9, fontWeight: 900, background: '#FFB02E', color: '#372F26', borderRadius: 6, padding: '1px 4px' }}>
                    {b.endsLabel}
                  </span>
                )}
                <BadgeIcon iconKey={b.iconKey} accent={b.accent} tier="limited" size={54} locked={locked} />
                <div style={{ fontSize: 11, fontWeight: 800, lineHeight: '14px', color: 'var(--c-text)' }}>{b.name}</div>
                <div style={{ fontSize: 10, fontWeight: 800, color: '#9B6207' }}>+{b.xp} XP</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 4. SEPARATED BADGE SECTION B: PERIODIC (YEARLY & MONTHLY) BADGES */}
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 800, fontSize: 15 }}>
            <AppIcon name="trips" size={17} color="#0D9E88" />
            <span>기간별 뱃지 (연별 · 월별)</span>
          </div>
          <span className="pill">{periodEarnedCount} / {yearlyBadges.length + monthlyBadges.length} 획득</span>
        </div>

        {/* Yearly Sub-row */}
        <div style={{ fontSize: 12, fontWeight: 800, color: '#9B6207', marginBottom: 6 }}>연별 아카이브 (2026 YEAR)</div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 8, marginBottom: 12 }}>
          {yearlyBadges.map((b) => {
            const locked = !earnedBadgeCodes.has(b.code);
            return (
              <button
                key={b.code}
                type="button"
                onClick={() => onToast(`[연별] ${b.name} — ${b.desc} (+${b.xp} XP)`)}
                style={{
                  border: '1.5px solid #D98E1B',
                  borderRadius: 16,
                  padding: '10px 8px',
                  background: locked ? '#F8FBFC' : '#FFFDF7',
                  opacity: locked ? 0.58 : 1,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  textAlign: 'left',
                }}
              >
                <BadgeIcon iconKey={b.iconKey} accent={b.accent} tier="yearly" size={48} locked={locked} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 9, fontWeight: 800, color: '#9B6207' }}>{b.periodLabel}</div>
                  <div style={{ fontSize: 12, fontWeight: 800, lineHeight: '15px', color: 'var(--c-text)' }}>{b.name}</div>
                  <div style={{ fontSize: 10, fontWeight: 700, color: 'var(--c-text-sub)' }}>+{b.xp} XP</div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Monthly Sub-row */}
        <div style={{ fontSize: 12, fontWeight: 800, color: 'var(--c-primary-deep)', marginBottom: 6 }}>월별 다이빙 캘린더</div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 6 }}>
          {monthlyBadges.map((b) => {
            const locked = !earnedBadgeCodes.has(b.code);
            return (
              <button
                key={b.code}
                type="button"
                onClick={() => onToast(`[월별] ${b.name} — ${b.desc} (+${b.xp} XP)`)}
                style={{
                  border: '1.5px solid var(--c-border)',
                  borderRadius: 14,
                  padding: '8px 4px',
                  textAlign: 'center',
                  background: locked ? '#F8FBFC' : 'var(--c-surface)',
                  opacity: locked ? 0.55 : 1,
                  cursor: 'pointer',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 3,
                }}
              >
                <BadgeIcon iconKey={b.iconKey} accent={b.accent} tier="monthly" size={44} locked={locked} />
                <span style={{ fontSize: 9, fontWeight: 800, color: 'var(--c-primary-deep)' }}>{b.periodLabel}</span>
                <div style={{ fontSize: 10, fontWeight: 800, lineHeight: '12px', color: 'var(--c-text)' }}>
                  {b.name.replace(/^2026\.\d{2}\s*/, '')}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 5. SEPARATED BADGE SECTION C: STANDARD LIFETIME COLLECTION */}
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 800, fontSize: 15 }}>
            <AppIcon name="shield" size={17} color="#0D9E88" />
            <span>일반 다이빙 뱃지 컬렉션</span>
          </div>
          <span className="pill">{standardEarnedCount} / {standardBadges.length} 획득</span>
        </div>

        <div style={{ display: 'flex', gap: 6, overflowX: 'auto', paddingBottom: 8, marginBottom: 8 }}>
          {([
            ['all', '전체'],
            ['count', '기록'],
            ['species', '생물'],
            ['stamp', '도장'],
            ['media', '저널'],
            ['eco', '환경'],
            ['travel', '투어'],
            ['quiz', '퀴즈'],
          ] as const).map(([k, label]) => (
            <button
              key={k}
              type="button"
              className="pill"
              onClick={() => setStandardFilter(k)}
              style={{
                minHeight: 34,
                cursor: 'pointer',
                whiteSpace: 'nowrap',
                border: '1.5px solid',
                borderColor: standardFilter === k ? 'var(--c-primary)' : 'var(--c-border)',
                background: standardFilter === k ? 'var(--c-primary-soft)' : 'var(--c-surface)',
                color: 'var(--c-text)',
              }}
            >
              {label}
            </button>
          ))}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10 }}>
          {visibleStandard.map((b) => {
            const locked = !earnedBadgeCodes.has(b.code);
            return (
              <button
                key={b.code}
                type="button"
                onClick={() => onToast(`${b.name} — ${b.desc} (+${b.xp} XP)`)}
                style={{
                  border: '1.5px solid var(--c-border)',
                  borderRadius: 16,
                  padding: '10px 6px',
                  textAlign: 'center',
                  background: locked ? '#F8FBFC' : 'var(--c-surface)',
                  opacity: locked ? 0.55 : 1,
                  cursor: 'pointer',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 4,
                }}
              >
                <BadgeIcon iconKey={b.iconKey} accent={b.accent} tier="standard" size={50} locked={locked} />
                <div style={{ fontSize: 11, fontWeight: 800, lineHeight: '14px', color: 'var(--c-text)' }}>{b.name}</div>
                <div style={{ fontSize: 10, fontWeight: 700, color: 'var(--c-text-sub)' }}>+{b.xp} XP</div>
              </button>
            );
          })}
        </div>
        <div className="legal-note">{t('league.note')}</div>
      </div>
    </div>
  );
}
