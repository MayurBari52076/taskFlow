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
import { useTheme } from '../../context/ThemeContext.jsx';
import SkeletonList from '../ui/Skeleton.jsx';

ChartJS.register(ArcElement, BarElement, CategoryScale, LinearScale, Tooltip, Legend);

// tone -> CSS variable (see .stat-num[data-tone] in dashboard.css)
const STAT_CARDS = [
  { key: 'total', label: 'Total Tasks', tone: 'accent' },
  { key: 'completed', label: 'Completed', tone: 'ok' },
  { key: 'active', label: 'Active', tone: 'warn' },
  { key: 'pending', label: 'Pending', tone: 'info' },
  { key: 'teamTasks', label: 'Team Tasks', tone: 'accent' },
  { key: 'completionRate', label: 'Completion Rate', tone: 'ok', suffix: '%' },
];

// Canvas can't use var(); read the resolved token values from <html> at render time.
// ThemeContext writes the new theme to the DOM synchronously, so these are always current.
function readChartTheme() {
  const s = getComputedStyle(document.documentElement);
  const g = (name) => s.getPropertyValue(name).trim();
  return {
    ink: g('--ink'), dim: g('--dim'), line: g('--line'), surface: g('--surface'),
    ok: g('--ok'), warn: g('--warn'), bad: g('--bad'), info: g('--info'),
    font: g('--font-mono'),
  };
}

export default function AnalyticsSummary() {
  const [data, setData] = useState(null);
  // Subscribing to the theme context makes the charts re-render (and re-read tokens) on change.
  const { theme, mono, reduceMotion } = useTheme();

  useEffect(() => {
    analyticsService.getSummary().then(setData);
  }, []);

  if (!data) return <SkeletonList label="Loading analytics..." rows={2} />;

  const c = readChartTheme();
  const font = { family: c.font, size: 12, weight: '700' };

  const tooltip = {
    titleFont: font,
    bodyFont: font,
    backgroundColor: c.surface,
    titleColor: c.ink,
    bodyColor: c.ink,
    borderColor: c.line,
    borderWidth: 2,
    cornerRadius: 0,
    padding: 10,
    displayColors: true,
  };
  const legendLabels = { color: c.ink, font, boxWidth: 14, boxHeight: 14, padding: 14, useBorderRadius: false };
  const animation = reduceMotion ? false : { duration: 350 };

  const pieData = {
    labels: ['Pending', 'Active', 'Completed'],
    datasets: [
      {
        data: [data.byStatus.pending, data.byStatus.active, data.byStatus.completed],
        backgroundColor: [c.info, c.warn, c.ok],
        borderColor: c.line,
        borderWidth: 3,
      },
    ],
  };

  const barData = {
    labels: ['Low', 'Medium', 'High'],
    datasets: [
      {
        label: 'Tasks by priority',
        data: [data.byPriority.low, data.byPriority.medium, data.byPriority.high],
        backgroundColor: [c.ok, c.warn, c.bad],
        borderColor: c.line,
        borderWidth: 3,
        borderRadius: 0,
      },
    ],
  };

  return (
    <div data-chart-theme={`${theme}-${mono}`}>
      <div className="stat-grid">
        {STAT_CARDS.map((card) => (
          <div key={card.key} className="stat-card">
            <div className="stat-num" data-tone={card.tone}>
              {data[card.key]}
              {card.suffix || ''}
            </div>
            <div className="stat-label">{card.label}</div>
          </div>
        ))}
      </div>

      <div className="chart-grid">
        <div className="chart-card">
          <h4 className="chart-title">Tasks by Status</h4>
          <Pie
            role="img"
            aria-label="Pie chart of tasks by status"
            data={pieData}
            options={{ animation, plugins: { tooltip, legend: { position: 'bottom', labels: legendLabels } } }}
          />
        </div>
        <div className="chart-card">
          <h4 className="chart-title">Tasks by Priority</h4>
          <Bar
            role="img"
            aria-label="Bar chart of tasks by priority"
            data={barData}
            options={{
              animation,
              plugins: { tooltip, legend: { display: false } },
              scales: {
                x: { ticks: { color: c.ink, font }, grid: { display: false }, border: { color: c.line, width: 3 } },
                y: {
                  beginAtZero: true,
                  ticks: { stepSize: 1, color: c.ink, font },
                  grid: { color: c.dim, lineWidth: 1 },
                  border: { color: c.line, width: 3 },
                },
              },
            }}
          />
        </div>
      </div>
    </div>
  );
}
