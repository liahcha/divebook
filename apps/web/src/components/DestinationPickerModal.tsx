import { useMemo, useState } from 'react';
import { WORLD_DIVE_REGIONS, type WorldDiveRegion } from '@divebook/domain';
import { AppIcon } from './AppIcon';

export interface DestinationOption {
  id: string;
  nameKo: string;
  nameEn: string;
  countryKo: string;
  countryCode: string;
  groupKey: string;
  subLabel?: string;
  region?: WorldDiveRegion;
}

interface DestinationPickerModalProps {
  open: boolean;
  title?: string;
  selectedId?: string | null;
  allowAll?: boolean;
  includeKoreaPools?: boolean;
  visitedRegionIds?: Set<string>;
  onSelect: (opt: DestinationOption | null) => void;
  onClose: () => void;
}

const GROUPS = [
  { key: 'popular', label: '인기 여행지' },
  { key: 'korea', label: '대한민국' },
  { key: 'east_asia', label: '일본·대만' },
  { key: 'sea', label: '동남아시아' },
  { key: 'oceania', label: '태평양·호주' },
  { key: 'redsea_io', label: '홍해·인도양' },
  { key: 'americas', label: '아메리카' },
  { key: 'eu_af', label: '유럽·아프리카' },
] as const;

const POPULAR_IDS = [
  'jeju',
  'bohol-panglao',
  'nusa-penida',
  'taiwan-xiaoliuqiu',
  'moalboal',
  'okinawa-kerama',
  'palau',
  'egypt-dahab',
];

function mapRegionToGroup(r: WorldDiveRegion): string {
  if (r.countryCode === 'KR') return 'korea';
  if (['JP', 'TW', 'CN', 'HK'].includes(r.countryCode)) return 'east_asia';
  if (['PH', 'ID', 'MY', 'TH', 'VN', 'MM', 'KH', 'SG', 'TL'].includes(r.countryCode)) return 'sea';
  if (['PW', 'MP', 'GU', 'FM', 'AU', 'NZ', 'FJ', 'PF', 'PG', 'TO', 'SB', 'VU', 'NC'].includes(r.countryCode) || r.continent === 'Oceania') {
    return 'oceania';
  }
  if (['EG', 'MV', 'OM', 'JO', 'SA', 'LK', 'SC', 'MU'].includes(r.countryCode) || r.continent === 'MiddleEast') {
    return 'redsea_io';
  }
  if (r.continent === 'Americas') return 'americas';
  if (r.continent === 'Asia') return 'sea';
  return 'eu_af';
}

