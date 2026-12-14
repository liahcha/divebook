import { useMemo, useState } from 'react';
import { getAllUniqueSpecies, WORLD_DIVE_REGIONS, type DiveRecord, type Locale } from '@divebook/domain';
import { AppIcon } from '../../components/AppIcon';
import { FriendSvg } from '../../components/BubuSvg';
import { SpeciesIcon } from '../../components/SpeciesIcon';

interface MarineLifeGuideScreenProps {
  locale: Locale;
  dives: DiveRecord[];
  onJumpToRegion: (regionId: string) => void;
}

const BIG_FIVE = [
  { key: 'manta', label: '만타가오리', match: ['manta', '만타'] },
  { key: 'whale_shark', label: '고래상어', match: ['whale shark', '고래상어'] },
  { key: 'mola', label: '몰라몰라', match: ['sunfish', 'mola', '몰라'] },
  { key: 'turtle', label: '바다거북', match: ['turtle', '거북'] },
  { key: 'hammerhead', label: '해머헤드', match: ['hammerhead', '귀상어', '해머헤드'] },
] as const;

export function MarineLifeGuideScreen({ locale, dives, onJumpToRegion }: MarineLifeGuideScreenProps) {
  const [filter, setFilter] = useState<'all' | 'seen'>('all');
  const [cat, setCat] = useState<string>('all');

  const allSpecies = useMemo(() => getAllUniqueSpecies(), []);

  const seenRaw = useMemo(() => {
    const arr: string[] = [];
    for (const d of dives) {
      for (const s of d.species) arr.push(s.toLowerCase());
    }
    return arr;
  }, [dives]);

  const isSpeciesSeen = (commonEn: string, commonKo: string) => {
    const en = commonEn.toLowerCase();
    const ko = commonKo.toLowerCase();
    return seenRaw.some((s) => s.includes(en) || en.includes(s) || s.includes(ko));
  };

  const seenCount = useMemo(
    () => allSpecies.filter((sp) => isSpeciesSeen(sp.commonEn, sp.commonKo)).length,
    [allSpecies, seenRaw],
  );

  const visible = useMemo(() => {
    return allSpecies.filter((sp) => {
      if (filter === 'seen' && !isSpeciesSeen(sp.commonEn, sp.commonKo)) return false;
      if (cat !== 'all' && sp.category !== cat) return false;
      return true;
    });
  }, [allSpecies, filter, cat, seenRaw]);

  return (
    <div>
      {/* Mochi Header */}
      <div className="card card-mint" style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <FriendSvg name="mochi" size={62} />
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 800, fontSize: 16 }}>Mochi 해양생물 도감</div>
          <div style={{ fontSize: 12, color: 'var(--c-text-sub)', fontWeight: 700, marginTop: 2 }}>
            내가 만난 종 {seenCount} / 전세계 도감 {allSpecies.length}종
          </div>
          <div style={{ height: 7, background: 'rgba(255,255,255,.85)', borderRadius: 99, overflow: 'hidden', marginTop: 6 }}>
            <div style={{ height: '100%', width: `${Math.round((seenCount / Math.max(1, allSpecies.length)) * 100)}%`, background: '#14C7AB' }} />
          </div>
        </div>
      </div>

      {/* Ocean Big 5 Tracker */}
      <div className="card">
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 800, fontSize: 14, marginBottom: 10 }}>
          <AppIcon name="sparkle" size={16} color="#D98E1B" />
          <span>다이버 버킷리스트 Big 5</span>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 6 }}>
          {BIG_FIVE.map((b) => {
            const hit = seenRaw.some((s) => b.match.some((m) => s.includes(m)));
            return (
              <div
                key={b.key}
                style={{
                  borderRadius: 12,
                  padding: '8px 4px',
                  textAlign: 'center',
                  border: '1.5px solid',
                  borderColor: hit ? 'var(--c-primary)' : 'var(--c-border)',
                  background: hit ? 'var(--c-primary-soft)' : '#F8FBFC',
                  opacity: hit ? 1 : 0.48,
                }}
              >
                <SpeciesIcon iconKey={b.key} size={36} />
                <div style={{ fontSize: 10, fontWeight: 800, marginTop: 4 }}>{b.label}</div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Seen / All + Category Filter */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, marginBottom: 8 }}>
        <button
          type="button"
          className="pill"
          onClick={() => setFilter('all')}
          style={{
            justifyContent: 'center',
            minHeight: 40,
            cursor: 'pointer',
            border: '1.5px solid',
            borderColor: filter === 'all' ? 'var(--c-primary)' : 'var(--c-border)',
            background: filter === 'all' ? 'var(--c-primary-soft)' : 'var(--c-surface)',
            color: 'var(--c-text)',
          }}
        >
          전체 도감 ({allSpecies.length})
        </button>
        <button
          type="button"
          className="pill"
          onClick={() => setFilter('seen')}
          style={{
            justifyContent: 'center',
            minHeight: 40,
            cursor: 'pointer',
            border: '1.5px solid',
            borderColor: filter === 'seen' ? 'var(--c-primary)' : 'var(--c-border)',
            background: filter === 'seen' ? 'var(--c-primary-soft)' : 'var(--c-surface)',
            color: 'var(--c-text)',
          }}
        >
          내가 만난 종 ({seenCount})
        </button>
      </div>

      <div style={{ display: 'flex', gap: 6, overflowX: 'auto', paddingBottom: 8, marginBottom: 6 }}>
        {([
          ['all', '전체'],
          ['ray', '가오리'],
          ['shark', '상어'],
          ['turtle', '거북'],
          ['fish', '어류'],
          ['cephalopod', '문어·두족류'],
          ['macro', '매크로'],
          ['mammal', '포유류'],
        ] as const).map(([k, label]) => (
          <button
            key={k}
            type="button"
            className="pill"
            onClick={() => setCat(k)}
            style={{
              minHeight: 34,
              cursor: 'pointer',
              border: '1.5px solid',
              borderColor: cat === k ? 'var(--c-primary)' : 'var(--c-border)',
              background: cat === k ? 'var(--c-primary-soft)' : 'var(--c-surface)',
              color: 'var(--c-text)',
            }}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Species Cards with Custom Vector Icons + Clickable Region Jump */}
      {visible.map((sp) => {
        const seen = isSpeciesSeen(sp.commonEn, sp.commonKo);
        return (
          <div key={sp.scientificName} className="card" style={{ display: 'flex', alignItems: 'center', gap: 12, opacity: seen || filter === 'all' ? 1 : 0.6 }}>
            <SpeciesIcon iconKey={sp.iconKey} size={48} />
            <div style={{ flex: 1 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                <strong style={{ fontSize: 15 }}>{locale === 'ko' ? sp.commonKo : sp.commonEn}</strong>
                {seen && <span className="pill" style={{ padding: '2px 7px', fontSize: 10 }}>목격 ✓</span>}
                {sp.isProtected && <span className="pill" style={{ padding: '2px 7px', fontSize: 10, background: '#EAFAF7', color: '#0D9E88' }}>보호종</span>}
                {sp.isHazardous && <span className="pill" style={{ padding: '2px 7px', fontSize: 10, background: '#FDEEEF', color: '#842029' }}>주의종</span>}
              </div>
              <div style={{ fontSize: 11, color: 'var(--c-text-sub)', fontStyle: 'italic' }}>{sp.scientificName}</div>
              <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', marginTop: 6 }}>
                {sp.regions.slice(0, 3).map((rName) => {
                  const target = WORLD_DIVE_REGIONS.find((r) => r.nameKo === rName);
                  return (
                    <button
                      key={rName}
                      type="button"
                      onClick={() => target && onJumpToRegion(target.id)}
                      style={{ border: '1px solid var(--c-border)', background: '#F8FBFC', borderRadius: 8, padding: '2px 7px', fontSize: 10, fontWeight: 700, cursor: 'pointer', color: 'var(--c-text)' }}
                    >
                      {rName} ▸
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
