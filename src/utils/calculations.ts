import { LEGAL_STANDARDS, BENEFIT_DAYS_TABLE } from '../constants/legal';

/** 두 날짜 사이의 일수 */
function daysBetween(start: Date, end: Date): number {
  const ms = end.getTime() - start.getTime();
  return Math.floor(ms / (1000 * 60 * 60 * 24));
}

/** 두 날짜 사이의 3개월 전 총 일수 (퇴직일 이전 3개월) */
function daysInLast3Months(quitDate: Date): number {
  const threeMonthsAgo = new Date(quitDate);
  threeMonthsAgo.setMonth(threeMonthsAgo.getMonth() - 3);
  return daysBetween(threeMonthsAgo, quitDate);
}

/**
 * 퇴직소득세 계산 (국세청 공식 기준, 2023년 이후 귀속분)
 * 출처: https://www.nts.go.kr/nts/cm/cntnts/cntntsView.do?mi=6444&cntntsId=7880
 *
 * 계산 흐름:
 * 1) 근속연수공제
 * 2) 환산급여 = (퇴직소득금액 - 근속연수공제) ÷ 근속연수 × 12
 * 3) 환산급여공제
 * 4) 과세표준 = 환산급여 - 환산급여공제
 * 5) 환산산출세액 = 과세표준 × 세율 - 누진공제
 * 6) 산출세액 = 환산산출세액 ÷ 12 × 근속연수
 */
function calculateRetirementTax(severancePay: number, serviceYears: number): number {
  // Step 1: 근속연수공제 (2023년 이후)
  let serviceDeduction: number;
  if (serviceYears <= 5) {
    serviceDeduction = 1_000_000 * serviceYears;
  } else if (serviceYears <= 10) {
    serviceDeduction = 5_000_000 + 2_000_000 * (serviceYears - 5);
  } else if (serviceYears <= 20) {
    serviceDeduction = 15_000_000 + 2_500_000 * (serviceYears - 10);
  } else {
    serviceDeduction = 40_000_000 + 3_000_000 * (serviceYears - 20);
  }

  // Step 2: 환산급여
  const afterServiceDeduction = Math.max(0, severancePay - serviceDeduction);
  const convertedSalary = (afterServiceDeduction / serviceYears) * 12;

  // Step 3: 환산급여공제
  let convertedDeduction: number;
  if (convertedSalary <= 8_000_000) {
    convertedDeduction = convertedSalary; // 전액 공제
  } else if (convertedSalary <= 70_000_000) {
    convertedDeduction = 8_000_000 + (convertedSalary - 8_000_000) * 0.6;
  } else if (convertedSalary <= 100_000_000) {
    convertedDeduction = 45_200_000 + (convertedSalary - 70_000_000) * 0.55;
  } else if (convertedSalary <= 300_000_000) {
    convertedDeduction = 61_700_000 + (convertedSalary - 100_000_000) * 0.45;
  } else {
    convertedDeduction = 151_700_000 + (convertedSalary - 300_000_000) * 0.35;
  }

  // Step 4: 과세표준
  const taxBase = Math.max(0, convertedSalary - convertedDeduction);

  // Step 5: 환산산출세액 (기본 세율표 적용)
  let convertedTax: number;
  if (taxBase <= 14_000_000) {
    convertedTax = taxBase * 0.06;
  } else if (taxBase <= 50_000_000) {
    convertedTax = taxBase * 0.15 - 1_260_000;
  } else if (taxBase <= 88_000_000) {
    convertedTax = taxBase * 0.24 - 5_760_000;
  } else if (taxBase <= 150_000_000) {
    convertedTax = taxBase * 0.35 - 15_440_000;
  } else if (taxBase <= 300_000_000) {
    convertedTax = taxBase * 0.38 - 19_940_000;
  } else if (taxBase <= 500_000_000) {
    convertedTax = taxBase * 0.40 - 25_940_000;
  } else if (taxBase <= 1_000_000_000) {
    convertedTax = taxBase * 0.42 - 35_940_000;
  } else {
    convertedTax = taxBase * 0.45 - 65_940_000;
  }

  // Step 6: 산출세액 = 환산산출세액 ÷ 12 × 근속연수
  const finalTax = Math.max(0, Math.round((convertedTax / 12) * serviceYears));

  return finalTax;
}

export interface SeveranceInput {
  startDate: string; // YYYY-MM-DD
  endDate: string;   // YYYY-MM-DD
  monthlySalary: number;
  bonusTotal3Months: number;
  unusedAnnualLeave: number;
}

export interface SeveranceResult {
  totalDays: number;
  years: number;
  months: number;
  dailyAvgWage: number;
  severancePay: number;
  estimatedTax: number;
  netAmount: number;
  isEligible: boolean;
  ineligibleReason?: string;
}

