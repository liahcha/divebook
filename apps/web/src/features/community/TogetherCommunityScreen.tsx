import { useMemo, useState } from 'react';
import {
  SEED_TOGETHER_POSTS,
  type DevAccountProfile,
  type DiveMode,
  type TogetherCategory,
  type TogetherPost,
} from '@divebook/domain';
import { AppIcon } from '../../components/AppIcon';

interface Props {
  profile: DevAccountProfile;
  locale: string;
  onNotify: (msg: string) => void;
  onRewardXp?: (amount: number, reason: string) => void;
}

const STORAGE_KEY = 'divebook_together_posts_v1';

function loadPosts(): TogetherPost[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as TogetherPost[];
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // ignore storage errors
  }
  return SEED_TOGETHER_POSTS;
}

function savePosts(posts: TogetherPost[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(posts));
  } catch {
    // ignore
  }
}

const TAG_META: Record<DiveMode, { ko: string; en: string; bg: string; fg: string; border: string }> = {
  scuba: { ko: '스쿠버', en: 'Scuba', bg: '#EAFAF7', fg: '#0D9E88', border: '#9AE3D6' },
  freedive: { ko: '프리다이빙', en: 'Freediving', bg: '#F2ECFE', fg: '#6B3FD0', border: '#D2BDFB' },
  technical: { ko: '테크니컬', en: 'Technical', bg: '#FFF3DF', fg: '#B86E08', border: '#F5CE8B' },
};

const CAT_META: Record<TogetherCategory, { ko: string; en: string; descKo: string; icon: 'users' | 'bolt' | 'chat' }> = {
  companion: {
    ko: '동행 매칭',
    en: 'Companions',
    descKo: '투어 · 리브어보드 · 버디 매칭',
    icon: 'users',
  },
  lightning: {
    ko: '번개 모임',
    en: 'Meetups',
    descKo: '잠수풀 · 주말 보트 셰어',
    icon: 'bolt',
  },
  board: {
    ko: '게시판',
    en: 'Board',
    descKo: '포인트 후기 · 장비 · 팁',
    icon: 'chat',
  },
};

