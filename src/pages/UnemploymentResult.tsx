import { useLocation, useNavigate } from 'react-router-dom';
import { BottomCTA, Stepper, StepperRow } from '@toss/tds-mobile';
import { ChevronRight, Lightbulb } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import { formatKRW } from '../utils/calculations';
import { openExternalURL } from '../utils/openURL';
import { LEGAL_STANDARDS } from '../constants/legal';
import type { UnemploymentResult as UnemploymentResultType } from '../utils/calculations';
import '../styles/common.css';
import '../styles/SeveranceResult.css';

const APPLICATION_STEPS = [
  { num: 1 as const, title: '워크넷 구직등록', desc: 'www.work.go.kr에서 구직등록을 먼저 진행하세요' },
  { num: 2 as const, title: '고용센터 방문', desc: '관할 고용센터에 이직확인서와 신분증을 가지고 방문하세요' },
  { num: 3 as const, title: '수급자격 인정', desc: '고용센터에서 수급자격 인정 여부를 심사해요 (약 2주)' },
  { num: 4 as const, title: '구직활동 및 실업인정', desc: '4주마다 고용센터에 방문해서 실업인정을 받으세요' },
  { num: 5 as const, title: '급여 수령', desc: '실업인정일로부터 약 2주 후 지정 계좌로 입금돼요' },
];

const USEFUL_LINKS = [
  { icon: '🌐', title: '워크넷 구직등록', url: 'https://www.work.go.kr' },
  { icon: '🏢', title: '고용센터 찾기', url: 'https://www.ei.go.kr/ei/eih/cm/hm/main.do' },
];