export function DestinationPickerModal({
  open,
  title = '다이빙 지역 선택',
  selectedId,
  allowAll = false,
  includeKoreaPools = false,
  visitedRegionIds,
  onSelect,
  onClose,
}: DestinationPickerModalProps) {
  const [activeGroup, setActiveGroup] = useState<string>('popular');
  const [query, setQuery] = useState('');

  const allOptions = useMemo<DestinationOption[]>(() => {
    const base: DestinationOption[] = WORLD_DIVE_REGIONS.map((r) => ({
      id: r.id,
      nameKo: r.nameKo,
      nameEn: r.nameEn,
      countryKo: r.countryKo,
      countryCode: r.countryCode,
      groupKey: mapRegionToGroup(r),
      subLabel: `${r.sites.length}개 포인트`,
      region: r,
    }));
    if (includeKoreaPools) {
      base.unshift({
        id: 'korea-pool',
        nameKo: '수도권 잠수풀 (K-26·딥스테이션)',
        nameEn: 'Korea Dive Pools',
        countryKo: '대한민국',
        countryCode: 'KR',
        groupKey: 'korea',
        subLabel: '가평 · 용인 · 서울',
      });
    }
    return base;
  }, [includeKoreaPools]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (q) {
      return allOptions.filter(
        (o) =>
          o.nameKo.toLowerCase().includes(q) ||
          o.nameEn.toLowerCase().includes(q) ||
          o.countryKo.toLowerCase().includes(q) ||
          (o.region?.sites.some((s) => s.name.toLowerCase().includes(q)) ?? false),
      );
    }
    if (activeGroup === 'popular') {
      const ids = includeKoreaPools ? ['korea-pool', ...POPULAR_IDS] : POPULAR_IDS;
      return ids
        .map((id) => allOptions.find((o) => o.id === id))
        .filter((x): x is DestinationOption => Boolean(x));
    }
    return allOptions.filter((o) => o.groupKey === activeGroup);
  }, [allOptions, activeGroup, query, includeKoreaPools]);

  if (!open) return null;

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 90,
        background: 'rgba(13, 30, 38, 0.58)',
        display: 'flex',
        alignItems: 'flex-end',
        justifyContent: 'center',
      }}
      onClick={onClose}
    >
      <div
        style={{
          width: '100%',
          maxWidth: 430,
          height: '82dvh',
          background: '#FFFFFF',
          borderRadius: '24px 24px 0 0',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          boxShadow: '0 -10px 30px rgba(0,0,0,0.18)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div
          style={{
            padding: '14px 16px 10px',
            borderBottom: '1px solid var(--c-border)',
            background: '#FFFFFF',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <AppIcon name="pin" size={18} color="#0D9E88" />
              <strong style={{ fontSize: 16, color: 'var(--c-text)' }}>{title}</strong>
            </div>
            <button
              type="button"
              onClick={onClose}
              style={{
                border: 'none',
                background: '#F0F6F8',
                borderRadius: 99,
                padding: '6px 12px',
                fontSize: 12,
                fontWeight: 800,
                color: 'var(--c-text)',
                cursor: 'pointer',
              }}
            >
              닫기
            </button>
          </div>

          <div style={{ position: 'relative' }}>
            <input
              className="field-input"
              style={{ paddingLeft: 12, paddingRight: 34, minHeight: 40, fontSize: 13 }}
              placeholder="어느 바다로 떠나시나요? (예: 제주, 보홀, 발리, K-26)"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                style={{
                  position: 'absolute',
                  right: 8,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  border: 'none',
                  background: '#E3EEF2',
                  width: 22,
                  height: 22,
                  borderRadius: '50%',
                  fontWeight: 900,
                  cursor: 'pointer',
                }}
              >
                ×
              </button>
            )}
          </div>

          {allowAll && (
            <button
              type="button"
              onClick={() => {
                onSelect(null);
                onClose();
              }}
              style={{
                marginTop: 8,
                width: '100%',
                minHeight: 38,
                borderRadius: 11,
                border: !selectedId ? '2px solid #14C7AB' : '1px solid var(--c-border)',
                background: !selectedId ? '#EAFAF7' : '#F8FBFC',
                color: !selectedId ? '#0D9E88' : 'var(--c-text)',
                fontSize: 12.5,
                fontWeight: 800,
                cursor: 'pointer',
                fontFamily: 'inherit',
              }}
            >
              전체 지역 보기
            </button>
          )}
        </div>

        {/* MyRealTrip-style Split 2-Column Picker (Zero horizontal scroll!) */}
        <div style={{ flex: 1, display: 'flex', minHeight: 0, overflow: 'hidden' }}>
          {/* Left Vertical Category Rail */}
          {!query.trim() && (
            <div
              style={{
                width: 108,
                background: '#F4F8FA',
                borderRight: '1px solid var(--c-border)',
                overflowY: 'auto',
                flexShrink: 0,
              }}
            >
              {GROUPS.map((g) => {
                const active = activeGroup === g.key;
                return (
                  <button
                    key={g.key}
                    type="button"
                    onClick={() => setActiveGroup(g.key)}
                    style={{
                      width: '100%',
                      minHeight: 48,
                      padding: '10px 10px',
                      border: 'none',
                      borderLeft: active ? '3.5px solid #14C7AB' : '3.5px solid transparent',
                      background: active ? '#FFFFFF' : 'transparent',
                      color: active ? '#0D9E88' : '#536E7A',
                      fontSize: 12.5,
                      fontWeight: active ? 900 : 700,
                      textAlign: 'left',
                      cursor: 'pointer',
                      fontFamily: 'inherit',
                    }}
                  >
                    {g.label}
                  </button>
                );
              })}
            </div>
          )}

          {/* Right 2-Column Clean Destination Grid */}
          <div style={{ flex: 1, overflowY: 'auto', padding: 12, background: '#FFFFFF' }}>
            {filtered.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '32px 12px', fontSize: 13, color: 'var(--c-text-sub)', fontWeight: 700 }}>
                검색 결과가 없어요. 다른 지역명으로 찾아보세요.
              </div>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                {filtered.map((opt) => {
                  const selected = selectedId === opt.id;
                  const visited = visitedRegionIds?.has(opt.id);
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        onSelect(opt);
                        onClose();
                      }}
                      style={{
                        borderRadius: 14,
                        padding: '11px 10px',
                        textAlign: 'left',
                        cursor: 'pointer',
                        fontFamily: 'inherit',
                        border: selected
                          ? '2px solid #14C7AB'
                          : visited
                            ? '1.5px solid #AEE9DF'
                            : '1.5px solid var(--c-border)',
                        background: selected ? '#EAFAF7' : '#FFFFFF',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 3,
                        minHeight: 68,
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 4 }}>
                        <span style={{ fontSize: 10.5, fontWeight: 800, color: visited ? '#0D9E88' : 'var(--c-text-sub)' }}>
                          {opt.countryKo}
                        </span>
                        {visited && (
                          <span
                            style={{
                              fontSize: 9.5,
                              fontWeight: 900,
                              background: '#14C7AB',
                              color: '#fff',
                              borderRadius: 99,
                              padding: '1px 6px',
                            }}
                          >
                            완료
                          </span>
                        )}
                      </div>
                      <div style={{ fontSize: 13, fontWeight: 900, color: 'var(--c-text)', lineHeight: 1.25 }}>
                        {opt.nameKo}
                      </div>
                      {opt.subLabel && (
                        <div style={{ fontSize: 10.5, fontWeight: 700, color: 'var(--c-text-sub)' }}>{opt.subLabel}</div>
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
