import { useEffect, useState } from 'react';
import { Pie, Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  ArcElement,
  BarElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend,
} from 'chart.js';
import { analyticsService } from '../../services/analyticsService.js';

ChartJS.register(ArcElement, BarElement, CategoryScale, LinearScale, Tooltip, Legend);

const STAT_CARDS = [
  { key: 'total', label: 'Total Tasks', color: '#6366f1' },
  { key: 'completed', label: 'Completed', color: '#10b981' },
  { key: 'active', label: 'Active', color: '#f59e0b' },
  { key: 'pending', label: 'Pending', color: '#94a3b8' },
  { key: 'teamTasks', label: 'Team Tasks', color: '#8b5cf6' },
  { key: 'completionRate', label: 'Completion Rate', color: '#10b981', suffix: '%' },
];

export default function AnalyticsSummary() {
  const [data, setData] = useState(null);

  useEffect(() => {
    analyticsService.getSummary().then(setData);
  }, []);

  if (!data) return <p style={{ color: '#94a3b8' }}>Loading analytics...</p>;

  const pieData = {
    labels: ['Pending', 'Active', 'Completed'],
    datasets: [
      {
        data: [data.byStatus.pending, data.byStatus.active, data.byStatus.completed],
        backgroundColor: ['#94a3b8', '#f59e0b', '#10b981'],
        borderWidth: 0,
      },
    ],
  };

  const barData = {
    labels: ['Low', 'Medium', 'High'],
    datasets: [
      {
        label: 'Tasks by priority',
        data: [data.byPriority.low, data.byPriority.medium, data.byPriority.high],
        backgroundColor: ['#10b981', '#f59e0b', '#ef4444'],
        borderRadius: 6,
      },
    ],
  };

  return (
    <div>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))',
          gap: '0.75rem',
          marginBottom: '1.5rem',
        }}
      >
        {STAT_CARDS.map((card) => (
          <div
            key={card.key}
            style={{
              background: '#fff',
              borderRadius: 'var(--radius-md)',
              boxShadow: 'var(--shadow-card)',
              padding: '0.9rem',
              textAlign: 'center',
            }}
          >
            <div style={{ fontSize: '1.4rem', fontWeight: 700, color: card.color }}>
              {data[card.key]}
              {card.suffix || ''}
            </div>
            <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: 2 }}>{card.label}</div>
          </div>
        ))}
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '1rem',
        }}
      >
        <div style={{ background: '#fff', borderRadius: 'var(--radius-md)', boxShadow: 'var(--shadow-card)', padding: '1rem' }}>
          <h4 style={{ fontSize: '0.85rem', marginBottom: '0.75rem', color: '#64748b' }}>Tasks by Status</h4>
          <Pie data={pieData} options={{ plugins: { legend: { position: 'bottom', labels: { boxWidth: 10, font: { size: 11 } } } } }} />
        </div>
        <div style={{ background: '#fff', borderRadius: 'var(--radius-md)', boxShadow: 'var(--shadow-card)', padding: '1rem' }}>
          <h4 style={{ fontSize: '0.85rem', marginBottom: '0.75rem', color: '#64748b' }}>Tasks by Priority</h4>
          <Bar
            data={barData}
            options={{
              plugins: { legend: { display: false } },
              scales: { y: { beginAtZero: true, ticks: { stepSize: 1 } } },
            }}
          />
        </div>
      </div>
    </div>
  );
}
