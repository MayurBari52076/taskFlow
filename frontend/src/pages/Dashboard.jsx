import { FiSmile } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext.jsx';
import AnalyticsSummary from '../components/tasks/AnalyticsSummary.jsx';

export default function Dashboard() {
  const { user } = useAuth();

  return (
    <div className="container" style={{ paddingTop: '2rem', paddingBottom: '2rem' }}>
      <h1 style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        Welcome, {user?.name} <FiSmile color="var(--color-warning)" />
      </h1>
      <p style={{ color: 'var(--color-text-secondary)', marginBottom: '1.5rem' }}>{user?.email}</p>

      <AnalyticsSummary />
    </div>
  );
}