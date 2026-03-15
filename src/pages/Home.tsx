import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { ProgressBar } from '@toss/tds-mobile';
import { ChevronRight } from 'lucide-react';
import { storage } from '../utils/storage';
import { TIMELINE_ITEMS } from '../constants/legal';
import '../styles/Home.css';

const MENU_ITEMS = [
  { path: '/severance', icon: '💰', bg: '#EFF6FF', title: '퇴직금 계산기', desc: '내 퇴직금은 얼마일까요?' },
  { path: '/unemployment', icon: '📋', bg: '#E8FAF0', title: '실업급여 진단', desc: '실업급여를 받을 수 있을까요?' },
  { path: '/insurance', icon: '🏥', bg: '#FFF3E0', title: '4대보험 가이드', desc: '퇴사 후 보험은 어떻게 되나요?' },
  { path: '/timeline', icon: '✅', bg: '#F3E8FF', title: '퇴사 체크리스트', desc: '놓치면 안 되는 것들' },
] as const;

function getDday(quitDate: string): number {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(quitDate + 'T00:00:00');
  return Math.ceil((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
}

function getDdayText(dday: number): string {
  if (dday > 0) return `D-${dday}`;
  if (dday === 0) return 'D-Day';
  return `D+${Math.abs(dday)}`;
}

function getDdayMessage(dday: number): string {
  if (dday > 30) return '아직 시간이 있어요. 차근차근 준비해 보세요';
  if (dday > 14) return '슬슬 준비를 시작할 때예요';
  if (dday > 7) return '중요한 준비들을 마무리할 때예요';
  if (dday > 0) return '마지막 점검을 꼼꼼히 해주세요';
  if (dday === 0) return '오늘이 퇴사일이에요. 화이팅!';
  if (dday > -14) return '퇴사 후 처리할 것들을 확인하세요';
  return '퇴사 후 처리는 잘 진행되고 있나요?';
}

export default function Home() {
  const navigate = useNavigate();
  const [quitDate, setQuitDate] = useState('');
  const [checkedCount, setCheckedCount] = useState(0);
  const dateRef = useRef<HTMLInputElement>(null);
  const totalItems = TIMELINE_ITEMS.length;

  useEffect(() => {
    storage.getQuitDate().then((d) => { if (d) setQuitDate(d); });
    storage.getChecklist().then((data) => {
      setCheckedCount(Object.values(data).filter(Boolean).length);
    });
  }, []);

  const hasQuitDate = !!quitDate;
  const dday = hasQuitDate ? getDday(quitDate) : null;

  function handleDateChange(date: string) {
    setQuitDate(date);
    storage.setQuitDate(date);
  }

  return (
    <div className="page">
      <div className="home-top">
        {hasQuitDate && dday !== null ? (
          <>
            <span className="home-dday-badge">
              <span className="home-dday-text">{getDdayText(dday)}</span>
            </span>
            <h1 className="home-greeting">
              퇴사까지 {dday > 0 ? `${dday}일 남았어요` : dday === 0 ? '오늘이에요' : `${Math.abs(dday)}일 지났어요`}
            </h1>
            <p className="home-sub">{getDdayMessage(dday)}</p>
          </>
        ) : (
          <>
            <h1 className="home-greeting">퇴사를 준비하고 계시군요</h1>
            <p className="home-sub">필요한 것들을 하나씩 확인해 보세요</p>
          </>
        )}
      </div>

      {checkedCount > 0 && (
        <button className="home-progress" onClick={() => navigate('/timeline')}>
          <div className="home-progress-info">
            <span className="home-progress-label">체크리스트 진행률</span>
            <span className="home-progress-count">{checkedCount}/{totalItems}</span>
          </div>
          <ProgressBar progress={checkedCount / totalItems} size="light" animate />
        </button>
      )}

      <div className="home-date-section">
        <input
          ref={dateRef}
          type="date"
          className="home-date-hidden"
          value={quitDate}
          onChange={(e) => handleDateChange(e.target.value)}
        />
        {!hasQuitDate ? (
          <button className="home-date-prompt" onClick={() => dateRef.current?.showPicker()}>
            <span className="home-date-prompt-icon">📅</span>
            <div className="home-date-prompt-text">
              <span className="home-date-prompt-title">퇴사 예정일을 설정해 보세요</span>
              <span className="home-date-prompt-desc">퇴사까지 남은 날을 확인할 수 있어요</span>
            </div>
            <ChevronRight size={18} color="#8B95A1" />
          </button>
        ) : (
          <button className="home-date-change" onClick={() => dateRef.current?.showPicker()}>
            <span className="home-date-change-text">📅 {quitDate.replace(/-/g, '. ')}</span>
            <span className="home-date-change-btn">변경</span>
          </button>
        )}
      </div>

      <div className="home-cards">
        {MENU_ITEMS.map((item) => (
          <button
            key={item.path}
            className="home-card"
            onClick={() => navigate(item.path)}
          >
            <div className="home-card-icon" style={{ background: item.bg }}>
              <span>{item.icon}</span>
            </div>
            <div className="home-card-text">
              <span className="home-card-title">{item.title}</span>
              <span className="home-card-desc">{item.desc}</span>
            </div>
            <ChevronRight size={18} color="#8B95A1" />
          </button>
        ))}
      </div>
    </div>
  );
}
