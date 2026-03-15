import { useNavigate } from 'react-router-dom';
import { ChevronLeft } from 'lucide-react';
import '../styles/PageHeader.css';

interface PageHeaderProps {
  title: string;
}

export default function PageHeader({ title }: PageHeaderProps) {
  const navigate = useNavigate();
  const isToss = navigator.userAgent.includes('TossApp');
  if (isToss) return null;

  return (
    <div className="page-header">
      <button className="page-header-back" onClick={() => navigate(-1)}>
        <ChevronLeft size={24} color="#191F28" />
      </button>
      <h1 className="page-header-title">{title}</h1>
      <div style={{ width: 32 }} />
    </div>
  );
}