export function TogetherCommunityScreen({ profile, locale, onNotify, onRewardXp }: Props) {
  const isKo = locale === 'ko';
  const [posts, setPosts] = useState<TogetherPost[]>(() => loadPosts());
  const [category, setCategory] = useState<TogetherCategory>('companion');
  const [modeFilter, setModeFilter] = useState<'all' | DiveMode>('all');
  const [search, setSearch] = useState('');
  const [expandedComments, setExpandedComments] = useState<Record<string, boolean>>({});
  const [commentDrafts, setCommentDrafts] = useState<Record<string, string>>({});
  const [showCompose, setShowCompose] = useState(false);

  // Composer form state
  const [formCategory, setFormCategory] = useState<TogetherCategory>('companion');
  const [formTags, setFormTags] = useState<DiveMode[]>(['scuba']);
  const [formTitle, setFormTitle] = useState('');
  const [formLocation, setFormLocation] = useState('');
  const [formDateRange, setFormDateRange] = useState('');
  const [formMaxMembers, setFormMaxMembers] = useState(4);
  const [formLevelReq, setFormLevelReq] = useState('');
  const [formBody, setFormBody] = useState('');

  const updatePosts = (next: TogetherPost[]) => {
    setPosts(next);
    savePosts(next);
  };

  const filteredPosts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return posts.filter((p) => {
      if (p.category !== category) return false;
      if (modeFilter !== 'all' && !p.diveTags.includes(modeFilter)) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.body.toLowerCase().includes(q) ||
        p.location.toLowerCase().includes(q) ||
        p.authorName.toLowerCase().includes(q)
      );
    });
  }, [posts, category, modeFilter, search]);

  const counts = useMemo(
    () => ({
      companion: posts.filter((p) => p.category === 'companion').length,
      lightning: posts.filter((p) => p.category === 'lightning').length,
      board: posts.filter((p) => p.category === 'board').length,
    }),
    [posts],
  );

  const toggleJoin = (postId: string) => {
    const target = posts.find((p) => p.id === postId);
    if (!target) return;
    const joining = !target.joinedByMe;
    const max = target.maxMembers ?? 4;
    const curr = target.currentMembers ?? 1;
    if (joining && curr >= max) {
      onNotify(isKo ? '모집 정원이 마감되었어요.' : 'This group is already full.');
      return;
    }
    const next = posts.map((p) => {
      if (p.id !== postId) return p;
      return {
        ...p,
        joinedByMe: joining,
        currentMembers: joining ? Math.min(max, curr + 1) : Math.max(1, curr - 1),
      };
    });
    updatePosts(next);
    onNotify(
      joining
        ? isKo
          ? `'${target.location}' 참여 신청 완료! 작성자에게 알림이 전송됐어요.`
          : `Joined '${target.location}'!`
        : isKo
          ? '참여 신청을 취소했어요.'
          : 'Participation cancelled.',
    );
    if (joining && onRewardXp) onRewardXp(10, isKo ? '동행 · 번개 참여' : 'Joined meetup');
  };

  const toggleLike = (postId: string) => {
    const next = posts.map((p) =>
      p.id === postId
        ? { ...p, likedByMe: !p.likedByMe, likes: p.likedByMe ? Math.max(0, p.likes - 1) : p.likes + 1 }
        : p,
    );
    updatePosts(next);
  };

  const addComment = (postId: string) => {
    const text = (commentDrafts[postId] ?? '').trim();
    if (!text) return;
    const next = posts.map((p) =>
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
                createdAtLabel: isKo ? '방금 전' : 'Just now',
              },
            ],
          }
        : p,
    );
    updatePosts(next);
    setCommentDrafts((prev) => ({ ...prev, [postId]: '' }));
    setExpandedComments((prev) => ({ ...prev, [postId]: true }));
  };

  const toggleFormTag = (tag: DiveMode) => {
    setFormTags((prev) => {
      if (prev.includes(tag)) {
        return prev.length > 1 ? prev.filter((x) => x !== tag) : prev;
      }
      return [...prev, tag];
    });
  };

  const handleSubmitPost = () => {
    if (!formTitle.trim() || !formBody.trim()) {
      onNotify(isKo ? '제목과 내용을 입력해 주세요.' : 'Please enter a title and message.');
      return;
    }
    const newPost: TogetherPost = {
      id: `tg-${Date.now()}`,
      category: formCategory,
      diveTags: formTags,
      title: formTitle.trim(),
      body: formBody.trim(),
      location: formLocation.trim() || (isKo ? '장소 미정' : 'TBD'),
      dateRange: formCategory !== 'board' ? formDateRange.trim() || (isKo ? '일정 협의' : 'Flexible') : undefined,
      maxMembers: formCategory !== 'board' ? formMaxMembers : undefined,
      currentMembers: formCategory !== 'board' ? 1 : undefined,
      joinedByMe: formCategory !== 'board',
      levelRequirement: formLevelReq.trim() || undefined,
      authorName: profile.displayName,
      authorHandle: profile.handle,
      authorBadge: `${profile.agency} ${profile.level}`,
      createdAtLabel: isKo ? '방금 전' : 'Just now',
      likes: 0,
      comments: [],
    };
    updatePosts([newPost, ...posts]);
    setCategory(formCategory);
    setShowCompose(false);
    setFormTitle('');
    setFormLocation('');
    setFormDateRange('');
    setFormLevelReq('');
    setFormBody('');
    onNotify(isKo ? '새 글이 등록되었어요!' : 'Post published!');
    if (onRewardXp) onRewardXp(15, isKo ? '함께가요 커뮤니티 글 작성' : 'Community post');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      {/* Hero Banner */}
      <div
        className="card"
        style={{
          marginBottom: 0,
          background: 'linear-gradient(135deg, #103A4A 0%, #0D8C7D 65%, #14C7AB 100%)',
          color: '#fff',
          border: 'none',
          padding: '15px 16px',
        }}
      >
        <div className="row" style={{ alignItems: 'center', gap: 12 }}>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 18, fontWeight: 900, letterSpacing: '-0.3px' }}>
              {isKo ? '함께가요' : 'Dive Together'}
            </div>
            <div style={{ fontSize: 12, opacity: 0.9, marginTop: 3 }}>
              {isKo
                ? '스쿠버 · 프리다이빙 동행 매칭부터 잠수풀 번개, 바다 후기까지'
                : 'Find dive buddies, join pool meetups, and share ocean tips'}
            </div>
          </div>
          <button
            type="button"
            className="btn-3d btn-amber"
            style={{ minHeight: 40, width: 'auto', padding: '8px 13px', fontSize: 13 }}
            onClick={() => {
              setFormCategory(category);
              setShowCompose(true);
            }}
          >
            + {isKo ? '글쓰기' : 'Post'}
          </button>
        </div>

        {/* 3 MyRealTrip-inspired Community Sub-Tabs */}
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
                  padding: '9px 6px',
                  cursor: 'pointer',
                  fontFamily: 'inherit',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 3,
                  transition: 'all .15s',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 13, fontWeight: 900 }}>
                  <AppIcon name={meta.icon} size={15} color={active ? '#0D9E88' : '#fff'} />
                  <span>{isKo ? meta.ko : meta.en}</span>
                </div>
                <span style={{ fontSize: 10, fontWeight: 700, opacity: active ? 0.72 : 0.85 }}>
                  {counts[cat]}
                  {isKo ? '건' : ''}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Mode Filter Chips + Search */}
      <div className="card" style={{ marginBottom: 0, padding: '11px 12px' }}>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 9 }}>
          {(['all', 'scuba', 'freedive', 'technical'] as const).map((m) => {
            const active = modeFilter === m;
            const label =
              m === 'all'
                ? isKo
                  ? '전체 종목'
                  : 'All'
                : isKo
                  ? TAG_META[m].ko
                  : TAG_META[m].en;
            return (
              <button
                key={m}
                type="button"
                onClick={() => setModeFilter(m)}
                style={{
                  borderRadius: 99,
                  padding: '6px 12px',
                  fontSize: 12,
                  fontWeight: 800,
                  cursor: 'pointer',
                  fontFamily: 'inherit',
                  border: active
                    ? `1.5px solid ${m === 'all' ? 'var(--c-primary)' : TAG_META[m].fg}`
                    : '1.5px solid var(--c-border)',
                  background: active
                    ? m === 'all'
                      ? 'var(--c-primary-soft)'
                      : TAG_META[m].bg
                    : '#fff',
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
          style={{ padding: '9px 12px', fontSize: 13 }}
          placeholder={
            isKo
              ? `${CAT_META[category].ko} 검색 (예: 보홀, K-26, 제주, 버디…)`
              : `Search ${CAT_META[category].en.toLowerCase()}…`
          }
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* Post Feed */}
      {filteredPosts.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '26px 16px' }}>
          <div style={{ fontSize: 14, fontWeight: 800, color: 'var(--c-text)' }}>
            {isKo ? '조건에 맞는 글이 아직 없어요.' : 'No matching posts yet.'}
          </div>
          <div style={{ fontSize: 12, color: 'var(--c-text-sub)', marginTop: 4 }}>
            {isKo ? '첫 번째로 동행이나 모임을 열어보세요!' : 'Be the first to start a meetup!'}
          </div>
        </div>
      ) : (
        filteredPosts.map((post) => {
          const isOpenComments = Boolean(expandedComments[post.id]);
          const hasSlots = post.category !== 'board' && typeof post.maxMembers === 'number';
          const curr = post.currentMembers ?? 1;
          const max = post.maxMembers ?? 4;
          const isFull = curr >= max && !post.joinedByMe;
          return (
            <article key={post.id} className="card" style={{ marginBottom: 0, padding: '14px 15px' }}>
              {/* Top Tags Row */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6, flexWrap: 'wrap' }}>
                <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
                  {post.diveTags.map((tag) => (
                    <span
                      key={tag}
                      style={{
                        fontSize: 11,
                        fontWeight: 800,
                        padding: '3px 9px',
                        borderRadius: 99,
                        background: TAG_META[tag].bg,
                        color: TAG_META[tag].fg,
                        border: `1px solid ${TAG_META[tag].border}`,
                      }}
                    >
                      #{isKo ? TAG_META[tag].ko : TAG_META[tag].en}
                    </span>
                  ))}
                  {post.category === 'lightning' && (
                    <span
                      style={{
                        fontSize: 11,
                        fontWeight: 800,
                        padding: '3px 9px',
                        borderRadius: 99,
                        background: '#FFF3DF',
                        color: '#C2621F',
                        border: '1px solid #F5CE8B',
                      }}
                    >
                      {isKo ? '번개' : 'Lightning'}
                    </span>
                  )}
                </div>
                <span style={{ fontSize: 11, color: 'var(--c-text-sub)', fontWeight: 700 }}>{post.createdAtLabel}</span>
              </div>

              {/* Title & Body */}
              <h3 style={{ margin: '9px 0 6px', fontSize: 15, fontWeight: 900, lineHeight: 1.38, color: 'var(--c-text)' }}>
                {post.title}
              </h3>
              <p style={{ margin: 0, fontSize: 13, lineHeight: 1.55, color: '#314D58', whiteSpace: 'pre-line' }}>
                {post.body}
              </p>

              {/* Meta Box (Location / Date / Level) */}
              <div
                style={{
                  marginTop: 10,
                  padding: '9px 11px',
                  borderRadius: 12,
                  background: 'var(--c-bg)',
                  border: '1px solid var(--c-border)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 4,
                  fontSize: 12,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 800, color: 'var(--c-text)' }}>
                  <AppIcon name="pin" size={14} color="#0D9E88" />
                  <span>{post.location}</span>
                  {post.dateRange && (
                    <span style={{ marginLeft: 'auto', color: 'var(--c-primary-deep)', fontSize: 11.5 }}>{post.dateRange}</span>
                  )}
                </div>
                {post.levelRequirement && (
                  <div style={{ fontSize: 11.5, color: 'var(--c-text-sub)', fontWeight: 700 }}>
                    {isKo ? '권장 조건:' : 'Level:'} {post.levelRequirement}
                  </div>
                )}
              </div>

              {/* Join Bar for Companion & Lightning */}
              {hasSlots && (
                <div
                  style={{
                    marginTop: 10,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 10,
                  }}
                >
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11.5, fontWeight: 800, marginBottom: 4 }}>
                      <span style={{ color: isFull ? 'var(--c-danger)' : 'var(--c-primary-deep)' }}>
                        {isFull
                          ? isKo
                            ? '모집 마감'
                            : 'Full'
                          : isKo
                            ? `${curr} / ${max}명 참여중`
                            : `${curr}/${max} joined`}
                      </span>
                      <span style={{ color: 'var(--c-text-sub)' }}>
                        {Math.max(0, max - curr)}
                        {isKo ? '자리 남음' : ' left'}
                      </span>
                    </div>
                    <div style={{ height: 7, borderRadius: 99, background: '#E6F0F4', overflow: 'hidden' }}>
                      <div
                        style={{
                          width: `${Math.min(100, Math.round((curr / max) * 100))}%`,
                          height: '100%',
                          borderRadius: 99,
                          background: post.joinedByMe
                            ? '#14C7AB'
                            : isFull
                              ? '#E05A63'
                              : 'linear-gradient(90deg, #14C7AB, #FFB02E)',
                          transition: 'width .2s',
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
                    {post.joinedByMe
                      ? isKo
                        ? '참여중 ✓'
                        : 'Joined ✓'
                      : isFull
                        ? isKo
                          ? '마감'
                          : 'Full'
                        : isKo
                          ? '함께하기'
                          : 'Join'}
                  </button>
                </div>
              )}

              {/* Footer: Author + Like + Comments */}
              <div
                style={{
                  marginTop: 11,
                  paddingTop: 10,
                  borderTop: '1px solid var(--c-border)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 8,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, minWidth: 0 }}>
                  <div
                    style={{
                      width: 26,
                      height: 26,
                      borderRadius: '50%',
                      background: 'var(--c-primary-soft)',
                      color: 'var(--c-primary-deep)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: 11,
                      fontWeight: 900,
                      flexShrink: 0,
                    }}
                  >
                    {post.authorName.slice(0, 1)}
                  </div>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: 12, fontWeight: 800, color: 'var(--c-text)' }}>
                      {post.authorName}{' '}
                      {post.authorBadge && (
                        <span style={{ fontSize: 10.5, fontWeight: 700, color: 'var(--c-text-sub)' }}>· {post.authorBadge}</span>
                      )}
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <button
                    type="button"
                    onClick={() => toggleLike(post.id)}
                    style={{
                      border: '1px solid var(--c-border)',
                      background: post.likedByMe ? '#FFF0F2' : '#fff',
                      color: post.likedByMe ? '#E05A63' : 'var(--c-text-sub)',
                      borderRadius: 99,
                      padding: '5px 10px',
                      fontSize: 11.5,
                      fontWeight: 800,
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 4,
                      cursor: 'pointer',
                      fontFamily: 'inherit',
                    }}
                  >
                    <AppIcon name={post.likedByMe ? 'heartFilled' : 'heart'} size={13} color={post.likedByMe ? '#E05A63' : '#6F8B98'} />
                    {post.likes}
                  </button>
                  <button
                    type="button"
                    onClick={() => setExpandedComments((prev) => ({ ...prev, [post.id]: !prev[post.id] }))}
                    style={{
                      border: '1px solid var(--c-border)',
                      background: isOpenComments ? 'var(--c-primary-soft)' : '#fff',
                      color: isOpenComments ? 'var(--c-primary-deep)' : 'var(--c-text-sub)',
                      borderRadius: 99,
                      padding: '5px 10px',
                      fontSize: 11.5,
                      fontWeight: 800,
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 4,
                      cursor: 'pointer',
                      fontFamily: 'inherit',
                    }}
                  >
                    <AppIcon name="chat" size={13} color={isOpenComments ? '#0D9E88' : '#6F8B98'} />
                    {post.comments.length}
                  </button>
                </div>
              </div>

              {/* Inline Comments Drawer */}
              {isOpenComments && (
                <div style={{ marginTop: 10, paddingTop: 10, borderTop: '1px dashed var(--c-border)', display: 'flex', flexDirection: 'column', gap: 7 }}>
                  {post.comments.length === 0 ? (
                    <div style={{ fontSize: 12, color: 'var(--c-text-sub)' }}>
                      {isKo ? '첫 댓글로 인사해 보세요!' : 'Say hello with the first comment!'}
                    </div>
                  ) : (
                    post.comments.map((cm) => (
                      <div
                        key={cm.id}
                        style={{
                          padding: '7px 10px',
                          borderRadius: 10,
                          background: 'var(--c-bg)',
                          fontSize: 12,
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 2 }}>
                          <b style={{ color: 'var(--c-text)' }}>{cm.authorName}</b>
                          <span style={{ fontSize: 10.5, color: 'var(--c-text-sub)' }}>{cm.createdAtLabel}</span>
                        </div>
                        <div style={{ color: '#314D58', lineHeight: 1.45 }}>{cm.text}</div>
                      </div>
                    ))
                  )}
                  <div style={{ display: 'flex', gap: 6, marginTop: 2 }}>
                    <input
                      className="field-input"
                      style={{ flex: 1, padding: '8px 10px', fontSize: 12.5 }}
                      placeholder={isKo ? '댓글 남기기…' : 'Write a comment…'}
                      value={commentDrafts[post.id] ?? ''}
                      onChange={(e) => setCommentDrafts((prev) => ({ ...prev, [post.id]: e.target.value }))}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') addComment(post.id);
                      }}
                    />
                    <button
                      type="button"
                      className="btn-3d btn-mint"
                      style={{ minHeight: 36, width: 'auto', padding: '6px 12px', fontSize: 12 }}
                      onClick={() => addComment(post.id)}
                    >
                      {isKo ? '등록' : 'Send'}
                    </button>
                  </div>
                </div>
              )}
            </article>
          );
        })
      )}

      {/* Compose Modal */}
      {showCompose && (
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
          onClick={() => setShowCompose(false)}
        >
          <div
            className="card"
            style={{
              width: '100%',
              maxWidth: 410,
              maxHeight: '86dvh',
              overflowY: 'auto',
              marginBottom: 0,
              padding: '16px',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="row" style={{ justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <div style={{ fontSize: 16, fontWeight: 900 }}>{isKo ? '함께가요 글쓰기' : 'New Post'}</div>
              <button
                type="button"
                className="chip"
                onClick={() => setShowCompose(false)}
              >
                {isKo ? '닫기' : 'Close'}
              </button>
            </div>

            {/* Category */}
            <div style={{ fontSize: 12, fontWeight: 800, color: 'var(--c-text-sub)', marginBottom: 6 }}>
              {isKo ? '카테고리' : 'Category'}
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
                  {isKo ? CAT_META[c].ko : CAT_META[c].en}
                </button>
              ))}
            </div>

            {/* Diving Type Tags (multi-select) */}
            <div style={{ fontSize: 12, fontWeight: 800, color: 'var(--c-text-sub)', marginBottom: 6 }}>
              {isKo ? '다이빙 종목 태그 (복수 선택 가능)' : 'Diving Tags (multi-select)'}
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
                      fontSize: 12.5,
                      fontWeight: 800,
                      cursor: 'pointer',
                      fontFamily: 'inherit',
                      border: selected ? `2px solid ${TAG_META[tag].fg}` : '1.5px solid var(--c-border)',
                      background: selected ? TAG_META[tag].bg : '#fff',
                      color: selected ? TAG_META[tag].fg : 'var(--c-text-sub)',
                    }}
                  >
                    #{isKo ? TAG_META[tag].ko : TAG_META[tag].en}
                  </button>
                );
              })}
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
              <input
                className="field-input"
                placeholder={isKo ? '제목 (예: 2월 세부 모알보알 3박 4일 동행 구해요)' : 'Title'}
                value={formTitle}
                onChange={(e) => setFormTitle(e.target.value)}
              />
              <input
                className="field-input"
                placeholder={isKo ? '지역 / 포인트 / 잠수풀 (예: 가평 K-26, 필리핀 보홀)' : 'Location / Dive site'}
                value={formLocation}
                onChange={(e) => setFormLocation(e.target.value)}
              />
              {formCategory !== 'board' && (
                <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 0.8fr', gap: 8 }}>
                  <input
                    className="field-input"
                    placeholder={isKo ? '일정 (예: 1/18~1/22)' : 'Dates'}
                    value={formDateRange}
                    onChange={(e) => setFormDateRange(e.target.value)}
                  />
                  <select
                    className="field-input"
                    value={formMaxMembers}
                    onChange={(e) => setFormMaxMembers(Number(e.target.value))}
                  >
                    {[2, 3, 4, 5, 6, 8, 10].map((n) => (
                      <option key={n} value={n}>
                        {isKo ? `정원 ${n}명` : `Max ${n}`}
                      </option>
                    ))}
                  </select>
                </div>
              )}
              <input
                className="field-input"
                placeholder={isKo ? '권장 자격/조건 (선택, 예: AOW 이상 / AIDA 2+)' : 'Recommended level (optional)'}
                value={formLevelReq}
                onChange={(e) => setFormLevelReq(e.target.value)}
              />
              <textarea
                className="field-input"
                rows={4}
                placeholder={isKo ? '일정, 예산, 희망 스타일 등을 자유롭게 적어주세요.' : 'Write details…'}
                value={formBody}
                onChange={(e) => setFormBody(e.target.value)}
              />
              <button type="button" className="btn-3d btn-mint" onClick={handleSubmitPost}>
                {isKo ? '등록하기' : 'Publish Post'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