/** 퇴직금 계산 */
export function calculateSeverance(input: SeveranceInput): SeveranceResult {
  const start = new Date(input.startDate);
  const end = new Date(input.endDate);
  const totalDays = daysBetween(start, end);
  const years = Math.floor(totalDays / 365);
  const months = Math.floor((totalDays % 365) / 30);

  if (totalDays < 365) {
    return {
      totalDays,
      years,
      months,
      dailyAvgWage: 0,
      severancePay: 0,
      estimatedTax: 0,
      netAmount: 0,
      isEligible: false,
      ineligibleReason: '계속근로기간이 1년 미만이에요',
    };
  }

  const days3Months = daysInLast3Months(end);
  const totalWage3Months =
    input.monthlySalary * 3 +
    input.bonusTotal3Months +
    (input.monthlySalary / 30) * input.unusedAnnualLeave;

  const dailyAvgWage = totalWage3Months / days3Months;
  const severancePay =
    dailyAvgWage * LEGAL_STANDARDS.severancePay.daysPerYear * (totalDays / 365);

  // 퇴직소득세 계산 (국세청 기준, 2023년 이후 귀속분)
  // 참고: https://www.nts.go.kr/nts/cm/cntnts/cntntsView.do?mi=6444&cntntsId=7880
  const serviceYears = Math.max(1, years);
  const estimatedTax = calculateRetirementTax(severancePay, serviceYears);
  const netAmount = Math.round(severancePay - estimatedTax);

  return {
    totalDays,
    years,
    months,
    dailyAvgWage: Math.round(dailyAvgWage),
    severancePay: Math.round(severancePay),
    estimatedTax,
    netAmount,
    isEligible: true,
  };
}

export interface UnemploymentInput {
  resignationReason: string;
  age: number;
  insuranceMonths: number;
  monthlySalary: number;
}

export interface UnemploymentResult {
  isEligible: boolean;
  ineligibleReason?: string;
  dailyBenefit: number;
  totalDays: number;
  totalBenefit: number;
}

/** 실업급여 계산 */
export function calculateUnemployment(input: UnemploymentInput): UnemploymentResult {
  // 자격 확인: 비자발적 이직
  const ineligibleReasons = ['voluntary', 'other'];
  if (ineligibleReasons.includes(input.resignationReason)) {
    return {
      isEligible: false,
      ineligibleReason:
        input.resignationReason === 'voluntary'
          ? '자발적 퇴사는 원칙적으로 실업급여를 받을 수 없어요. 다만, 임금체불, 근로조건 위반 등 정당한 사유가 있다면 수급이 가능할 수 있어요.'
          : '입력한 퇴사 사유로는 수급 자격을 판단하기 어려워요. 고용센터에 문의해 주세요.',
      dailyBenefit: 0,
      totalDays: 0,
      totalBenefit: 0,
    };
  }

  // 자격 확인: 고용보험 가입기간 180일 이상
  if (input.insuranceMonths < 6) {
    return {
      isEligible: false,
      ineligibleReason:
        '고용보험 가입기간이 180일(약 6개월) 미만이에요. 이직일 이전 18개월간 피보험 단위기간이 통산 180일 이상이어야 해요.',
      dailyBenefit: 0,
      totalDays: 0,
      totalBenefit: 0,
    };
  }

  // 1일 급여 계산
  const dailyWage = input.monthlySalary / 30;
  let dailyBenefit = Math.round(dailyWage * LEGAL_STANDARDS.unemploymentBenefit.rate);
  dailyBenefit = Math.min(dailyBenefit, LEGAL_STANDARDS.unemploymentBenefit.dailyMax);
  dailyBenefit = Math.max(dailyBenefit, LEGAL_STANDARDS.unemploymentBenefit.dailyMin);

  // 소정급여일수 결정
  const ageGroup = input.age >= 50 ? 'over50' : 'under50';
  const insuranceYears = input.insuranceMonths / 12;
  let periodKey: string;
  if (insuranceYears < 1) {
    periodKey = 'under1';
  } else if (insuranceYears < 3) {
    periodKey = '1to3';
  } else if (insuranceYears < 5) {
    periodKey = '3to5';
  } else if (insuranceYears < 10) {
    periodKey = '5to10';
  } else {
    periodKey = 'over10';
  }

  const totalDays = BENEFIT_DAYS_TABLE[ageGroup][periodKey];
  const totalBenefit = dailyBenefit * totalDays;

  return {
    isEligible: true,
    dailyBenefit,
    totalDays,
    totalBenefit,
  };
}

/** 숫자를 한국 원화 형식으로 포맷 */
export function formatKRW(amount: number): string {
  return new Intl.NumberFormat('ko-KR').format(amount);
}

/** 재직기간 텍스트 */
export function formatServicePeriod(years: number, months: number): string {
  if (years === 0) return `${months}개월`;
  if (months === 0) return `${years}년`;
  return `${years}년 ${months}개월`;
}
