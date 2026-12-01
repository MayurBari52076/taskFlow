import { FiSmile } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext.jsx';
import AnalyticsSummary from '../components/tasks/AnalyticsSummary.jsx';
import '../styles/dashboard.css';

export default function Dashboard() {
  const { user } = useAuth();

  return (
    <div className="dash-page">
      <header className="page-head">
        <div>
          <h1 className="dash-title">
            Welcome, {user?.name} <FiSmile className="dash-title__icon" aria-hidden="true" />
          </h1>
          <p className="eyebrow dash-email">{user?.email}</p>
        </div>
      </header>

      <AnalyticsSummary />
    </div>
  );
}
