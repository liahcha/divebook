import { useMemo } from 'react';
import type { DiveRecord } from '@divebook/domain';
import { AppIcon } from '../../components/AppIcon';

interface TourGroup {
  tourId: string;
  tourName: string;
  region: string;
  country: string;
  dives: DiveRecord[];
  startDate: string;
  endDate: string;
  scubaCount: number;
  freediveCount: number;
  avgTemp: number;
  avgVis: number;
  sites: string[];
}

interface TourViewsProps {
  dives: DiveRecord[];
  selectedTourId: string | null;
  onSelectTour: (tourId: string | null) => void;
  onSelectDive: (diveId: string) => void;
  onAddLogInTour: (tourId: string, tourName: string, prevDive?: DiveRecord) => void;
  onBackToFeed: () => void;
}

export function TourViews({
  dives,
  selectedTourId,
  onSelectTour,
  onSelectDive,
  onAddLogInTour,
  onBackToFeed,
}: TourViewsProps) {
  const tours = useMemo<TourGroup[]>(() => {
    const map = new Map<string, DiveRecord[]>();
    for (const d of dives) {
      const key = d.tourId || `tour-${d.region}`;
      const list = map.get(key) ?? [];
      list.push(d);
      map.set(key, list);
    }

    return Array.from(map.entries()).map(([tourId, list]) => {
      const sorted = [...list].sort((a, b) => b.timestampMs - a.timestampMs);
      const dates = sorted.map((x) => x.date).sort();
      const sites = Array.from(new Set(sorted.map((x) => x.site)));
      const avgTemp = Number((sorted.reduce((acc, x) => acc + x.tempC, 0) / sorted.length).toFixed(1));
      const avgVis = Math.round(sorted.reduce((acc, x) => acc + x.visM, 0) / sorted.length);
      return {
        tourId,
        tourName: sorted[0].tourName || `${sorted[0].region} 투어`,
        region: sorted[0].region,
        country: sorted[0].country,
        dives: sorted,
        startDate: dates[0],
        endDate: dates[dates.length - 1],
        scubaCount: sorted.filter((x) => x.mode === 'scuba').length,
        freediveCount: sorted.filter((x) => x.mode === 'freedive').length,
        avgTemp,
        avgVis,
        sites,
      };
    });
  }, [dives]);

  const activeTour = selectedTourId ? tours.find((t) => t.tourId === selectedTourId) ?? null : null;

  if (activeTour) {
    const latestInTour = activeTour.dives[0];
    return (
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <button type="button" className="pill" style={{ border: 'none', cursor: 'pointer', minHeight: 40 }} onClick={() => onSelectTour(null)}>
            <AppIcon name="back" size={15} /> 투어 목록
          </button>
          <span className="pill">{activeTour.country} · {activeTour.dives.length} Dives</span>
        </div>

        <div className="card card-mint">
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
            <AppIcon name="trips" size={18} color="#0D9E88" />
            <h2 style={{ margin: 0, fontSize: 18 }}>{activeTour.tourName}</h2>
          </div>
          <div style={{ fontSize: 12, color: 'var(--c-text-sub)', marginBottom: 8 }}>
            {activeTour.startDate} ~ {activeTour.endDate} · 평균 수온 {activeTour.avgTemp}°C · 평균 시야 {activeTour.avgVis}m
          </div>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 12 }}>
            {activeTour.sites.slice(0, 5).map((s) => (
              <span key={s} className="pill" style={{ background: '#fff' }}>
                <AppIcon name="pin" size={12} /> {s}
              </span>
            ))}
          </div>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => onAddLogInTour(activeTour.tourId, activeTour.tourName, latestInTour)}
          >
            <AppIcon name="plus" size={18} color="#fff" />
            <span>이 투어에 다음 로그 추가 (이전 세팅 자동 적용)</span>
          </button>
        </div>

        {activeTour.dives.map((d) => (
          <div
            key={d.id}
            className="card"
            style={{ cursor: 'pointer', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}
            onClick={() => onSelectDive(d.id)}
          >
            <div>
              <div style={{ fontSize: 11, color: 'var(--c-text-sub)', fontWeight: 700 }}>
                #{d.num} · {d.date} {d.entryTime ?? ''} · {d.mode === 'freedive' ? (d.freediveDiscipline ?? 'CWT') : (d.gasMix ?? 'EAN32')}
              </div>
              <strong style={{ fontSize: 15 }}>{d.site}</strong>
              <div style={{ fontSize: 12, color: 'var(--c-text-sub)' }}>
                {d.suit ?? '3mm'} · {d.weightKg ?? 4}kg · {d.story[0]}
              </div>
            </div>
            <div style={{ textAlign: 'right', fontWeight: 800, color: 'var(--c-primary-deep)' }}>
              {d.depthM}m
              <div style={{ fontSize: 11, color: 'var(--c-text-sub)' }}>{d.durationMin}분</div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <AppIcon name="trips" size={19} color="#0D9E88" />
          <h2 style={{ margin: 0, fontSize: 18 }}>투어별 로그 ({tours.length})</h2>
        </div>
        <button type="button" className="pill" style={{ border: 'none', cursor: 'pointer', minHeight: 38 }} onClick={onBackToFeed}>
          <AppIcon name="feed" size={14} /> 피드로
        </button>
      </div>

      {tours.map((tour) => (
        <div
          key={tour.tourId}
          className="card"
          style={{ cursor: 'pointer', padding: 0, overflow: 'hidden' }}
          onClick={() => onSelectTour(tour.tourId)}
        >
          <div style={{ padding: '14px 16px', background: 'linear-gradient(135deg, #104F6E, #14C7AB)', color: '#fff' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
              <span style={{ fontSize: 11, fontWeight: 800, opacity: 0.9 }}>{tour.region} ({tour.country})</span>
              <span style={{ fontSize: 11, fontWeight: 800, background: 'rgba(255,255,255,.22)', padding: '2px 8px', borderRadius: 99 }}>
                총 {tour.dives.length} 다이브
              </span>
            </div>
            <div style={{ fontSize: 17, fontWeight: 800 }}>{tour.tourName}</div>
            <div style={{ fontSize: 12, opacity: 0.9, marginTop: 2 }}>
              {tour.startDate} ~ {tour.endDate} · Scuba {tour.scubaCount} / Freedive {tour.freediveCount}
            </div>
          </div>
          <div style={{ padding: '10px 16px 12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ fontSize: 12, color: 'var(--c-text-sub)', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
              <AppIcon name="pin" size={13} />
              <span>{tour.sites.slice(0, 3).join(' · ')}</span>
            </div>
            <span style={{ fontSize: 12, fontWeight: 800, color: 'var(--c-primary-deep)' }}>상세 ▸</span>
          </div>
        </div>
      ))}
    </div>
  );
}
