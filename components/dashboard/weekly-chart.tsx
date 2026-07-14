'use client';

import { StudySession } from '@prisma/client';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Area,
  AreaChart,
} from 'recharts';

interface WeeklyChartProps {
  sessions: StudySession[];
}

export function WeeklyChart({ sessions }: WeeklyChartProps) {
  // Group sessions by day
  const data = generateChartData(sessions);

  return (
    <div className="bg-white dark:bg-slate-800 rounded-lg p-6 border border-slate-200 dark:border-slate-700">
      <div className="mb-6">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Weekly Activity</h2>
        <p className="text-sm text-slate-600 dark:text-slate-400">Study time per day</p>
      </div>

      <ResponsiveContainer width="100%" height={300}>
        <AreaChart data={data}>
          <defs>
            <linearGradient id="colorDuration" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#3B82F6" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
          <XAxis dataKey="day" stroke="#64748b" style={{ fontSize: '12px' }} />
          <YAxis stroke="#64748b" style={{ fontSize: '12px' }} />
          <Tooltip
            contentStyle={{
              backgroundColor: '#1e293b',
              border: '1px solid #475569',
              borderRadius: '8px',
              color: '#f1f5f9',
            }}
            formatter={(value) => [`${value} min`, 'Study Time']}
          />
          <Area
            type="monotone"
            dataKey="duration"
            stroke="#3B82F6"
            fillOpacity={1}
            fill="url(#colorDuration)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

function generateChartData(sessions: StudySession[]) {
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const data: { day: string; duration: number }[] = [];

  // Get last 7 days
  const today = new Date();
  for (let i = 6; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    date.setHours(0, 0, 0, 0);

    const dayName = days[date.getDay()];
    const dayEnd = new Date(date);
    dayEnd.setDate(dayEnd.getDate() + 1);

    const dayMinutes =
      sessions
        .filter(
          (s) =>
            new Date(s.startTime) >= date && new Date(s.startTime) < dayEnd
        )
        .reduce((acc, s) => acc + Math.floor(s.duration / 60), 0) || 0;

    data.push({ day: dayName, duration: dayMinutes });
  }

  return data;
}