export default function UnemploymentResult() {
  const location = useLocation();
  const navigate = useNavigate();
  const state = location.state as { result: UnemploymentResultType; monthlySalary?: number } | null;
  const result = state?.result;
  const monthlySalary = state?.monthlySalary || 0;

  if (!result) {
    navigate('/unemployment', { replace: true });
    return null;
  }

  const dailyWage = Math.round(monthlySalary / 30);
  const rawDailyBenefit = Math.round(dailyWage * LEGAL_STANDARDS.unemploymentBenefit.rate);
  const isMinApplied = rawDailyBenefit < LEGAL_STANDARDS.unemploymentBenefit.dailyMin;
  const isMaxApplied = rawDailyBenefit > LEGAL_STANDARDS.unemploymentBenefit.dailyMax;
  // 하한/상한 적용되지 않는 월급여 범위
  const minThresholdSalary = Math.ceil(LEGAL_STANDARDS.unemploymentBenefit.dailyMin / LEGAL_STANDARDS.unemploymentBenefit.rate) * 30;
  const maxThresholdSalary = Math.floor(LEGAL_STANDARDS.unemploymentBenefit.dailyMax / LEGAL_STANDARDS.unemploymentBenefit.rate) * 30;

  return (
    <div className="page">
      <PageHeader title="실업급여 진단 결과" />

      <div className="page-content" style={{ display: 'flex', flexDirection: 'column', gap: 24, paddingTop: 20 }}>
        {result.isEligible ? (
          <>
            <div className="result-hero" style={{ background: 'linear-gradient(180deg, #00C471 0%, #00A85D 100%)' }}>
              <span className="result-hero-label">수급 가능</span>
              <span className="result-hero-amount">{formatKRW(result.totalBenefit)}원</span>
              <span className="result-hero-sub">예상 총 수급액</span>
            </div>

            <div className="result-detail">
              <div className="result-detail-header">계산 과정</div>
              {monthlySalary > 0 && (
                <div className="result-row">
                  <span className="result-row-label">월 평균급여</span>
                  <span className="result-row-value">{formatKRW(monthlySalary)}원</span>
                </div>
              )}
              <div className="result-row">
                <span className="result-row-label">1일 평균임금</span>
                <span className="result-row-value">{formatKRW(dailyWage)}원</span>
              </div>
              <div className="result-row">
                <span className="result-row-label">평균임금의 60%</span>
                <span className="result-row-value" style={(isMinApplied || isMaxApplied) ? { textDecoration: 'line-through', color: '#B0B8C1' } : undefined}>
                  {formatKRW(rawDailyBenefit)}원
                </span>
              </div>
              <div className="result-row">
                <span className="result-row-label">
                  1일 수급액
                  {isMinApplied && <span style={{ color: '#F57D13', fontSize: 12, marginLeft: 4 }}>(하한액 적용)</span>}
                  {isMaxApplied && <span style={{ color: '#F57D13', fontSize: 12, marginLeft: 4 }}>(상한액 적용)</span>}
                </span>
                <span className="result-row-value" style={{ fontWeight: 700 }}>{formatKRW(result.dailyBenefit)}원</span>
              </div>
              <div className="result-row">
                <span className="result-row-label">예상 수급기간</span>
                <span className="result-row-value">{result.totalDays}일</span>
              </div>
              <div className="result-row result-row-total">
                <span className="result-row-label-bold">예상 총 수급액</span>
                <span className="result-row-value-blue">{formatKRW(result.totalBenefit)}원</span>
              </div>
            </div>

            {(isMinApplied || isMaxApplied) && (
              <div className="ins-tip-box">
                <div className="ins-tip-header">
                  <Lightbulb size={16} color="#F57D13" />
                  <span className="ins-tip-label">{isMinApplied ? '하한액 적용' : '상한액 적용'}</span>
                </div>
                <p className="ins-tip-text">
                  {isMinApplied
                    ? `입력한 급여의 60%는 ${formatKRW(rawDailyBenefit)}원이지만, 2026년 최저 1일 수급액인 ${formatKRW(LEGAL_STANDARDS.unemploymentBenefit.dailyMin)}원보다 낮아서 하한액이 적용되었어요.`
                    : `입력한 급여의 60%는 ${formatKRW(rawDailyBenefit)}원이지만, 2026년 최대 1일 수급액인 ${formatKRW(LEGAL_STANDARDS.unemploymentBenefit.dailyMax)}원보다 높아서 상한액이 적용되었어요.`
                  }
                </p>
                <p className="ins-tip-text" style={{ marginTop: 6 }}>
                  {isMinApplied
                    ? `월 급여가 약 ${formatKRW(minThresholdSalary)}원 이상이어야 하한액 없이 계산돼요. 2026년 기준 하한액(${formatKRW(LEGAL_STANDARDS.unemploymentBenefit.dailyMin)}원)과 상한액(${formatKRW(LEGAL_STANDARDS.unemploymentBenefit.dailyMax)}원)의 차이가 매우 작아, 대부분의 급여에서 동일한 결과가 나와요.`
                    : `월 급여가 약 ${formatKRW(maxThresholdSalary)}원 이하이면 상한액 없이 계산돼요.`
                  }
                </p>
              </div>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <h3 style={{ fontSize: 16, fontWeight: 700, color: '#191F28' }}>
                신청 절차 안내
              </h3>
              <Stepper play delay={0.1} staggerDelay={0.1}>
                {APPLICATION_STEPS.map((step, i) => (
                  <StepperRow
                    key={step.num}
                    left={<StepperRow.NumberIcon number={step.num} />}
                    center={
                      <StepperRow.Texts
                        type="A"
                        title={step.title}
                        description={step.desc}
                      />
                    }
                    hideLine={i === APPLICATION_STEPS.length - 1}
                  />
                ))}
              </Stepper>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              <h3 style={{ fontSize: 14, fontWeight: 600, color: '#6B7684', padding: '0 4px' }}>유용한 링크</h3>
              {USEFUL_LINKS.map((link) => (
                <button
                  key={link.url}
                  className="result-next-card"
                  onClick={() => openExternalURL(link.url)}
                >
                  <span style={{ fontSize: 20 }}>{link.icon}</span>
                  <span className="result-next-title" style={{ flex: 1 }}>{link.title}</span>
                  <ChevronRight size={18} color="#8B95A1" />
                </button>
              ))}
            </div>

            <button className="result-next-card" onClick={() => navigate('/severance', { replace: true })}>
              <span className="result-next-icon">💰</span>
              <div className="result-next-text">
                <span className="result-next-title">퇴직금도 계산해 보세요</span>
                <span className="result-next-desc">예상 수령액을 미리 확인하세요</span>
              </div>
              <ChevronRight size={18} color="#8B95A1" />
            </button>
          </>
        ) : (
          <>
            <div className="result-ineligible">
              <span className="badge badge-red">수급 불가</span>
              <p className="result-ineligible-reason">{result.ineligibleReason}</p>
            </div>

            <button className="result-next-card" onClick={() => navigate('/severance', { replace: true })}>
              <span className="result-next-icon">💰</span>
              <div className="result-next-text">
                <span className="result-next-title">퇴직금은 받을 수 있어요</span>
                <span className="result-next-desc">퇴직금 예상 수령액을 확인해 보세요</span>
              </div>
              <ChevronRight size={18} color="#8B95A1" />
            </button>
          </>
        )}

        <div className="disclaimer-box">
          <p className="disclaimer-text">
            이 서비스는 법률 자문이나 금융 상품 추천을 제공하지 않아요.
            진단 결과는 참고용이고, 실제 수급 여부는 고용센터의 심사를 통해 결정돼요.
            정확한 자격 확인은 관할 고용센터에 문의해 주세요.
          </p>
        </div>
      </div>

      <BottomCTA.Single fixed onClick={() => navigate('/', { replace: true })}>
        홈으로 돌아가기
      </BottomCTA.Single>
    </div>
  );
}
