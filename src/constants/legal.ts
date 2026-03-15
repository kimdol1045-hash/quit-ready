/** 2026년 법정 기준값 */
export const LEGAL_STANDARDS = {
  year: 2026,
  minimumWage: 10_320,
  unemploymentBenefit: {
    rate: 0.6,
    dailyMax: 68_100,
    dailyMin: 66_048,
    waitingDays: 7,
  },
  severancePay: {
    daysPerYear: 30,
    paymentDeadlineDays: 14,
    lateInterestRate: 0.2,
  },
} as const;

/** 실업급여 소정급여일수 (고용보험법 제50조) */
export const BENEFIT_DAYS_TABLE: Record<string, Record<string, number>> = {
  under50: {
    'under1': 120,
    '1to3': 150,
    '3to5': 180,
    '5to10': 210,
    'over10': 240,
  },
  over50: {
    'under1': 120,
    '1to3': 180,
    '3to5': 210,
    '5to10': 240,
    'over10': 270,
  },
};

/** 퇴사 사유별 실업급여 수급 가능 여부 */
export const RESIGNATION_REASONS = [
  { id: 'layoff', label: '권고사직 / 정리해고', eligible: true },
  { id: 'contract_end', label: '계약기간 만료', eligible: true },
  { id: 'company_fault', label: '회사 귀책사유 (임금체불, 근로조건 변경 등)', eligible: true },
  { id: 'voluntary', label: '자발적 퇴사', eligible: false },
  { id: 'other', label: '기타', eligible: false },
] as const;

/** 4대보험 정보 */
export const INSURANCE_INFO = {
  nationalPension: {
    name: '국민연금',
    icon: '🏛️',
    deadline: '퇴사일 다음달 15일까지',
    actions: [
      '사업주가 상실신고를 진행해요',
      '지역가입자로 자동 전환돼요',
      '임의계속가입을 선택할 수 있어요',
      '실업 크레딧으로 보험료 75% 지원받을 수 있어요 (구직급여 수급 시, 최대 12개월)',
    ],
    tips: [
      '퇴사일이 1일이면 해당 월 보험료가 부과되지 않아요',
      '퇴사일이 2일 이후면 해당 월 1개월분 보험료가 부과돼요',
      '임의계속가입 시 직장 보험료 수준으로 유지할 수 있어요',
    ],
  },
  healthInsurance: {
    name: '건강보험',
    icon: '🏥',
    deadline: '퇴사일로부터 14일 이내',
    actions: [
      '사업주가 상실신고를 진행해요',
      '지역가입자 전환, 피부양자 등록, 임의계속가입 중 선택해요',
      '퇴직 정산으로 추가 납부 또는 환급이 발생할 수 있어요',
    ],
    tips: [
      '피부양자 등록 시 보험료 0원 (소득/재산 요건 충족 필요)',
      '임의계속가입은 퇴직일로부터 60일 이내 신청해야 해요',
      '임의계속가입 시 최대 36개월간 직장 보험료 유지 가능해요',
    ],
  },
  employmentInsurance: {
    name: '고용보험',
    icon: '💼',
    deadline: '퇴사일 다음달 15일까지',
    actions: [
      '사업주가 피보험자격 상실신고를 진행해요',
      '실업급여 신청 시 자동으로 처리돼요',
      '이직확인서를 꼭 발급받으세요',
    ],
    tips: [
      '실업급여 신청은 퇴사 후 빠르게 진행하는 게 좋아요',
      '고용센터 방문 전 워크넷 구직등록을 먼저 해주세요',
    ],
  },
  industrialAccident: {
    name: '산재보험',
    icon: '⛑️',
    deadline: '퇴사일 다음달 15일까지',
    actions: [
      '사업주가 전액 부담하므로 별도 조치가 필요 없어요',
      '퇴사 후 업무상 질병이 발견되면 산재 신청이 가능해요',
    ],
    tips: [
      '퇴사 후에도 업무 관련 질병은 산재 인정을 받을 수 있어요',
    ],
  },
} as const;

/** 퇴사 타임라인 체크리스트 항목 */
export const TIMELINE_ITEMS = [
  { id: 'notify', dDay: -28, label: '퇴직 의사 전달', description: '민법 제660조: 해지통고 후 1개월 경과 시 효력이 발생해요' },
  { id: 'annual_leave', dDay: -28, label: '잔여 연차 확인 및 사용 계획', description: '미사용 연차는 수당으로 정산받을 수 있어요' },
  { id: 'handover', dDay: -14, label: '업무 인수인계 문서 작성', description: '후임자가 없더라도 문서로 남겨두세요' },
  { id: 'assets', dDay: -14, label: '회사 자산 반납 목록 확인', description: '노트북, 사원증, 법인카드 등' },
  { id: 'certificate', dDay: -14, label: '경력/재직증명서 발급 요청', description: '퇴사 전에 미리 발급받아 두세요' },
  { id: 'backup', dDay: -7, label: '개인 데이터 백업', description: '업무용 메일, 개인 파일 등을 백업해요' },
  { id: 'severance_check', dDay: -7, label: '퇴직금 지급 일정 확인', description: '인사팀에 퇴직금 지급 시기를 확인하세요' },
  { id: 'health_decision', dDay: -7, label: '건강보험 임의계속가입 여부 결정', description: '지역가입자 전환과 비교해보세요' },
  { id: 'return', dDay: 0, label: '사원증/장비 반납', description: '모든 회사 자산을 반납해요' },
  { id: 'confirm_pay', dDay: 0, label: '퇴직금/마지막 급여 정산 확인', description: '급여명세서를 꼼꼼히 확인하세요' },
  { id: 'separation_cert', dDay: 0, label: '이직확인서 발급 요청', description: '실업급여 신청에 필요해요' },
  { id: 'unemployment', dDay: 7, label: '실업급여 신청', description: '고용센터 방문 전 워크넷 구직등록 필요' },
  { id: 'health_change', dDay: 7, label: '건강보험 자격 변동 처리', description: '지역가입자 전환 또는 피부양자 등록' },
  { id: 'severance_deposit', dDay: 14, label: '퇴직금 입금 확인', description: '14일 이내 미지급 시 지연이자 연 20% 청구 가능' },
  { id: 'pension_check', dDay: 14, label: '국민연금 자격 변동 확인', description: '지역가입자 전환 여부를 확인하세요' },
  { id: 'tax_receipt', dDay: 30, label: '원천징수영수증 수령', description: '연말정산 및 종합소득세 신고에 필요해요' },
  { id: 'new_job_insurance', dDay: 30, label: '이직 시 새 직장 4대보험 취득 확인', description: '새 직장에서 취득신고가 완료되었는지 확인하세요' },
] as const;
