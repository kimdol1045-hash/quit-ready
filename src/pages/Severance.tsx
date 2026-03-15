import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BottomCTA } from '@toss/tds-mobile';
import { Minus, Plus } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import { calculateSeverance } from '../utils/calculations';
import type { SeveranceInput } from '../utils/calculations';
import '../styles/common.css';
import '../styles/Severance.css';

function formatNumberInput(value: string): string {
  const num = value.replace(/[^0-9]/g, '');
  if (!num) return '';
  return Number(num).toLocaleString('ko-KR');
}

function parseNumberInput(value: string): number {
  return Number(value.replace(/[^0-9]/g, '')) || 0;
}

export default function Severance() {
  const navigate = useNavigate();
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [salary, setSalary] = useState('');
  const [bonus, setBonus] = useState('');
  const [annualLeave, setAnnualLeave] = useState(0);

  const isValid = startDate && endDate && salary;

  function handleCalculate() {
    if (!isValid) return;

    const input: SeveranceInput = {
      startDate,
      endDate,
      monthlySalary: parseNumberInput(salary),
      bonusTotal3Months: parseNumberInput(bonus),
      unusedAnnualLeave: annualLeave,
    };

    const result = calculateSeverance(input);
    navigate('/severance/result', { state: { result } });
  }

  return (
    <div className="page">
      <PageHeader title="퇴직금 계산기" />

      <div className="page-content" style={{ display: 'flex', flexDirection: 'column', gap: 24, paddingTop: 20 }}>
        <div className="field-group">
          <label className="field-label">입사일</label>
          <input
            type="date"
            className="field-input"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
          />
        </div>

        <div className="field-group">
          <label className="field-label">퇴사(예정)일</label>
          <input
            type="date"
            className="field-input"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
          />
        </div>

        <div className="field-group">
          <label className="field-label">월 기본급 (세전)</label>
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

        <div className="field-group">
          <label className="field-label">최근 3개월 상여금 총액</label>
          <span className="field-sublabel">없으면 0원으로 입력하세요</span>
          <div className="input-with-unit">
            <input
              inputMode="numeric"
              placeholder="0"
              value={bonus}
              onChange={(e) => setBonus(formatNumberInput(e.target.value))}
            />
            <span className="field-unit">원</span>
          </div>
        </div>

        <div className="field-group">
          <label className="field-label">미사용 연차일수</label>
          <div className="stepper">
            <button
              className="stepper-btn stepper-btn-minus"
              onClick={() => setAnnualLeave((v) => Math.max(0, v - 1))}
            >
              <Minus size={18} color="#6B7684" />
            </button>
            <span className="stepper-value">{annualLeave}일</span>
            <button
              className="stepper-btn stepper-btn-plus"
              onClick={() => setAnnualLeave((v) => v + 1)}
            >
              <Plus size={18} color="#3182F6" />
            </button>
          </div>
        </div>
      </div>

      <BottomCTA.Single fixed disabled={!isValid} onClick={handleCalculate}>
        퇴직금 계산하기
      </BottomCTA.Single>
    </div>
  );
}
