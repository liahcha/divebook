import { useState } from 'react';
import {
  BADGES_CATALOG,
  BUBU_COSMETIC_SHOP,
  BUBU_XP_ACTIVITIES,
  computeBubuLevelProgress,
  formatCopy,
  getPlanEntitlements,
  getPlanLabelKo,
  SUBSCRIPTION_PLAN_TIERS,
  type BillingCycle,
  type BubuCosmetics,
  type BubuXpActivity,
  type CommunityContribution,
  type DevAccountProfile,
  type Locale,
  type SubscriptionPlan,
  type UserDiveSettings,
} from '@divebook/domain';
import { AppIcon } from '../../components/AppIcon';
import { BadgeIcon } from '../../components/BadgeIcon';
import { BubuSvg, FriendSvg } from '../../components/BubuSvg';
import type { ImportedComputerDive } from '../../lib/dive-computer';
import { SettingsScreen } from '../settings/SettingsScreen';

interface BubuGrowAndBadgesScreenProps {
  profile: DevAccountProfile;
  settings: UserDiveSettings;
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
  contributions: CommunityContribution[];
  subscriptionPlan: SubscriptionPlan;
  onChangePlan: (plan: SubscriptionPlan) => void;
  onReviewContribution: (id: string, vote: 'approve' | 'reject') => void;
  onClaimXpActivity: (act: BubuXpActivity) => void;
  onEquipOrBuyCosmetic: (slot: keyof BubuCosmetics, value: string, cost: number, name: string) => void;
  onUpdateProfile: (next: DevAccountProfile) => void;
  onChangeLocale: (lang: string) => void;
  onSaveSettings: (next: UserDiveSettings) => void;
  onImportToNewLog: (dive: ImportedComputerDive) => void;
  onLogout: () => void;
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
  settings,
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
  contributions,
  subscriptionPlan,
  onChangePlan,
  onReviewContribution,
  onClaimXpActivity,
  onEquipOrBuyCosmetic,
  onUpdateProfile,
  onChangeLocale,
  onSaveSettings,
  onImportToNewLog,
  onLogout,
  onGoStamps,
  onGoWorld,
  onToast,
}: BubuGrowAndBadgesScreenProps) {
  const [myTab, setMyTab] = useState<'bubu' | 'profile' | 'settings'>('bubu');
  const [wardrobeOpen, setWardrobeOpen] = useState(false);
  const [wardrobeSlot, setWardrobeSlot] = useState<keyof BubuCosmetics>('head');
  const [reviewOpen, setReviewOpen] = useState(false);
  const [planModalOpen, setPlanModalOpen] = useState(false);
  const [billingCycle, setBillingCycle] = useState<BillingCycle>('annual');
  const [standardFilter, setStandardFilter] = useState<string>('all');

  const progress = computeBubuLevelProgress(xp);
  const entitlements = getPlanEntitlements(subscriptionPlan);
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
  const pendingReviews = contributions.filter((c) => c.status === 'pending');

  const planLabel = getPlanLabelKo(subscriptionPlan);

  return (
    <div>
      {/* DUOLINGO-STYLE STICKY 3-PILL MY PAGE NAVIGATION */}
      <div
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 18,
          background: 'var(--c-bg)',
          paddingTop: 2,
          paddingBottom: 10,
          marginBottom: 8,
        }}
      >
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr 1fr',
            gap: 6,
            background: '#E7F3F6',
            padding: 5,
            borderRadius: 18,
            border: '1.5px solid #D1E7EE',
          }}
        >
          {([
            { id: 'bubu' as const, label: '부부 · 뱃지', icon: 'bubu' as const },
            { id: 'profile' as const, label: '프로필 · 자격', icon: 'user' as const },
            { id: 'settings' as const, label: '설정 · 장비', icon: 'settings' as const },
          ]).map((tb) => {
            const active = myTab === tb.id;
            return (
              <button
                key={tb.id}
                type="button"
                onClick={() => setMyTab(tb.id)}
                style={{
                  minHeight: 40,
                  borderRadius: 13,
                  border: active ? '1.5px solid #14C7AB' : '1.5px solid transparent',
                  background: active ? '#FFFFFF' : 'transparent',
                  color: active ? '#0D9E88' : '#5B7885',
                  fontSize: 12,
                  fontWeight: 900,
                  cursor: 'pointer',
                  fontFamily: 'inherit',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 4,
                  boxShadow: active ? '0 3px 0 #C8ECE5' : 'none',
                }}
              >
                <AppIcon name={tb.icon} size={15} color={active ? '#0D9E88' : '#6F8B98'} />
                <span>{tb.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* MY TAB 2: INLINE PROFILE & LICENSES */}
      {myTab === 'profile' && (
        <div>
          <div
            className="card"
            style={{
              background: 'linear-gradient(135deg, #EAFAF7 0%, #FFF8EC 100%)',
              borderColor: '#14C7AB',
              boxShadow: '0 4px 0 #CFEAE5',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 10,
              padding: '12px 14px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <BubuSvg stage={progress.stage} expression="happy" size={52} cosmetics={cosmetics} />
              <div>
                <div style={{ fontSize: 14.5, fontWeight: 900 }}>{profile.displayName} 다이버 카드</div>
                <div style={{ fontSize: 11.5, color: 'var(--c-text-sub)', fontWeight: 700 }}>
                  받은 도장 {stampCount}개 · 보유 자격 {(profile.licenses ?? []).length || 1}개
                </div>
              </div>
            </div>
            <button type="button" className="btn-3d btn-amber" style={{ width: 'auto', minHeight: 36, padding: '6px 11px', fontSize: 11.5 }} onClick={onGoStamps}>
              도장함 ▸
            </button>
          </div>
          <SettingsScreen
            profile={profile}
            settings={settings}
            locale={locale}
            embedded
            section="profile"
            onUpdateProfile={onUpdateProfile}
            onChangeLocale={onChangeLocale}
            onSaveSettings={onSaveSettings}
            onBack={() => setMyTab('bubu')}
            onImportToNewLog={onImportToNewLog}
            onLogout={onLogout}
            onToast={onToast}
          />
        </div>
      )}

      {/* MY TAB 3: INLINE SETTINGS, COMPUTER, LANGUAGE & MEMBERSHIP */}
      {myTab === 'settings' && (
        <div>
          <div
            className="card"
            style={{
              background: 'linear-gradient(135deg, #FFF7E8 0%, #FFFFFF 100%)',
              borderColor: '#FFB02E',
              boxShadow: '0 4px 0 #F2D7A4',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: 10,
              padding: '12px 14px',
            }}
          >
            <div>
              <div style={{ fontSize: 11, fontWeight: 800, color: '#9B6207' }}>멤버십 플랜</div>
              <div style={{ fontSize: 15, fontWeight: 900, color: 'var(--c-text)' }}>{planLabel}</div>
            </div>
            <button type="button" className="btn-3d btn-amber" style={{ width: 'auto', minHeight: 38, padding: '7px 13px', fontSize: 12 }} onClick={() => setPlanModalOpen(true)}>
              플랜 보기 ▸
            </button>
          </div>
          <SettingsScreen
            profile={profile}
            settings={settings}
            locale={locale}
            embedded
            section="settings"
            onUpdateProfile={onUpdateProfile}
            onChangeLocale={onChangeLocale}
            onSaveSettings={onSaveSettings}
            onBack={() => setMyTab('bubu')}
            onImportToNewLog={onImportToNewLog}
            onLogout={onLogout}
            onToast={onToast}
          />
        </div>
      )}

      {/* MY TAB 1: ADORABLE DUOLINGO-STYLE BUBU PLAYGROUND & BADGES */}
      {myTab === 'bubu' && (
      <>
      {/* 1. DUOLINGO-STYLE MY PAGE PROFILE & BUBU HERO */}
      <div className="card" style={{ borderColor: '#14C7AB', boxShadow: '0 5px 0 #D0ECE7', background: 'linear-gradient(180deg, #DCF6F2 0%, #F7FEFD 38%, #FFFFFF 100%)', position: 'relative', overflow: 'hidden' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            {profile.avatarUrl ? (
              <img src={profile.avatarUrl} alt={profile.displayName} style={{ width: 46, height: 46, borderRadius: '50%', objectFit: 'cover', border: '2.5px solid #14C7AB' }} />
            ) : (
              <div style={{ width: 46, height: 46, borderRadius: '50%', background: '#EAFAF7', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <AppIcon name="user" size={24} color="#0D9E88" />
              </div>
            )}
            <div style={{ textAlign: 'left' }}>
              <div style={{ fontSize: 16, fontWeight: 900, lineHeight: '19px' }}>{profile.displayName}</div>
              <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--c-text-sub)' }}>
                {profile.handle} · {profile.agency}
              </div>
            </div>
          </div>
          <button
            type="button"
            className="pill"
            onClick={() => setPlanModalOpen(true)}
            style={{
              border: '1.5px solid #FFB02E',
              background: subscriptionPlan === 'free' ? '#FFFDF8' : '#FFF3DF',
              color: '#9B6207',
              cursor: 'pointer',
              minHeight: 32,
            }}
          >
            {planLabel} ▸
          </button>
        </div>

        {/* Multi-Track Diver Licenses Pills (Rec / Tech / Freedive) */}
        {profile.licenses && profile.licenses.length > 0 && (
          <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap', marginBottom: 10 }}>
            {profile.licenses.map((lic) => (
              <span
                key={lic.id}
                className="pill"
                style={{
                  background: lic.track === 'technical' ? '#EAF0F7' : lic.track === 'freedive' ? '#F2ECFC' : '#EAFAF7',
                  color: lic.track === 'technical' ? '#2A4A72' : lic.track === 'freedive' ? '#5B35AD' : '#0D9E88',
                  fontSize: 10,
                }}
              >
                {lic.track === 'technical' ? '테크' : lic.track === 'freedive' ? '프리' : '레크'} · {lic.agency} {lic.level}
              </span>
            ))}
          </div>
        )}

        {/* Duolingo 4-Tile Tactile Overview Stats */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 6, marginBottom: 12 }}>
          <div style={{ background: '#FFF8EB', border: '1.5px solid #F7D497', borderRadius: 14, padding: '8px 4px', textAlign: 'center' }}>
            <div style={{ fontSize: 15, fontWeight: 900, color: '#D98E1B' }}>{profile.quizStreakDays}일</div>
            <div style={{ fontSize: 9, fontWeight: 800, color: '#9B6207' }}>연속 퀴즈</div>
          </div>
          <div style={{ background: '#EAFAF7', border: '1.5px solid #AEE9DF', borderRadius: 14, padding: '8px 4px', textAlign: 'center' }}>
            <div style={{ fontSize: 15, fontWeight: 900, color: '#0D9E88' }}>{xp.toLocaleString()}</div>
            <div style={{ fontSize: 9, fontWeight: 800, color: '#0D9E88' }}>누적 XP</div>
          </div>
          <div style={{ background: '#F2ECFC', border: '1.5px solid #D8C7F7', borderRadius: 14, padding: '8px 4px', textAlign: 'center' }}>
            <div style={{ fontSize: 15, fontWeight: 900, color: '#5B35AD' }}>{pearls} P</div>
            <div style={{ fontSize: 9, fontWeight: 800, color: '#5B35AD' }}>보유 진주</div>
          </div>
          <button
            type="button"
            onClick={onGoStamps}
            style={{ background: '#FFF3EC', border: '1.5px solid #F2C3A8', borderRadius: 14, padding: '8px 4px', textAlign: 'center', cursor: 'pointer' }}
          >
            <div style={{ fontSize: 15, fontWeight: 900, color: '#C2621F' }}>{stampCount}개</div>
            <div style={{ fontSize: 9, fontWeight: 800, color: '#C2621F' }}>받은 도장 ▸</div>
          </button>
        </div>

        {/* Bubu Companion Stage & Speech Bubble */}
        <div style={{ textAlign: 'center', marginBottom: 8 }}>
          <div style={{ display: 'inline-block', background: '#FFFFFF', border: '1.5px solid var(--c-border)', borderRadius: '16px 16px 16px 4px', padding: '5px 12px', fontSize: 12, fontWeight: 800, color: 'var(--c-text)', marginBottom: 4 }}>
            {justLeveledUp
              ? `LEVEL UP! Lv.${progress.level} ${progress.stageNameKo}가 되었어요!`
              : `Lv.${progress.level} ${progress.stageNameKo} · 로그 ${diveCount}건 함께 기록 중!`}
          </div>
          <div>
            <BubuSvg
              stage={progress.stage}
              expression={justLeveledUp ? 'celebrate' : 'happy'}
              size={134}
              cosmetics={cosmetics}
            />
          </div>
        </div>

        {/* Duolingo Chunky XP Bar */}
        <div style={{ background: '#F6FBFD', borderRadius: 14, padding: '9px 12px', marginBottom: 10, border: '1.5px solid var(--c-border)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, fontWeight: 800, marginBottom: 5 }}>
            <span style={{ color: 'var(--c-primary-deep)' }}>다음 레벨 Lv.{progress.level + 1}</span>
            <span>{progress.xpInLevel} / {progress.xpForNextLevel} XP ({progress.progressPct}%)</span>
          </div>
          <div style={{ height: 12, borderRadius: 99, background: '#DFEDF2', overflow: 'hidden' }}>
            <div style={{ width: `${progress.progressPct}%`, height: '100%', background: 'linear-gradient(90deg, #14C7AB, #FFB02E)', borderRadius: 99, transition: 'width 300ms ease' }} />
          </div>
        </div>

        {/* 5-Stage Evolution Roadmap */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 4, marginBottom: 10, textAlign: 'center' }}>
          {STAGE_ROADMAP.map((st) => {
            const unlocked = progress.stage >= st.stage;
            const current = progress.stage === st.stage;
            return (
              <div
                key={st.stage}
                style={{
                  background: current ? '#FFF3DF' : unlocked ? '#FFFFFF' : '#F4F8FA',
                  border: current ? '2px solid #FFB02E' : '1px solid var(--c-border)',
                  borderRadius: 12,
                  padding: '5px 2px',
                  opacity: unlocked ? 1 : 0.52,
                }}
              >
                <BubuSvg stage={st.stage} expression={unlocked ? 'idle' : 'sleep'} size={32} />
                <div style={{ fontSize: 9, fontWeight: 800 }}>{st.name}</div>
                <div style={{ fontSize: 8, color: 'var(--c-text-sub)', fontWeight: 700 }}>Lv.{st.lv}+</div>
              </div>
            );
          })}
        </div>

        {/* Tactile 3D Quick Action Row */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 6 }}>
          <button type="button" className="btn btn-primary btn-sm" style={{ width: '100%', minHeight: 42, fontSize: 12 }} onClick={() => setWardrobeOpen((v) => !v)}>
            <AppIcon name="award" size={14} color="#fff" />
            <span>{wardrobeOpen ? '닫기' : '꾸미기'}</span>
          </button>
          <button type="button" className="btn btn-white btn-sm" style={{ width: '100%', minHeight: 42, fontSize: 12 }} onClick={onGoStamps}>
            <AppIcon name="stamp" size={14} color="#C2621F" /> 도장 수첩
          </button>
          <button type="button" className="btn btn-white btn-sm" style={{ width: '100%', minHeight: 42, fontSize: 12 }} onClick={() => setMyTab('profile')}>
            <AppIcon name="user" size={14} color="#0D9E88" /> 프로필·자격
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
                style={{ width: '100%', minHeight: 40, fontSize: 12, borderColor: cosmetics[wardrobeSlot] === 'none' ? 'var(--c-primary)' : 'var(--c-border)' }}
                onClick={() => onEquipOrBuyCosmetic(wardrobeSlot, 'none', 0, '착용 해제')}
              >
                착용 안 함
              </button>
              {BUBU_COSMETIC_SHOP.filter((c) => c.slot === wardrobeSlot).map((item) => {
                const key = `${item.slot}:${item.value}`;
                const freeByPlan = entitlements.canUnlockLegendCosmeticsFree;
                const owned = freeByPlan || item.costPearls === 0 || ownedCosmetics.has(key);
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

      {/* 2. COMMUNITY PEER REVIEW QUEUE (Verify Site Maps & Species Photos for +25 XP!) */}
      <div className="card" style={{ borderColor: '#7B4FD6', boxShadow: '0 4px 0 #E1D5FA', background: '#FAF7FF' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 900, fontSize: 14, color: '#4B2896' }}>
            <AppIcon name="shield" size={17} color="#7B4FD6" />
            <span>커뮤니티 데이터 검증실 (Peer Review)</span>
          </div>
          <span className="pill" style={{ background: '#7B4FD6', color: '#fff' }}>대기 {pendingReviews.length}건</span>
        </div>
        <div style={{ fontSize: 11, color: '#5A4A7A', fontWeight: 700, marginBottom: 8 }}>
          다른 다이버가 올린 지형도·해양생물 사진을 검증(승인/신고)하면 <strong>+25 XP · +10 진주</strong>와 검수관 뱃지를 드려요! (3점 이상 공식 승격)
        </div>
        <button
          type="button"
          className="btn btn-white btn-sm"
          style={{ width: '100%', minHeight: 40, borderColor: '#C5B0F2', color: '#4B2896' }}
          onClick={() => setReviewOpen((v) => !v)}
        >
          {reviewOpen ? '검증 목록 접기' : `검증 대기 ${pendingReviews.length}건 심사하고 +25 XP 받기 ▸`}
        </button>

        {reviewOpen && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 10 }}>
            {contributions.map((c) => {
              const alreadyVoted = c.approvals.includes(profile.id) || c.rejections.includes(profile.id);
              const isSelf = c.authorId === profile.id;
              return (
                <div key={c.id} style={{ background: '#FFFFFF', borderRadius: 14, padding: 10, border: '1px solid #E1D5FA' }}>
                  <div style={{ display: 'flex', gap: 10, marginBottom: 6 }}>
                    <img src={c.imageUrl} alt={c.targetName} style={{ width: 68, height: 68, borderRadius: 10, objectFit: 'cover', flexShrink: 0 }} />
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 4 }}>
                        <span className="pill" style={{ fontSize: 9, background: c.kind === 'site_map' ? '#EAFAF7' : '#FFF3DF', color: c.kind === 'site_map' ? '#0D9E88' : '#9B6207' }}>
                          {c.kind === 'site_map' ? '사이트 지형도' : '도감 사진'}
                        </span>
                        <span style={{ fontSize: 10, fontWeight: 900, color: c.status === 'verified' ? '#0D9E88' : c.status === 'rejected' ? '#C94F3D' : '#7B4FD6' }}>
                          {c.status === 'verified' ? '공식 인증 ✓' : c.status === 'rejected' ? '반려됨' : `검증 ${c.weightedScore}/3점`}
                        </span>
                      </div>
                      <strong style={{ fontSize: 13, display: 'block', marginTop: 2 }}>{c.targetName}</strong>
                      <div style={{ fontSize: 11, color: 'var(--c-text-sub)' }}>{c.note}</div>
                      <div style={{ fontSize: 10, color: '#6F8B98', marginTop: 2 }}>
                        기여자: {c.authorName} ({c.authorHandle})
                      </div>
                    </div>
                  </div>
                  {c.status === 'pending' && (
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        style={{ width: '100%', minHeight: 36, fontSize: 12 }}
                        disabled={alreadyVoted || isSelf}
                        onClick={() => onReviewContribution(c.id, 'approve')}
                      >
                        {isSelf ? '본인 게시물' : alreadyVoted ? '심사 완료' : '정확해요 승인 (+25XP)'}
                      </button>
                      <button
                        type="button"
                        className="btn btn-white btn-sm"
                        style={{ width: '100%', minHeight: 36, fontSize: 12, color: '#C94F3D', borderColor: '#F3B7B0' }}
                        disabled={alreadyVoted || isSelf}
                        onClick={() => onReviewContribution(c.id, 'reject')}
                      >
                        오분류·신고
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 3. DUOLINGO DAILY XP QUESTS (EXACTLY 5) */}
      <div className="card" style={{ boxShadow: '0 4px 0 var(--c-border)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 900, fontSize: 15 }}>
            <AppIcon name="flame" size={17} color="#D98E1B" />
            <span>오늘의 XP 퀘스트</span>
          </div>
          <span className="pill" style={{ background: '#FFF3DF', color: '#9B6207' }}>
            {completedActivities.size} / {BUBU_XP_ACTIVITIES.length} 완료
          </span>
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
                  borderRadius: 16,
                  border: '1.5px solid',
                  borderColor: done ? '#14C7AB' : 'var(--c-border)',
                  background: done ? '#EAFAF7' : '#FFFFFF',
                  boxShadow: done ? 'none' : '0 3px 0 #E8F0F3',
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
                  {done ? '완료' : act.actionType === 'claim' ? '받기' : '이동'}
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* 4. SEPARATED BADGE SECTION A: LIMITED-TIME MISSIONS */}
      <div className="card" style={{ borderColor: '#FFB02E', boxShadow: '0 4px 0 #F5DCAC', background: 'linear-gradient(180deg, #FFFBF0 0%, #FFFFFF 100%)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 900, fontSize: 15 }}>
            <AppIcon name="award" size={17} color="#D98E1B" />
            <span>리미티드 미션 뱃지</span>
          </div>
          <span className="pill" style={{ background: '#FFF3DF', color: '#9B6207' }}>
            2026.12 한정 · {limitedEarnedCount}/{limitedBadges.length}
          </span>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
          {limitedBadges.map((b) => {
            const locked = !earnedBadgeCodes.has(b.code);
            return (
              <button
                key={b.code}
                type="button"
                onClick={() => onToast(`[리미티드] ${b.name} — ${b.desc} (+${b.xp} XP)`)}
                style={{
                  position: 'relative',
                  border: '1.5px solid #FFB02E',
                  borderRadius: 16,
                  padding: '10px 5px',
                  textAlign: 'center',
                  background: locked ? '#FAF8F2' : '#FFFFFF',
                  opacity: locked ? 0.62 : 1,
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

      {/* 5. SEPARATED BADGE SECTION B: YEARLY + ALL 12 MONTHLY SEASONAL BADGES */}
      <div className="card" style={{ boxShadow: '0 4px 0 var(--c-border)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 900, fontSize: 15 }}>
            <AppIcon name="trips" size={17} color="#0D9E88" />
            <span>기간별 뱃지 (연별 · 12개월)</span>
          </div>
          <span className="pill">{periodEarnedCount} / {yearlyBadges.length + monthlyBadges.length} 획득</span>
        </div>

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

        <div style={{ fontSize: 12, fontWeight: 800, color: 'var(--c-primary-deep)', marginBottom: 6 }}>월별 12개월 시그니처 뱃지 (1월~12월)</div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 6 }}>
          {monthlyBadges.map((b) => {
            const locked = !earnedBadgeCodes.has(b.code);
            return (
              <button
                key={b.code}
                type="button"
                onClick={() => onToast(`[${b.periodLabel}] ${b.name} — ${b.desc} (+${b.xp} XP)`)}
                style={{
                  border: locked ? '1px solid var(--c-border)' : `1.5px solid ${b.accent}`,
                  borderRadius: 14,
                  padding: '8px 3px',
                  textAlign: 'center',
                  background: locked ? '#F8FBFC' : '#FFFFFF',
                  opacity: locked ? 0.52 : 1,
                  cursor: 'pointer',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 3,
                }}
              >
                <BadgeIcon iconKey={b.iconKey} accent={b.accent} tier="monthly" size={44} locked={locked} />
                <span style={{ fontSize: 9, fontWeight: 900, color: locked ? 'var(--c-text-sub)' : b.accent }}>{b.periodLabel}</span>
                <div style={{ fontSize: 9.5, fontWeight: 800, lineHeight: '12px', color: 'var(--c-text)' }}>
                  {b.name.replace(/^\d+월\s*/, '')}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 6. SEPARATED BADGE SECTION C: STANDARD & COMMUNITY BADGES */}
      <div className="card" style={{ boxShadow: '0 4px 0 var(--c-border)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 900, fontSize: 15 }}>
            <AppIcon name="shield" size={17} color="#0D9E88" />
            <span>일반 · 커뮤니티 뱃지 컬렉션</span>
          </div>
          <span className="pill">{standardEarnedCount} / {standardBadges.length} 획득</span>
        </div>

        <div style={{ display: 'flex', gap: 6, overflowX: 'auto', paddingBottom: 8, marginBottom: 8 }}>
          {([
            ['all', '전체'],
            ['community', '커뮤니티 기여'],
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
      </>
      )}

      {/* Membership Plan Comparison Sheet (무료 / 오픈워터 / 어드밴스드 × 월·연 구독) */}
      {planModalOpen && (
        <div
          style={{ position: 'fixed', inset: 0, background: 'rgba(12,24,31,.6)', display: 'flex', alignItems: 'flex-end', justifyContent: 'center', zIndex: 60, padding: 14 }}
          onClick={(e) => { if (e.target === e.currentTarget) setPlanModalOpen(false); }}
        >
          <div className="card" style={{ width: '100%', maxWidth: 410, margin: 0, maxHeight: '88vh', overflowY: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <strong style={{ fontSize: 16 }}>멤버십 플랜 선택</strong>
              <button type="button" className="pill" style={{ border: 'none', cursor: 'pointer' }} onClick={() => setPlanModalOpen(false)}>닫기</button>
            </div>
            <div style={{ fontSize: 11.5, color: 'var(--c-text-sub)', fontWeight: 700, marginBottom: 10 }}>
              무료 · 오픈워터 · 어드밴스드 3단계 등급과 월간/연간 결제를 자유롭게 선택할 수 있어요.
            </div>

            {/* Monthly vs Annual Billing Toggle */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, background: '#F0F6F8', padding: 4, borderRadius: 13, marginBottom: 12 }}>
              <button
                type="button"
                onClick={() => setBillingCycle('monthly')}
                style={{
                  minHeight: 36,
                  borderRadius: 10,
                  border: 'none',
                  background: billingCycle === 'monthly' ? '#FFFFFF' : 'transparent',
                  color: billingCycle === 'monthly' ? '#17323D' : 'var(--c-text-sub)',
                  fontWeight: 900,
                  fontSize: 12,
                  cursor: 'pointer',
                  fontFamily: 'inherit',
                }}
              >
                월간 구독
              </button>
              <button
                type="button"
                onClick={() => setBillingCycle('annual')}
                style={{
                  minHeight: 36,
                  borderRadius: 10,
                  border: 'none',
                  background: billingCycle === 'annual' ? '#FFFFFF' : 'transparent',
                  color: billingCycle === 'annual' ? '#0D9E88' : 'var(--c-text-sub)',
                  fontWeight: 900,
                  fontSize: 12,
                  cursor: 'pointer',
                  fontFamily: 'inherit',
                }}
              >
                연간 구독 (최대 33% 할인)
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
              {SUBSCRIPTION_PLAN_TIERS.map((pl) => {
                const targetPlanId = pl.tier === 'free' ? 'free' : billingCycle === 'annual' ? pl.annualPlanId : pl.monthlyPlanId;
                const active = subscriptionPlan === targetPlanId;
                const priceLabel =
                  pl.tier === 'free'
                    ? '₩0 / 평생'
                    : billingCycle === 'annual'
                      ? `₩${pl.annualPriceKrw.toLocaleString()} / 년`
                      : `₩${pl.monthlyPriceKrw.toLocaleString()} / 월`;
                return (
                  <button
                    key={pl.tier}
                    type="button"
                    onClick={() => {
                      onChangePlan(targetPlanId);
                      onToast(`${getPlanLabelKo(targetPlanId)} 플랜이 적용되었어요!`);
                    }}
                    style={{
                      textAlign: 'left',
                      padding: 13,
                      borderRadius: 16,
                      border: active ? `2px solid ${pl.accent}` : '1.5px solid var(--c-border)',
                      background: active ? '#F5FCFA' : '#FFFFFF',
                      cursor: 'pointer',
                      fontFamily: 'inherit',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 3 }}>
                      <strong style={{ fontSize: 14.5, color: 'var(--c-text)' }}>{pl.titleKo}</strong>
                      <span className="pill" style={{ background: active ? pl.accent : '#FFF3DF', color: active ? '#fff' : '#9B6207' }}>
                        {priceLabel}
                      </span>
                    </div>
                    <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--c-text-sub)', marginBottom: 6 }}>{pl.subtitleKo}</div>
                    <ul style={{ margin: 0, paddingLeft: 16, fontSize: 11.5, color: '#34505B', lineHeight: '18px' }}>
                      {pl.features.map((ft) => (
                        <li key={ft}>{ft}</li>
                      ))}
                    </ul>
                  </button>
                );
              })}
            </div>
            <div style={{ textAlign: 'center', marginTop: 10 }}>
              <button type="button" className="btn btn-white btn-sm" onClick={() => { setPlanModalOpen(false); onGoWorld(); }}>
                다이브맵에서 확인하기
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
