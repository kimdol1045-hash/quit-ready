import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BottomCTA } from '@toss/tds-mobile';
import { Check } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import { RESIGNATION_REASONS } from '../constants/legal';
import { calculateUnemployment } from '../utils/calculations';
import '../styles/common.css';
import '../styles/Unemployment.css';

function formatNumberInput(value: string): string {
  const num = value.replace(/[^0-9]/g, '');
  if (!num) return '';
  return Number(num).toLocaleString('ko-KR');
}

function parseNumberInput(value: string): number {
  return Number(value.replace(/[^0-9]/g, '')) || 0;
}

export default function Unemployment() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [reason, setReason] = useState('');
  const [age, setAge] = useState('');
  const [insuranceYears, setInsuranceYears] = useState('');
  const [insuranceMonths, setInsuranceMonths] = useState('');
  const [salary, setSalary] = useState('');

  function handleNext() {
    if (step === 1 && reason) {
      setStep(2);
    }
  }

  function handleSubmit() {
    const totalMonths = (Number(insuranceYears) || 0) * 12 + (Number(insuranceMonths) || 0);
    const result = calculateUnemployment({
      resignationReason: reason,
      age: Number(age) || 0,
      insuranceMonths: totalMonths,
      monthlySalary: parseNumberInput(salary),
    });
    navigate('/unemployment/result', { state: { result, monthlySalary: parseNumberInput(salary) } });
  }

  const isStep2Valid = age && (insuranceYears || insuranceMonths) && salary;

  return (
    <div className="page">
      <PageHeader title="실업급여 진단" />

      <div className="page-content" style={{ display: 'flex', flexDirection: 'column', gap: 28, paddingTop: 20 }}>
        {step === 1 ? (
          <>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <span className="step-badge">Step 1</span>
              <h2 className="section-title">퇴사 사유가 무엇인가요?</h2>
            </div>

            <div className="option-list">
              {RESIGNATION_REASONS.map((item) => (
                <button
                  key={item.id}
                  className={`option-item ${reason === item.id ? 'option-item-selected' : ''}`}
                  onClick={() => setReason(item.id)}
                >
                  <div className={`option-radio ${reason === item.id ? 'option-radio-selected' : ''}`}>
                    {reason === item.id && <Check size={14} color="#FFFFFF" />}
                  </div>
                  <span className="option-text">{item.label}</span>
                </button>
              ))}
            </div>
          </>
        ) : (
          <>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <span className="step-badge">Step 2</span>
              <h2 className="section-title">기본 정보를 입력해 주세요</h2>
            </div>

            <div className="field-group">
              <label className="field-label">나이</label>
              <div className="input-with-unit">
                <input
                  inputMode="numeric"
                  placeholder="만 나이"
                  value={age}
                  onChange={(e) => setAge(e.target.value.replace(/[^0-9]/g, ''))}
                />
                <span className="field-unit">세</span>
              </div>
            </div>

            <div className="field-group">
              <label className="field-label">고용보험 총 가입기간</label>
              <div style={{ display: 'flex', gap: 8 }}>
                <div className="input-with-unit" style={{ flex: 1 }}>
                  <input
                    inputMode="numeric"
                    placeholder="0"
                    value={insuranceYears}
                    onChange={(e) => setInsuranceYears(e.target.value.replace(/[^0-9]/g, ''))}
                  />
                  <span className="field-unit">년</span>
                </div>
                <div className="input-with-unit" style={{ flex: 1 }}>
                  <input
                    inputMode="numeric"
                    placeholder="0"
                    value={insuranceMonths}
                    onChange={(e) => setInsuranceMonths(e.target.value.replace(/[^0-9]/g, ''))}
                  />
                  <span className="field-unit">개월</span>
                </div>
              </div>
            </div>

            <div className="field-group">
              <label className="field-label">최근 3개월 평균 월급여</label>
              <div className="input-with-unit">
                <input
                  inputMode="numeric"
                  placeholder="금액을 입력하세요"
                  value={salary}
                  onChange={(e) => setSalary(formatNumberInput(e.target.value))}
                />
                <span className="field-unit">원</span>
              </div>
            </div>
          </>
        )}
      </div>

      {step === 1 ? (
        <BottomCTA.Single fixed disabled={!reason} onClick={handleNext}>
          다음
        </BottomCTA.Single>
      ) : (
        <BottomCTA.Single fixed disabled={!isStep2Valid} onClick={handleSubmit}>
          자격 확인하기
        </BottomCTA.Single>
      )}
    </div>
  );
}
