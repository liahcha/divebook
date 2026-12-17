import { useMemo, useState } from 'react';
import {
  SEED_COMPANION_PROFILES,
  SEED_TOGETHER_POSTS,
  type CompanionDiverProfile,
  type DevAccountProfile,
  type DiveMode,
  type TogetherCategory,
  type TogetherPost,
} from '@divebook/domain';
import { AppIcon } from '../../components/AppIcon';
import { DestinationPickerModal, type DestinationOption } from '../../components/DestinationPickerModal';

interface Props {
  profile: DevAccountProfile;
  locale: string;
  onNotify: (msg: string) => void;
  onRewardXp?: (amount: number, reason: string) => void;
}

const POSTS_STORAGE_KEY = 'divebook_together_posts_v2';
const PROFILES_STORAGE_KEY = 'divebook_companion_profiles_v1';

function loadPosts(): TogetherPost[] {
  try {
    const raw = localStorage.getItem(POSTS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as TogetherPost[];
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {}
  return SEED_TOGETHER_POSTS;
}

function loadCompanionProfiles(): CompanionDiverProfile[] {
  try {
    const raw = localStorage.getItem(PROFILES_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as CompanionDiverProfile[];
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {}
  return SEED_COMPANION_PROFILES;
}

const TAG_META: Record<DiveMode, { ko: string; en: string; bg: string; fg: string; border: string }> = {
  scuba: { ko: '스쿠버', en: 'Scuba', bg: '#EAFAF7', fg: '#0D9E88', border: '#9AE3D6' },
  freedive: { ko: '프리다이빙', en: 'Freediving', bg: '#F2ECFE', fg: '#6B3FD0', border: '#D2BDFB' },
  technical: { ko: '테크니컬', en: 'Technical', bg: '#FFF3DF', fg: '#B86E08', border: '#F5CE8B' },
};

const CAT_META: Record<TogetherCategory, { ko: string; en: string; icon: 'users' | 'bolt' | 'chat' }> = {
  companion: { ko: '동행 매칭', en: 'Companions', icon: 'users' },
  lightning: { ko: '번개 모임', en: 'Meetups', icon: 'bolt' },
  board: { ko: '게시판', en: 'Board', icon: 'chat' },
};

export function TogetherCommunityScreen({ profile, locale, onNotify, onRewardXp }: Props) {
  const isKo = locale === 'ko';
  const [posts, setPosts] = useState<TogetherPost[]>(() => loadPosts());
  const [companions, setCompanions] = useState<CompanionDiverProfile[]>(() => loadCompanionProfiles());
  const [category, setCategory] = useState<TogetherCategory>('companion');
  const [modeFilter, setModeFilter] = useState<'all' | DiveMode>('all');
  const [selectedRegion, setSelectedRegion] = useState<DestinationOption | null>(null);
  const [regionPickerMode, setRegionPickerMode] = useState<'filter' | 'compose' | null>(null);
  const [search, setSearch] = useState('');

  // Companion profile detail modal
  const [activeDiver, setActiveDiver] = useState<CompanionDiverProfile | null>(null);

  // Comments & composer
  const [expandedComments, setExpandedComments] = useState<Record<string, boolean>>({});
  const [commentDrafts, setCommentDrafts] = useState<Record<string, string>>({});
  const [showCompose, setShowCompose] = useState(false);

  // Composer form
  const [formCategory, setFormCategory] = useState<TogetherCategory>('lightning');
  const [formTags, setFormTags] = useState<DiveMode[]>(['scuba']);
  const [formTitle, setFormTitle] = useState('');
  const [formRegionOpt, setFormRegionOpt] = useState<DestinationOption | null>(null);
  const [formLocationDetail, setFormLocationDetail] = useState('');
  const [formDateRange, setFormDateRange] = useState('');
  const [formMaxMembers, setFormMaxMembers] = useState(4);
  const [formLevelReq, setFormLevelReq] = useState('');
  const [formStyleTags, setFormStyleTags] = useState('여유 펀다이빙, 수중사진');
  const [formBody, setFormBody] = useState('');

  const updatePosts = (next: TogetherPost[]) => {
    setPosts(next);
    try {
      localStorage.setItem(POSTS_STORAGE_KEY, JSON.stringify(next));
    } catch {}
  };

  const updateCompanions = (next: CompanionDiverProfile[]) => {
    setCompanions(next);
    try {
      localStorage.setItem(PROFILES_STORAGE_KEY, JSON.stringify(next));
    } catch {}
  };

  const filteredCompanions = useMemo(() => {
    const q = search.trim().toLowerCase();
    return companions.filter((c) => {
      if (modeFilter !== 'all' && !c.diveTags.includes(modeFilter)) return false;
      if (selectedRegion && c.targetRegionId !== selectedRegion.id && !c.targetDestination.includes(selectedRegion.nameKo)) {
        return false;
      }
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        c.targetDestination.toLowerCase().includes(q) ||
        c.bio.toLowerCase().includes(q) ||
        c.styleTags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [companions, modeFilter, selectedRegion, search]);

  const filteredPosts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return posts.filter((p) => {
      if (p.category !== category) return false;
      if (modeFilter !== 'all' && !p.diveTags.includes(modeFilter)) return false;
      if (category === 'lightning' && selectedRegion) {
        const matchId = p.regionId === selectedRegion.id;
        const matchText =
          p.location.includes(selectedRegion.nameKo) ||
          (selectedRegion.id === 'korea-pool' && (p.location.includes('K-26') || p.location.includes('딥스테이션')));
        if (!matchId && !matchText) return false;
      }
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.body.toLowerCase().includes(q) ||
        p.location.toLowerCase().includes(q) ||
        p.authorName.toLowerCase().includes(q)
      );
    });
  }, [posts, category, modeFilter, selectedRegion, search]);

  const counts = useMemo(
    () => ({
      companion: companions.length,
      lightning: posts.filter((p) => p.category === 'lightning').length,
      board: posts.filter((p) => p.category === 'board').length,
    }),
    [companions.length, posts],
  );

  const toggleMatchDiver = (diver: CompanionDiverProfile) => {
    const matching = !diver.matchedByMe;
    const next = companions.map((c) => (c.id === diver.id ? { ...c, matchedByMe: matching } : c));
    updateCompanions(next);
    if (activeDiver?.id === diver.id) setActiveDiver({ ...diver, matchedByMe: matching });
    onNotify(
      matching
        ? `${diver.name}님께 동행 제안을 보냈어요! 수락 시 채팅이 열립니다.`
        : `${diver.name}님 동행 제안을 취소했어요.`,
    );
    if (matching && onRewardXp) onRewardXp(10, '동행 제안 보내기');
  };

  const toggleJoin = (postId: string) => {
    const target = posts.find((p) => p.id === postId);
    if (!target) return;
    const joining = !target.joinedByMe;
    const max = target.maxMembers ?? 4;
    const curr = target.currentMembers ?? 1;
    if (joining && curr >= max) {
      onNotify(isKo ? '모집 정원이 마감되었어요.' : 'Group is full.');
      return;
    }
    const next = posts.map((p) =>
      p.id === postId
        ? { ...p, joinedByMe: joining, currentMembers: joining ? Math.min(max, curr + 1) : Math.max(1, curr - 1) }
        : p,
    );
    updatePosts(next);
    onNotify(joining ? `'${target.location}' 번개 참여 신청 완료!` : '참여 신청을 취소했어요.');
    if (joining && onRewardXp) onRewardXp(10, '번개 모임 참여');
  };

  const toggleLike = (postId: string) => {
    updatePosts(
      posts.map((p) =>
        p.id === postId
          ? { ...p, likedByMe: !p.likedByMe, likes: p.likedByMe ? Math.max(0, p.likes - 1) : p.likes + 1 }
          : p,
      ),
    );
  };

  const addComment = (postId: string) => {
    const text = (commentDrafts[postId] ?? '').trim();
    if (!text) return;
    updatePosts(
      posts.map((p) =>
        p.id === postId
          ? {
              ...p,
              comments: [
                ...p.comments,
                {
                  id: `cm-${Date.now()}`,
                  authorName: profile.displayName,
                  authorHandle: profile.handle,
                  text,
                  createdAtLabel: '방금 전',
                },
              ],
            }
          : p,
      ),
    );
    setCommentDrafts((prev) => ({ ...prev, [postId]: '' }));
    setExpandedComments((prev) => ({ ...prev, [postId]: true }));
  };

  const toggleFormTag = (tag: DiveMode) => {
    setFormTags((prev) => (prev.includes(tag) ? (prev.length > 1 ? prev.filter((x) => x !== tag) : prev) : [...prev, tag]));
  };

  const handleSubmitCompose = () => {
    if (formCategory === 'companion') {
      if (!formBody.trim()) {
        onNotify('나를 소개하는 한 마디와 희망 스타일을 입력해 주세요.');
        return;
      }
      const destLabel = formRegionOpt
        ? `${formRegionOpt.countryKo} · ${formRegionOpt.nameKo}`
        : formLocationDetail.trim() || '제주 서귀포';
      const newProfile: CompanionDiverProfile = {
        id: `cp-${Date.now()}`,
        name: profile.displayName,
        handle: profile.handle,
        ageGroup: '다이버',
        genderLabel: '오픈 프로필',
        diveTags: formTags,
        agency: profile.agency,
        level: profile.level,
        logCount: 150,
        targetRegionId: formRegionOpt?.id ?? 'jeju-seogwipo',
        targetDestination: destLabel,
        targetCountry: formRegionOpt?.countryKo ?? '대한민국',
        dateRange: formDateRange.trim() || '일정 협의',
        styleTags: formStyleTags
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean)
          .slice(0, 4),
        bio: formBody.trim(),
        visitedPlaces: ['제주 서귀포', '누사 페니다', '보홀'],
        avatarGradient: 'linear-gradient(135deg, #14C7AB, #0D9E88)',
        recentMood: '새 동행 프로필 등록 완료!',
      };
      updateCompanions([newProfile, ...companions]);
      setCategory('companion');
      setShowCompose(false);
      setFormBody('');
      onNotify('내 동행 프로필이 등록되었어요!');
      if (onRewardXp) onRewardXp(15, '동행 프로필 등록');
      return;
    }

    if (!formTitle.trim() || !formBody.trim()) {
      onNotify('제목과 내용을 입력해 주세요.');
      return;
    }
    const loc = formRegionOpt
      ? formLocationDetail.trim()
        ? `${formRegionOpt.nameKo} · ${formLocationDetail.trim()}`
        : `${formRegionOpt.countryKo} · ${formRegionOpt.nameKo}`
      : formLocationDetail.trim() || '장소 협의';

    const newPost: TogetherPost = {
      id: `tg-${Date.now()}`,
      category: formCategory,
      diveTags: formTags,
      title: formTitle.trim(),
      body: formBody.trim(),
      location: loc,
      regionId: formRegionOpt?.id,
      country: formRegionOpt?.countryKo,
      dateRange: formCategory === 'lightning' ? formDateRange.trim() || '일정 협의' : undefined,
      maxMembers: formCategory === 'lightning' ? formMaxMembers : undefined,
      currentMembers: formCategory === 'lightning' ? 1 : undefined,
      joinedByMe: formCategory === 'lightning',
      levelRequirement: formLevelReq.trim() || undefined,
      authorName: profile.displayName,
      authorHandle: profile.handle,
      authorBadge: `${profile.agency} ${profile.level}`,
      createdAtLabel: '방금 전',
      likes: 0,
      comments: [],
    };
    updatePosts([newPost, ...posts]);
    setCategory(formCategory);
    setShowCompose(false);
    setFormTitle('');
    setFormLocationDetail('');
    setFormDateRange('');
    setFormLevelReq('');
    setFormBody('');
    onNotify('새 글이 등록되었어요!');
    if (onRewardXp) onRewardXp(15, '함께가요 글 작성');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 11 }}>
      {/* Hero Header + 3 Distinct Community Tabs */}
      <div
        className="card"
        style={{
          marginBottom: 0,
          background: 'linear-gradient(135deg, #103A4A 0%, #0D8C7D 65%, #14C7AB 100%)',
          color: '#fff',
          border: 'none',
          padding: '15px 15px 13px',
        }}
      >
        <div className="row" style={{ alignItems: 'center', gap: 10 }}>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 18, fontWeight: 900, letterSpacing: '-0.3px' }}>
              {isKo ? '함께가요' : 'Dive Together'}
            </div>
            <div style={{ fontSize: 12, opacity: 0.9, marginTop: 2 }}>
              {category === 'companion'
                ? '프로필로 성향 맞는 다이빙 버디를 찾아보세요'
                : category === 'lightning'
                  ? '원하는 다이빙 지역을 골라 번개 모임에 바로 참여해요'
                  : '바다 후기 · 장비 팁 · 질문을 자유롭게 나눠요'}
            </div>
          </div>
          <button
            type="button"
            className="btn-3d btn-amber"
            style={{ minHeight: 38, width: 'auto', padding: '7px 12px', fontSize: 12.5 }}
            onClick={() => {
              setFormCategory(category);
              setFormRegionOpt(selectedRegion);
              setShowCompose(true);
            }}
          >
            + {category === 'companion' ? '내 프로필' : '글쓰기'}
          </button>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 7, marginTop: 12 }}>
          {(['companion', 'lightning', 'board'] as TogetherCategory[]).map((cat) => {
            const active = category === cat;
            const meta = CAT_META[cat];
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                style={{
                  borderRadius: 13,
                  border: active ? '2px solid #fff' : '1px solid rgba(255,255,255,0.24)',
                  background: active ? '#fff' : 'rgba(255,255,255,0.14)',
                  color: active ? '#17323D' : '#fff',
                  padding: '8px 6px',
                  cursor: 'pointer',
                  fontFamily: 'inherit',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 2,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 12.5, fontWeight: 900 }}>
                  <AppIcon name={meta.icon} size={14} color={active ? '#0D9E88' : '#fff'} />
                  <span>{isKo ? meta.ko : meta.en}</span>
                </div>
                <span style={{ fontSize: 10, fontWeight: 700, opacity: active ? 0.72 : 0.85 }}>{counts[cat]}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Filter Bar: MyRealTrip-Style Region Selector (Zero horizontal scroll!) + Mode Filter */}
      <div className="card" style={{ marginBottom: 0, padding: '11px 12px' }}>
        {category !== 'board' && (
          <button
            type="button"
            onClick={() => setRegionPickerMode('filter')}
            style={{
              width: '100%',
              minHeight: 44,
              borderRadius: 13,
              border: selectedRegion ? '2px solid #14C7AB' : '1.5px solid var(--c-border)',
              background: selectedRegion ? '#EAFAF7' : '#F7FBFC',
              padding: '0 12px',
              marginBottom: 9,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              cursor: 'pointer',
              fontFamily: 'inherit',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
              <AppIcon name="pin" size={16} color="#0D9E88" />
              <div style={{ textAlign: 'left' }}>
                <div style={{ fontSize: 10, fontWeight: 800, color: 'var(--c-text-sub)', lineHeight: '12px' }}>
                  다이빙 지역 선택
                </div>
                <div style={{ fontSize: 13.5, fontWeight: 900, color: 'var(--c-text)', lineHeight: '18px' }}>
                  {selectedRegion ? `${selectedRegion.countryKo} · ${selectedRegion.nameKo}` : '전체 다이빙 지역'}
                </div>
              </div>
            </div>
            <span
              style={{
                fontSize: 11.5,
                fontWeight: 800,
                color: '#0D9E88',
                background: '#FFFFFF',
                padding: '4px 10px',
                borderRadius: 99,
                border: '1px solid #C5ECE5',
              }}
            >
              지역 고르기 ▾
            </span>
          </button>
        )}

        {/* 4-column Mode Filter (zero horizontal scroll) */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 5, marginBottom: 8 }}>
          {(['all', 'scuba', 'freedive', 'technical'] as const).map((m) => {
            const active = modeFilter === m;
            const label = m === 'all' ? '전체' : TAG_META[m].ko;
            return (
              <button
                key={m}
                type="button"
                onClick={() => setModeFilter(m)}
                style={{
                  borderRadius: 10,
                  padding: '7px 4px',
                  fontSize: 11.5,
                  fontWeight: 800,
                  cursor: 'pointer',
                  fontFamily: 'inherit',
                  border: active
                    ? `1.5px solid ${m === 'all' ? 'var(--c-primary)' : TAG_META[m].fg}`
                    : '1.5px solid var(--c-border)',
                  background: active ? (m === 'all' ? 'var(--c-primary-soft)' : TAG_META[m].bg) : '#fff',
                  color: active ? (m === 'all' ? 'var(--c-primary-deep)' : TAG_META[m].fg) : 'var(--c-text-sub)',
                }}
              >
                {label}
              </button>
            );
          })}
        </div>

        <input
          className="field-input"
          style={{ padding: '8px 12px', fontSize: 13 }}
          placeholder={
            category === 'companion'
              ? '다이버 이름, 스타일(수중사진, 딥), 여행지 검색…'
              : `${CAT_META[category].ko} 검색 (예: K-26, 보홀, 제주, 장비…)`
          }
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* ======================================================= */}
      {/* TAB 1: 동행 매칭 — 사람(다이버)별 프로필 카드 & 상세 보기 */}
      {/* ======================================================= */}
      {category === 'companion' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {filteredCompanions.length === 0 ? (
            <div className="card" style={{ textAlign: 'center', padding: '26px 14px' }}>
              <div style={{ fontSize: 14, fontWeight: 800 }}>선택한 조건에 맞는 동행 다이버가 아직 없어요.</div>
              <button
                type="button"
                className="btn-3d btn-white"
                style={{ marginTop: 10, width: 'auto', padding: '8px 14px', minHeight: 38 }}
                onClick={() => {
                  setSelectedRegion(null);
                  setModeFilter('all');
                  setSearch('');
                }}
              >
                필터 초기화
              </button>
            </div>
          ) : (
            filteredCompanions.map((diver) => (
              <div
                key={diver.id}
                className="card"
                onClick={() => setActiveDiver(diver)}
                style={{
                  marginBottom: 0,
                  padding: '14px 15px',
                  cursor: 'pointer',
                  borderColor: diver.matchedByMe ? '#14C7AB' : 'var(--c-border)',
                }}
              >
                {/* Profile Header */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 11 }}>
                  <div
                    style={{
                      width: 52,
                      height: 52,
                      borderRadius: 18,
                      background: diver.avatarGradient,
                      color: '#fff',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: 20,
                      fontWeight: 900,
                      flexShrink: 0,
                      boxShadow: '0 4px 10px rgba(23,50,61,0.14)',
                    }}
                  >
                    {diver.name.slice(0, 1)}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                      <strong style={{ fontSize: 15.5, color: 'var(--c-text)' }}>{diver.name}</strong>
                      <span style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--c-text-sub)' }}>
                        {diver.ageGroup} · {diver.genderLabel}
                      </span>
                    </div>
                    <div style={{ fontSize: 11.5, fontWeight: 800, color: '#0D9E88', marginTop: 2 }}>
                      {diver.agency} {diver.level} · {diver.logCount}로그
                    </div>
                    <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', marginTop: 5 }}>
                      {diver.diveTags.map((tg) => (
                        <span
                          key={tg}
                          style={{
                            fontSize: 10.5,
                            fontWeight: 800,
                            padding: '2px 7px',
                            borderRadius: 99,
                            background: TAG_META[tg].bg,
                            color: TAG_META[tg].fg,
                          }}
                        >
                          #{TAG_META[tg].ko}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Target Trip Highlight */}
                <div
                  style={{
                    marginTop: 10,
                    padding: '9px 11px',
                    borderRadius: 12,
                    background: '#F4FAFC',
                    border: '1px solid var(--c-border)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 8,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 12.5, fontWeight: 900, color: 'var(--c-text)' }}>
                    <AppIcon name="pin" size={14} color="#0D9E88" />
                    <span>{diver.targetDestination}</span>
                  </div>
                  <span style={{ fontSize: 11.5, fontWeight: 800, color: '#0D9E88', whiteSpace: 'nowrap' }}>
                    {diver.dateRange}
                  </span>
                </div>

                {/* Bio */}
                <p style={{ margin: '9px 0 8px', fontSize: 12.5, lineHeight: 1.5, color: '#34505B' }}>{diver.bio}</p>

                {/* Style Tags */}
                <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap', marginBottom: 10 }}>
                  {diver.styleTags.map((st) => (
                    <span
                      key={st}
                      style={{
                        fontSize: 11,
                        fontWeight: 700,
                        padding: '3px 8px',
                        borderRadius: 8,
                        background: '#F0F6F8',
                        color: '#476572',
                      }}
                    >
                      {st}
                    </span>
                  ))}
                </div>

                {/* Actions */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.2fr', gap: 7 }}>
                  <button
                    type="button"
                    className="btn-3d btn-white"
                    style={{ minHeight: 38, fontSize: 12.5 }}
                    onClick={(e) => {
                      e.stopPropagation();
                      setActiveDiver(diver);
                    }}
                  >
                    프로필 상세 보기
                  </button>
                  <button
                    type="button"
                    className={`btn-3d ${diver.matchedByMe ? 'btn-amber' : 'btn-mint'}`}
                    style={{ minHeight: 38, fontSize: 12.5 }}
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleMatchDiver(diver);
                    }}
                  >
                    {diver.matchedByMe ? '동행 제안 보냄 ✓' : '동행 제안하기'}
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* ======================================================= */}
      {/* TAB 2 & 3: 번개 모임 (지역 필터) & 게시판                */}
      {/* ======================================================= */}
      {category !== 'companion' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {filteredPosts.length === 0 ? (
            <div className="card" style={{ textAlign: 'center', padding: '26px 14px' }}>
              <div style={{ fontSize: 14, fontWeight: 800 }}>
                {selectedRegion
                  ? `'${selectedRegion.nameKo}' 지역에 진행 중인 번개가 아직 없어요.`
                  : '조건에 맞는 글이 아직 없어요.'}
              </div>
              <div style={{ display: 'flex', gap: 8, justifyContent: 'center', marginTop: 10 }}>
                {selectedRegion && (
                  <button
                    type="button"
                    className="btn-3d btn-white"
                    style={{ width: 'auto', minHeight: 38, padding: '7px 12px', fontSize: 12.5 }}
                    onClick={() => setSelectedRegion(null)}
                  >
                    전체 지역 보기
                  </button>
                )}
                <button
                  type="button"
                  className="btn-3d btn-mint"
                  style={{ width: 'auto', minHeight: 38, padding: '7px 14px', fontSize: 12.5 }}
                  onClick={() => {
                    setFormCategory(category);
                    setFormRegionOpt(selectedRegion);
                    setShowCompose(true);
                  }}
                >
                  + 이 지역 번개 열기
                </button>
              </div>
            </div>
          ) : (
            filteredPosts.map((post) => {
              const isOpenComments = Boolean(expandedComments[post.id]);
              const hasSlots = post.category === 'lightning' && typeof post.maxMembers === 'number';
              const curr = post.currentMembers ?? 1;
              const max = post.maxMembers ?? 4;
              const isFull = curr >= max && !post.joinedByMe;
              return (
                <article key={post.id} className="card" style={{ marginBottom: 0, padding: '14px 15px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6, flexWrap: 'wrap' }}>
                    <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
                      {post.diveTags.map((tag) => (
                        <span
                          key={tag}
                          style={{
                            fontSize: 11,
                            fontWeight: 800,
                            padding: '3px 8px',
                            borderRadius: 99,
                            background: TAG_META[tag].bg,
                            color: TAG_META[tag].fg,
                            border: `1px solid ${TAG_META[tag].border}`,
                          }}
                        >
                          #{TAG_META[tag].ko}
                        </span>
                      ))}
                      {post.category === 'lightning' && (
                        <span style={{ fontSize: 11, fontWeight: 800, padding: '3px 8px', borderRadius: 99, background: '#FFF3DF', color: '#C2621F' }}>
                          번개
                        </span>
                      )}
                    </div>
                    <span style={{ fontSize: 11, color: 'var(--c-text-sub)', fontWeight: 700 }}>{post.createdAtLabel}</span>
                  </div>

                  <h3 style={{ margin: '8px 0 5px', fontSize: 15, fontWeight: 900, lineHeight: 1.38 }}>{post.title}</h3>
                  <p style={{ margin: 0, fontSize: 13, lineHeight: 1.55, color: '#314D58' }}>{post.body}</p>

                  <div
                    style={{
                      marginTop: 10,
                      padding: '8px 11px',
                      borderRadius: 12,
                      background: 'var(--c-bg)',
                      border: '1px solid var(--c-border)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 3,
                      fontSize: 12,
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontWeight: 800 }}>
                      <AppIcon name="pin" size={14} color="#0D9E88" />
                      <span>{post.location}</span>
                      {post.dateRange && (
                        <span style={{ marginLeft: 'auto', color: 'var(--c-primary-deep)', fontSize: 11.5 }}>{post.dateRange}</span>
                      )}
                    </div>
                    {post.levelRequirement && (
                      <div style={{ fontSize: 11.5, color: 'var(--c-text-sub)', fontWeight: 700 }}>
                        권장 조건: {post.levelRequirement}
                      </div>
                    )}
                  </div>

                  {hasSlots && (
                    <div style={{ marginTop: 10, display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div style={{ flex: 1 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11.5, fontWeight: 800, marginBottom: 4 }}>
                          <span style={{ color: isFull ? 'var(--c-danger)' : 'var(--c-primary-deep)' }}>
                            {isFull ? '모집 마감' : `${curr} / ${max}명 참여중`}
                          </span>
                          <span style={{ color: 'var(--c-text-sub)' }}>{Math.max(0, max - curr)}자리 남음</span>
                        </div>
                        <div style={{ height: 7, borderRadius: 99, background: '#E6F0F4', overflow: 'hidden' }}>
                          <div
                            style={{
                              width: `${Math.min(100, Math.round((curr / max) * 100))}%`,
                              height: '100%',
                              borderRadius: 99,
                              background: post.joinedByMe ? '#14C7AB' : 'linear-gradient(90deg, #14C7AB, #FFB02E)',
                            }}
                          />
                        </div>
                      </div>
                      <button
                        type="button"
                        className={`btn-3d ${post.joinedByMe ? 'btn-white' : 'btn-mint'}`}
                        style={{ minHeight: 38, width: 'auto', padding: '7px 14px', fontSize: 12.5 }}
                        disabled={isFull}
                        onClick={() => toggleJoin(post.id)}
                      >
                        {post.joinedByMe ? '참여중 ✓' : isFull ? '마감' : '함께하기'}
                      </button>
                    </div>
                  )}

                  <div
                    style={{
                      marginTop: 11,
                      paddingTop: 10,
                      borderTop: '1px solid var(--c-border)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                    }}
                  >
                    <div style={{ fontSize: 12, fontWeight: 800 }}>
                      {post.authorName}{' '}
                      {post.authorBadge && (
                        <span style={{ fontSize: 10.5, fontWeight: 700, color: 'var(--c-text-sub)' }}>· {post.authorBadge}</span>
                      )}
                    </div>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button type="button" className="chip" style={{ padding: '4px 10px' }} onClick={() => toggleLike(post.id)}>
                        <AppIcon name={post.likedByMe ? 'heartFilled' : 'heart'} size={13} color={post.likedByMe ? '#E05A63' : '#6F8B98'} />
                        {post.likes}
                      </button>
                      <button
                        type="button"
                        className={`chip ${isOpenComments ? 'active' : ''}`}
                        style={{ padding: '4px 10px' }}
                        onClick={() => setExpandedComments((p) => ({ ...p, [post.id]: !p[post.id] }))}
                      >
                        <AppIcon name="chat" size={13} />
                        {post.comments.length}
                      </button>
                    </div>
                  </div>

                  {isOpenComments && (
                    <div style={{ marginTop: 9, paddingTop: 9, borderTop: '1px dashed var(--c-border)', display: 'flex', flexDirection: 'column', gap: 6 }}>
                      {post.comments.map((cm) => (
                        <div key={cm.id} style={{ padding: '7px 10px', borderRadius: 10, background: 'var(--c-bg)', fontSize: 12 }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 2 }}>
                            <b>{cm.authorName}</b>
                            <span style={{ fontSize: 10.5, color: 'var(--c-text-sub)' }}>{cm.createdAtLabel}</span>
                          </div>
                          <div>{cm.text}</div>
                        </div>
                      ))}
                      <div style={{ display: 'flex', gap: 6 }}>
                        <input
                          className="field-input"
                          style={{ flex: 1, padding: '8px 10px', fontSize: 12.5 }}
                          placeholder="댓글 남기기…"
                          value={commentDrafts[post.id] ?? ''}
                          onChange={(e) => setCommentDrafts((p) => ({ ...p, [post.id]: e.target.value }))}
                          onKeyDown={(e) => { if (e.key === 'Enter') addComment(post.id); }}
                        />
                        <button
                          type="button"
                          className="btn-3d btn-mint"
                          style={{ minHeight: 36, width: 'auto', padding: '6px 12px', fontSize: 12 }}
                          onClick={() => addComment(post.id)}
                        >
                          등록
                        </button>
                      </div>
                    </div>
                  )}
                </article>
              );
            })
          )}
        </div>
      )}

      {/* Diver Profile Detail Bottom Sheet (MyRealTrip Companion Profile View) */}
      {activeDiver && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 85,
            background: 'rgba(13, 30, 38, 0.58)',
            display: 'flex',
            alignItems: 'flex-end',
            justifyContent: 'center',
            padding: 12,
          }}
          onClick={() => setActiveDiver(null)}
        >
          <div
            className="card"
            style={{ width: '100%', maxWidth: 410, maxHeight: '84dvh', overflowY: 'auto', marginBottom: 0, padding: 18 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <span className="pill">다이버 동행 프로필</span>
              <button type="button" className="chip" onClick={() => setActiveDiver(null)}>닫기</button>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 14 }}>
              <div
                style={{
                  width: 64,
                  height: 64,
                  borderRadius: 22,
                  background: activeDiver.avatarGradient,
                  color: '#fff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 26,
                  fontWeight: 900,
                }}
              >
                {activeDiver.name.slice(0, 1)}
              </div>
              <div>
                <div style={{ fontSize: 18, fontWeight: 900 }}>
                  {activeDiver.name}{' '}
                  <span style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--c-text-sub)' }}>{activeDiver.handle}</span>
                </div>
                <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--c-text-sub)', marginTop: 2 }}>
                  {activeDiver.ageGroup} · {activeDiver.genderLabel}
                </div>
                <div style={{ fontSize: 12.5, fontWeight: 900, color: '#0D9E88', marginTop: 3 }}>
                  {activeDiver.agency} {activeDiver.level} · 누적 {activeDiver.logCount}로그
                </div>
              </div>
            </div>

            <div
              style={{
                padding: '11px 13px',
                borderRadius: 14,
                background: '#EAFAF7',
                border: '1px solid #BCEBE2',
                marginBottom: 12,
              }}
            >
              <div style={{ fontSize: 11, fontWeight: 800, color: '#0D9E88' }}>희망 다이빙 여행지 &amp; 일정</div>
              <div style={{ fontSize: 15, fontWeight: 900, color: 'var(--c-text)', marginTop: 2 }}>
                {activeDiver.targetDestination}
              </div>
              <div style={{ fontSize: 12.5, fontWeight: 800, color: '#2B5C6B', marginTop: 2 }}>{activeDiver.dateRange}</div>
            </div>

            <div style={{ fontSize: 13, lineHeight: 1.6, color: '#2A4450', marginBottom: 12 }}>{activeDiver.bio}</div>

            <div style={{ marginBottom: 12 }}>
              <div style={{ fontSize: 11.5, fontWeight: 800, color: 'var(--c-text-sub)', marginBottom: 6 }}>다이빙 스타일</div>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {activeDiver.styleTags.map((st) => (
                  <span key={st} className="pill" style={{ background: '#F0F6F8', color: '#294856' }}>
                    #{st}
                  </span>
                ))}
              </div>
            </div>

            <div style={{ marginBottom: 14 }}>
              <div style={{ fontSize: 11.5, fontWeight: 800, color: 'var(--c-text-sub)', marginBottom: 6 }}>다녀온 바다</div>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {activeDiver.visitedPlaces.map((pl) => (
                  <span key={pl} className="pill" style={{ background: '#FFF8EB', color: '#9B6207' }}>
                    {pl}
                  </span>
                ))}
              </div>
            </div>

            <div
              style={{
                padding: '9px 11px',
                borderRadius: 12,
                background: 'var(--c-bg)',
                fontSize: 12,
                fontWeight: 700,
                color: '#3D5C68',
                marginBottom: 14,
              }}
            >
              최근 한마디: “{activeDiver.recentMood}”
            </div>

            <button
              type="button"
              className={`btn-3d ${activeDiver.matchedByMe ? 'btn-amber' : 'btn-mint'}`}
              onClick={() => toggleMatchDiver(activeDiver)}
            >
              {activeDiver.matchedByMe ? '동행 제안 완료 ✓ (취소하기)' : `${activeDiver.name}님께 동행 제안하기`}
            </button>
          </div>
        </div>
      )}

      {/* Compose Modal */}
      {showCompose && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 82,
            background: 'rgba(13, 30, 38, 0.56)',
            display: 'flex',
            alignItems: 'flex-end',
            justifyContent: 'center',
            padding: 12,
          }}
          onClick={() => setShowCompose(false)}
        >
          <div
            className="card"
            style={{ width: '100%', maxWidth: 410, maxHeight: '86dvh', overflowY: 'auto', marginBottom: 0, padding: 16 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="row" style={{ justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <div style={{ fontSize: 16, fontWeight: 900 }}>
                {formCategory === 'companion' ? '내 동행 프로필 등록' : '함께가요 글쓰기'}
              </div>
              <button type="button" className="chip" onClick={() => setShowCompose(false)}>닫기</button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6, marginBottom: 12 }}>
              {(['companion', 'lightning', 'board'] as TogetherCategory[]).map((c) => (
                <button
                  key={c}
                  type="button"
                  className={`chip ${formCategory === c ? 'active' : ''}`}
                  style={{ justifyContent: 'center' }}
                  onClick={() => setFormCategory(c)}
                >
                  {CAT_META[c].ko}
                </button>
              ))}
            </div>

            <div style={{ fontSize: 12, fontWeight: 800, color: 'var(--c-text-sub)', marginBottom: 6 }}>
              다이빙 종목 태그 (복수 선택)
            </div>
            <div style={{ display: 'flex', gap: 6, marginBottom: 12 }}>
              {(['scuba', 'freedive', 'technical'] as DiveMode[]).map((tag) => {
                const selected = formTags.includes(tag);
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => toggleFormTag(tag)}
                    style={{
                      flex: 1,
                      padding: '8px 6px',
                      borderRadius: 11,
                      fontSize: 12,
                      fontWeight: 800,
                      cursor: 'pointer',
                      fontFamily: 'inherit',
                      border: selected ? `2px solid ${TAG_META[tag].fg}` : '1.5px solid var(--c-border)',
                      background: selected ? TAG_META[tag].bg : '#fff',
                      color: selected ? TAG_META[tag].fg : 'var(--c-text-sub)',
                    }}
                  >
                    #{TAG_META[tag].ko}
                  </button>
                );
              })}
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
              {formCategory !== 'board' && (
                <button
                  type="button"
                  onClick={() => setRegionPickerMode('compose')}
                  style={{
                    minHeight: 44,
                    borderRadius: 12,
                    border: '1.5px solid #14C7AB',
                    background: '#EAFAF7',
                    padding: '0 12px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    cursor: 'pointer',
                    fontFamily: 'inherit',
                    fontWeight: 800,
                    fontSize: 13,
                    color: '#17323D',
                  }}
                >
                  <span>
                    {formRegionOpt ? `${formRegionOpt.countryKo} · ${formRegionOpt.nameKo}` : '다이빙 지역 고르기 (필수)'}
                  </span>
                  <span style={{ color: '#0D9E88' }}>선택 ▾</span>
                </button>
              )}

              {formCategory !== 'companion' && (
                <input
                  className="field-input"
                  placeholder={formCategory === 'lightning' ? '번개 제목 (예: 이번 토요일 K-26 오전 버디 구해요)' : '게시글 제목'}
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                />
              )}

              <input
                className="field-input"
                placeholder={
                  formCategory === 'companion'
                    ? '희망 일정 (예: 2027.02.10 ~ 02.15)'
                    : formCategory === 'lightning'
                      ? '모임 시간 (예: 이번 주 토 09:00 ~ 13:00)'
                      : '관련 지역/장비 (선택)'
                }
                value={formCategory === 'board' ? formLocationDetail : formDateRange}
                onChange={(e) =>
                  formCategory === 'board' ? setFormLocationDetail(e.target.value) : setFormDateRange(e.target.value)
                }
              />

              {formCategory === 'lightning' && (
                <div style={{ display: 'grid', gridTemplateColumns: '1.3fr 0.7fr', gap: 8 }}>
                  <input
                    className="field-input"
                    placeholder="세부 장소 (예: 알로나비치 / K-26)"
                    value={formLocationDetail}
                    onChange={(e) => setFormLocationDetail(e.target.value)}
                  />
                  <select className="field-input" value={formMaxMembers} onChange={(e) => setFormMaxMembers(Number(e.target.value))}>
                    {[2, 3, 4, 5, 6, 8].map((n) => (
                      <option key={n} value={n}>정원 {n}명</option>
                    ))}
                  </select>
                </div>
              )}

              {formCategory === 'companion' && (
                <input
                  className="field-input"
                  placeholder="다이빙 스타일 태그 (쉼표 구분, 예: 수중사진, 여유 펀다이빙)"
                  value={formStyleTags}
                  onChange={(e) => setFormStyleTags(e.target.value)}
                />
              )}

              <textarea
                className="field-input"
                rows={4}
                placeholder={
                  formCategory === 'companion'
                    ? '간단한 자기소개와 함께하고 싶은 다이빙 분위기를 적어주세요.'
                    : '모임 내용, 예상 비용, 준비물 등을 적어주세요.'
                }
                value={formBody}
                onChange={(e) => setFormBody(e.target.value)}
              />
              <button type="button" className="btn-3d btn-mint" onClick={handleSubmitCompose}>
                {formCategory === 'companion' ? '내 동행 프로필 등록하기' : '등록하기'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MyRealTrip-Style Destination Picker Modal */}
      <DestinationPickerModal
        open={regionPickerMode !== null}
        title={regionPickerMode === 'filter' ? '번개·동행 다이빙 지역 선택' : '모임 지역 고르기'}
        selectedId={regionPickerMode === 'filter' ? selectedRegion?.id : formRegionOpt?.id}
        allowAll={regionPickerMode === 'filter'}
        includeKoreaPools
        onSelect={(opt) => {
          if (regionPickerMode === 'filter') setSelectedRegion(opt);
          else setFormRegionOpt(opt);
        }}
        onClose={() => setRegionPickerMode(null)}
      />
    </div>
  );
}
