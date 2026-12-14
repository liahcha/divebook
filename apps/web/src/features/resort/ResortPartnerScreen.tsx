import { useEffect, useState } from 'react';
import type { StampRequestRecord } from '@divebook/domain';
import { AppIcon } from '../../components/AppIcon';
import { StampSvg } from '../../components/StampSvg';

interface ResortPartnerScreenProps {
  resortName: string;
  shopRequests?: StampRequestRecord[];
  onResolveShopRequest?: (id: string, nextState: 'approved' | 'rejected') => void;
  onToast: (msg: string) => void;
}

interface CheckedInDiver {
  id: string;
  name: string;
  cert: string;
  nitrox: boolean;
  suit: string;
  weightKg: number;
  stamped: boolean;
}

export function ResortPartnerScreen({
  resortName,
  shopRequests = [],
  onResolveShopRequest,
  onToast,
}: ResortPartnerScreenProps) {
  const [boatSite, setBoatSite] = useState('Manta Point + Crystal Bay');
  const [waterTemp, setWaterTemp] = useState('25.5');
  const [visibility, setVisibility] = useState('20');
  const [mantaSpotted, setMantaSpotted] = useState(true);
  const [shopQr, setShopQr] = useState<string | null>(null);
  const [shopQrSec, setShopQrSec] = useState(0);
  const [manifest, setManifest] = useState<CheckedInDiver[]>([
    { id: 'c1', name: '지원 (@jiwon_dev)', cert: 'PADI Rescue', nitrox: true, suit: '3mm', weightKg: 4, stamped: false },
    { id: 'c2', name: 'Lucía M.', cert: 'SSI AOW', nitrox: true, suit: '5mm', weightKg: 6, stamped: false },
    { id: 'c3', name: 'Kenji S.', cert: 'NAUI Master', nitrox: false, suit: '3mm', weightKg: 4, stamped: true },
    { id: 'c4', name: '민지 K.', cert: 'PADI OW', nitrox: false, suit: '3mm', weightKg: 5, stamped: false },
  ]);

  useEffect(() => {
    if (!shopQr || shopQrSec <= 0) return;
    const timer = setInterval(() => setShopQrSec((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(timer);
  }, [shopQr, shopQrSec]);

  const pendingShopRequests = shopRequests.filter((r) => r.state === 'pending');

  const eanCount = manifest.filter((d) => d.nitrox).length;
  const airCount = manifest.length - eanCount;

  function stampAllCheckedIn() {
    setManifest((prev) => prev.map((d) => ({ ...d, stamped: true })));
    onToast(`출항 보트 다이버 ${manifest.length}명 전원에게 리조트 공식 샵 스탬프를 발급했어요!`);
  }

  return (
    <div>
      <div className="card card-paper" style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <StampSvg
          design={{
            shape: 'hexagon',
            border: 'double',
            ink: 'aqua',
            emblem: 'manta',
            topText: resortName.slice(0, 18).toUpperCase(),
            bottomText: 'PADI 5★ PARTNER',
            texture: 2,
            signature: false,
            sigPath: '',
          }}
          size={88}
        />
        <div style={{ flex: 1 }}>
          <span className="pill" style={{ background: '#FFF3DF', color: '#9B6207' }}>RESORT OWNER CONSOLE</span>
          <h2 style={{ margin: '4px 0 2px', fontSize: 17 }}>{resortName}</h2>
          <div style={{ fontSize: 12, color: 'var(--p-text-sub)' }}>
            보트 매니페스트 · 나이트록스 탱크 집계 · 공식 샵 스탬프 발급
          </div>
        </div>
      </div>

      {/* 1. 오늘의 보트 탱크 집계 & 체크인 다이버 (실제 리조트 실무 핵심 기능!) */}
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 800 }}>
            <AppIcon name="boat" size={18} color="#0D9E88" />
            <span>오늘 오전 출항 보트 ({manifest.length}명)</span>
          </div>
          <span className="pill">EAN32 {eanCount} · Air {airCount}</span>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8, marginBottom: 12, textAlign: 'center' }}>
          <div style={{ background: 'var(--c-primary-soft)', borderRadius: 12, padding: 8 }}>
            <strong style={{ fontSize: 18, color: 'var(--c-primary-deep)' }}>{eanCount * 2}</strong>
            <div style={{ fontSize: 11, fontWeight: 700 }}>EAN32 탱크</div>
          </div>
          <div style={{ background: '#F3FAFC', borderRadius: 12, padding: 8 }}>
            <strong style={{ fontSize: 18 }}>{airCount * 2}</strong>
            <div style={{ fontSize: 11, fontWeight: 700 }}>Air 탱크</div>
          </div>
          <div style={{ background: '#FFF3DF', borderRadius: 12, padding: 8 }}>
            <strong style={{ fontSize: 18, color: '#9B6207' }}>{manifest.reduce((s, d) => s + d.weightKg, 0)}kg</strong>
            <div style={{ fontSize: 11, fontWeight: 700 }}>총 웨이트</div>
          </div>
        </div>

        {manifest.map((d) => (
          <div key={d.id} style={{ padding: '8px 0', borderBottom: '1px solid var(--c-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <strong style={{ fontSize: 13 }}>{d.name}</strong>
              <div style={{ fontSize: 11, color: 'var(--c-text-sub)' }}>
                {d.cert} · {d.nitrox ? 'EAN32' : 'Air'} · {d.suit} · {d.weightKg}kg
              </div>
            </div>
            <span className="pill" style={{ background: d.stamped ? 'var(--c-primary-soft)' : '#F3F6F8', color: d.stamped ? 'var(--c-primary-deep)' : 'var(--c-text-sub)' }}>
              {d.stamped ? '스탬프 완료' : '대기'}
            </span>
          </div>
        ))}

        <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
          <button type="button" className="btn btn-primary" style={{ flex: 1 }} onClick={stampAllCheckedIn}>
            <AppIcon name="stamp" size={17} color="#fff" />
            <span>전원 리조트 도장 발급</span>
          </button>
          <button
            type="button"
            className="btn btn-white btn-sm"
            onClick={() => {
              setShopQr(`SHOP-${Math.floor(1000 + Math.random() * 9000)}`);
              setShopQrSec(30);
            }}
          >
            <AppIcon name="qr" size={16} /> 샵 QR
          </button>
        </div>

        {shopQr && (
          <div className="card card-mint" style={{ textAlign: 'center', marginTop: 10, marginBottom: 0 }}>
            <div style={{ fontSize: 22, fontWeight: 900, letterSpacing: 3 }}>{shopQr}</div>
            <div style={{ fontSize: 12, fontWeight: 700, margin: '4px 0 6px' }}>
              {shopQrSec > 0 ? `${shopQrSec}초 후 만료 · 게스트 로그 상세에서 입력` : '코드 만료 — 다시 생성하세요'}
            </div>
            <button type="button" className="btn btn-white btn-sm" onClick={() => setShopQr(null)}>닫기</button>
          </div>
        )}
      </div>

      {/* 1B. 다이버 리조트 도장 요청함 */}
      {pendingShopRequests.length > 0 && (
        <div className="card">
          <strong style={{ display: 'block', marginBottom: 8 }}>게스트 리조트 도장 요청 ({pendingShopRequests.length})</strong>
          {pendingShopRequests.map((rq) => (
            <div key={rq.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0', borderBottom: '1px solid var(--c-border)' }}>
              <div>
                <strong>{rq.fromName}</strong> <span style={{ fontSize: 11, color: 'var(--c-text-sub)' }}>{rq.fromHandle}</span>
                <div style={{ fontSize: 11, color: 'var(--c-text-sub)' }}>{rq.site} · {rq.date}</div>
              </div>
              <div style={{ display: 'flex', gap: 6 }}>
                <button type="button" className="btn btn-primary btn-sm" onClick={() => onResolveShopRequest?.(rq.id, 'approved')}>도장 승인</button>
                <button type="button" className="btn btn-white btn-sm" onClick={() => onResolveShopRequest?.(rq.id, 'rejected')}>거절</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 2. 오늘의 바다 컨디션 브리핑 (커뮤니티/게스트 공유) */}
      <div className="card">
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 800, marginBottom: 8 }}>
          <AppIcon name="compass" size={18} color="#0D9E88" />
          <span>오늘의 포인트 컨디션 리포트 발행</span>
        </div>
        <input className="input-box" style={{ marginBottom: 8 }} value={boatSite} onChange={(e) => setBoatSite(e.target.value)} />
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 8 }}>
          <input className="input-box" value={waterTemp} onChange={(e) => setWaterTemp(e.target.value)} placeholder="수온 °C" />
          <input className="input-box" value={visibility} onChange={(e) => setVisibility(e.target.value)} placeholder="시야 m" />
        </div>
        <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, fontWeight: 700, marginBottom: 10 }}>
          <input type="checkbox" checked={mantaSpotted} onChange={(e) => setMantaSpotted(e.target.checked)} />
          오늘 주요 대물(만타/몰라몰라) 출몰 확인됨
        </label>
        <button
          type="button"
          className="btn btn-white"
          onClick={() => onToast(`${boatSite} 컨디션(${waterTemp}°C · 시야 ${visibility}m)을 게스트 & 월드맵에 공유했어요!`)}
        >
          컨디션 브리핑 게시하기
        </button>
      </div>
    </div>
  );
}
