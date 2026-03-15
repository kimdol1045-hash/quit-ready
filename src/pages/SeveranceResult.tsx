import { useLocation, useNavigate } from 'react-router-dom';
import { BottomCTA } from '@toss/tds-mobile';
import { ChevronRight } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import { formatKRW, formatServicePeriod } from '../utils/calculations';
import type { SeveranceResult as SeveranceResultType } from '../utils/calculations';
import '../styles/common.css';
import '../styles/SeveranceResult.css';

export default function SeveranceResult() {
  const location = useLocation();
  const navigate = useNavigate();
  const result = (location.state as { result: SeveranceResultType } | null)?.result;

  if (!result) {
    navigate('/severance', { replace: true });
    return null;
  }

  return (
    <div className="page">
      <PageHeader title="퇴직금 계산 결과" />

      <div className="page-content" style={{ display: 'flex', flexDirection: 'column', gap: 24, paddingTop: 20 }}>
        {result.isEligible ? (
          <>
            <div className="result-hero">
              <span className="result-hero-label">예상 실수령 퇴직금</span>
              <span className="result-hero-amount">{formatKRW(result.netAmount)}원</span>
              <span className="result-hero-sub">
                {formatServicePeriod(result.years, result.months)} 근무 기준
              </span>
            </div>

            <div className="result-detail">
              <div className="result-detail-header">상세 내역</div>
              <div className="result-row">
                <span className="result-row-label">총 재직기간</span>
                <span className="result-row-value">
                  {formatServicePeriod(result.years, result.months)}
                </span>
              </div>
              <div className="result-row">
                <span className="result-row-label">1일 평균임금</span>
                <span className="result-row-value">{formatKRW(result.dailyAvgWage)}원</span>
              </div>
              <div className="result-row">
                <span className="result-row-label">예상 퇴직금 (세전)</span>
                <span className="result-row-value">{formatKRW(result.severancePay)}원</span>
              </div>
              <div className="result-row">
                <span className="result-row-label">예상 퇴직소득세</span>
                <span className={`result-row-value ${result.estimatedTax > 0 ? 'result-row-red' : ''}`}>
                  {result.estimatedTax > 0 ? `-${formatKRW(result.estimatedTax)}` : '0'}원
                </span>
              </div>
              <div className="result-row result-row-total">
                <span className="result-row-label-bold">예상 실수령액</span>
                <span className="result-row-value-blue">{formatKRW(result.netAmount)}원</span>
              </div>
            </div>

            <button className="result-next-card" onClick={() => navigate('/unemployment', { replace: true })}>
              <span className="result-next-icon">📋</span>
              <div className="result-next-text">
                <span className="result-next-title">실업급여도 확인해 보세요</span>
                <span className="result-next-desc">받을 수 있는 금액을 미리 알아보세요</span>
              </div>
              <ChevronRight size={18} color="#8B95A1" />
            </button>
          </>
        ) : (
          <div className="result-ineligible">
            <span className="badge badge-red">지급 대상 아님</span>
            <p className="result-ineligible-reason">{result.ineligibleReason}</p>
          </div>
        )}

        <div className="disclaimer-box">
          <p className="disclaimer-text">
            이 서비스는 법률 자문이나 금융 상품 추천을 제공하지 않아요.
            계산 결과는 참고용이고, 실제 금액은 회사 규정, 세법 개정 등에 따라
            달라질 수 있어요. 정확한 금액은 회사 인사팀 또는 관할 기관에
            문의해 주세요.
          </p>
        </div>
      </div>

      <BottomCTA.Single fixed onClick={() => navigate('/', { replace: true })}>
        홈으로 돌아가기
      </BottomCTA.Single>
    </div>
  );
}
