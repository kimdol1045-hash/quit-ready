import { useState } from 'react';
import { Tab, Stepper, StepperRow } from '@toss/tds-mobile';
import { Lightbulb, ChevronRight } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import { INSURANCE_INFO } from '../constants/legal';
import { openExternalURL } from '../utils/openURL';
import '../styles/common.css';
import '../styles/Insurance.css';

type InsuranceKey = keyof typeof INSURANCE_INFO;

const TAB_KEYS: InsuranceKey[] = ['nationalPension', 'healthInsurance', 'employmentInsurance', 'industrialAccident'];
const TAB_LABELS = ['국민연금', '건강보험', '고용보험', '산재보험'];

const INSURANCE_LINKS: Record<InsuranceKey, { icon: string; title: string; url: string }[]> = {
  nationalPension: [
    { icon: '🏛️', title: '국민연금공단', url: 'https://www.nps.or.kr' },
    { icon: '💡', title: '실업 크레딧 신청 안내', url: 'https://www.nps.or.kr/jsppage/info/easy/easy_04_01.jsp' },
  ],
  healthInsurance: [
    { icon: '🏥', title: '국민건강보험공단', url: 'https://www.nhis.or.kr' },
    { icon: '📋', title: '임의계속가입 안내', url: 'https://www.nhis.or.kr/nhis/policy/wbhada07400m01.do' },
  ],
  employmentInsurance: [
    { icon: '💼', title: '고용보험 홈페이지', url: 'https://www.ei.go.kr' },
    { icon: '🌐', title: '워크넷 구직등록', url: 'https://www.work.go.kr' },
  ],
  industrialAccident: [
    { icon: '⛑️', title: '근로복지공단', url: 'https://www.comwel.or.kr' },
  ],
};

export default function Insurance() {
  const [activeIndex, setActiveIndex] = useState(0);
  const activeTab = TAB_KEYS[activeIndex];
  const info = INSURANCE_INFO[activeTab];
  const links = INSURANCE_LINKS[activeTab];

  return (
    <div className="page">
      <PageHeader title="4대보험 가이드" />

      <Tab size="small" onChange={(index) => setActiveIndex(index)}>
        {TAB_LABELS.map((label, i) => (
          <Tab.Item key={label} selected={activeIndex === i}>
            {label}
          </Tab.Item>
        ))}
      </Tab>

      <div className="page-content" style={{ display: 'flex', flexDirection: 'column', gap: 20, paddingTop: 20 }}>
        <div className="ins-deadline-card">
          <div className="ins-deadline-icon">
            <span style={{ fontSize: 20 }}>{info.icon}</span>
          </div>
          <div className="ins-deadline-text">
            <span className="badge badge-blue" style={{ fontSize: 11 }}>상실신고 기한</span>
            <span className="ins-deadline-value">{info.deadline}</span>
          </div>
        </div>

        <h3 style={{ fontSize: 16, fontWeight: 700, color: '#191F28' }}>퇴사 후 처리 절차</h3>

        <Stepper key={activeTab} play delay={0.1} staggerDelay={0.1}>
          {info.actions.map((action, i) => (
            <StepperRow
              key={i}
              left={<StepperRow.NumberIcon number={(i + 1) as 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9} />}
              center={<StepperRow.Texts type="A" title={action} />}
              hideLine={i === info.actions.length - 1}
            />
          ))}
        </Stepper>

        <div className="ins-tip-box">
          <div className="ins-tip-header">
            <Lightbulb size={16} color="#F57D13" />
            <span className="ins-tip-label">알아두면 좋아요</span>
          </div>
          {info.tips.map((tip, i) => (
            <p key={i} className="ins-tip-text">{tip}</p>
          ))}
        </div>

        {links.length > 0 && (
          <div>
            <h4 style={{ fontSize: 14, fontWeight: 600, color: '#6B7684', padding: '0 4px', marginBottom: 4 }}>관련 사이트</h4>
            {links.map((link) => (
              <button
                key={link.url}
                className="ins-link-item"
                onClick={() => openExternalURL(link.url)}
              >
                <span style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span style={{ fontSize: 18 }}>{link.icon}</span>
                  <span className="ins-link-text">{link.title}</span>
                </span>
                <ChevronRight size={18} color="#8B95A1" />
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
