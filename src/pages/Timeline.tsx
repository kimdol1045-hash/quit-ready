import { useState, useEffect, useCallback } from 'react';
import { ProgressBar } from '@toss/tds-mobile';
import { Check } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import { TIMELINE_ITEMS } from '../constants/legal';
import { storage } from '../utils/storage';
import '../styles/common.css';
import '../styles/Timeline.css';

type DayGroup = {
  dDay: number;
  label: string;
  items: typeof TIMELINE_ITEMS[number][];
};

function groupByDDay(): DayGroup[] {
  const groups: Record<number, typeof TIMELINE_ITEMS[number][]> = {};
  for (const item of TIMELINE_ITEMS) {
    if (!groups[item.dDay]) groups[item.dDay] = [];
    groups[item.dDay].push(item);
  }

  return Object.entries(groups)
    .sort(([a], [b]) => Number(a) - Number(b))
    .map(([dDay, items]) => {
      const d = Number(dDay);
      let label: string;

      if (d < 0) {
        const weeks = Math.abs(d) / 7;
        label = weeks >= 4 ? `퇴사 ${Math.round(weeks / 4)}달 전` : `퇴사 ${Math.round(weeks)}주 전`;
      } else if (d === 0) {
        label = '퇴사 당일';
      } else {
        if (d >= 30) label = `퇴사 후 ${Math.round(d / 30)}개월`;
        else label = `퇴사 후 ${Math.round(d / 7)}주`;
      }

      return { dDay: d, label, items };
    });
}

export default function Timeline() {
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const totalItems = TIMELINE_ITEMS.length;
  const checkedCount = Object.values(checked).filter(Boolean).length;
  const groups = groupByDDay();

  useEffect(() => {
    storage.getChecklist().then(setChecked);
  }, []);

  const toggleCheck = useCallback((id: string) => {
    setChecked((prev) => {
      const next = { ...prev, [id]: !prev[id] };
      storage.setChecklist(next);
      return next;
    });
  }, []);

  return (
    <div className="page">
      <PageHeader title="퇴사 체크리스트" />

      <div className="tl-progress">
        <div className="tl-progress-top">
          <span className="tl-progress-label">진행률</span>
          <span className="tl-progress-count">{checkedCount} / {totalItems} 완료</span>
        </div>
        <ProgressBar progress={checkedCount / totalItems} size="normal" animate />
      </div>

      <div className="page-content" style={{ paddingTop: 8, paddingBottom: 24 }}>
        {groups.map((group) => (
            <div key={group.dDay} className="tl-group">
              <div className="tl-group-header">
                <span className="tl-group-label">{group.label}</span>
              </div>
              {group.items.map((item) => (
                <button
                  key={item.id}
                  className="tl-item"
                  onClick={() => toggleCheck(item.id)}
                >
                  <div className={`tl-checkbox ${checked[item.id] ? 'tl-checkbox-checked' : ''}`}>
                    {checked[item.id] && <Check size={14} color="#FFFFFF" />}
                  </div>
                  <div className="tl-item-text">
                    <span className={`tl-item-label ${checked[item.id] ? 'tl-item-done' : ''}`}>
                      {item.label}
                    </span>
                    <span className={`tl-item-desc ${checked[item.id] ? 'tl-item-desc-done' : ''}`}>
                      {item.description}
                    </span>
                  </div>
                </button>
              ))}
            </div>
        ))}
      </div>
    </div>
  );
}
