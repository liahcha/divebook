interface DepthProfileChartProps {
  depthM: number;
  avgDepthM?: number;
  durationMin: number;
  safetyStop?: boolean;
}

export function DepthProfileChart({ depthM, avgDepthM, durationMin, safetyStop = true }: DepthProfileChartProps) {
  const maxD = Math.max(8, depthM);
  const yMax = 64;
  const pts = safetyStop
    ? `10,10 48,${Math.round(yMax * 0.78)} 115,${yMax} 195,${Math.round(yMax * 0.88)} 252,${Math.round(yMax * 0.44)} 278,24 316,24 334,10`
    : `10,10 52,${Math.round(yMax * 0.78)} 125,${yMax} 215,${Math.round(yMax * 0.85)} 290,${Math.round(yMax * 0.35)} 334,10`;

  return (
    <svg width="100%" height="84" viewBox="0 0 344 84" role="img" aria-label={`Depth profile ${maxD}m ${durationMin}min`}>
      <defs>
        <linearGradient id="diveDepthFill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#14C7AB" stopOpacity="0.34" />
          <stop offset="100%" stopColor="#14C7AB" stopOpacity="0.03" />
        </linearGradient>
      </defs>
      <line x1="10" y1="24" x2="334" y2="24" stroke="#E3EEF2" strokeDasharray="4 4" />
      <polygon points={`10,10 ${pts} 334,10`} fill="url(#diveDepthFill)" />
      <polyline points={pts} fill="none" stroke="#14C7AB" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="115" cy={yMax} r="4.5" fill="#0D9E88" />
      <text x="124" y={yMax + 3} fontSize="11" fontWeight="800" fill="#17323D">MAX {maxD}m</text>
      {avgDepthM !== undefined && (
        <text x="12" y="78" fontSize="10" fontWeight="700" fill="#6F8B98">AVG {avgDepthM}m</text>
      )}
      {safetyStop && (
        <text x="266" y="19" fontSize="10" fontWeight="800" fill="#0D9E88">5m · 3min</text>
      )}
      <text x="292" y="78" fontSize="10" fontWeight="700" fill="#6F8B98">{durationMin} min</text>
    </svg>
  );
}
