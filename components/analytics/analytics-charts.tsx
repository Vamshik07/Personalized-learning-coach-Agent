'use client';

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, Cell, PieChart, Pie } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface ChartProps {
  sessionTrendData: { date: string; duration: number; focus: number }[];
  subjectTimeData: { name: string; value: number }[];
  quizTrendData: { attempt: string; score: number; accuracy: number }[];
  COLORS: string[];
}

export function AnalyticsCharts({ sessionTrendData, subjectTimeData, quizTrendData, COLORS }: ChartProps) {
  return (
    <>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Study Session Activity Chart */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-base font-semibold">Study Duration Trend</CardTitle>
          </CardHeader>
          <CardContent>
            {sessionTrendData.length === 0 ? (
              <div className="h-64 flex items-center justify-center text-slate-400 text-sm">
                Log study sessions to populate data.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={sessionTrendData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="date" />
                  <YAxis label={{ value: 'Minutes', angle: -90, position: 'insideLeft' }} />
                  <Tooltip />
                  <Bar dataKey="duration" fill="#3b82f6" radius={[4, 4, 0, 0]} name="Study Time (mins)" />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        {/* Time breakdown by Subject */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base font-semibold">Study Time by Subject</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col items-center justify-center">
            {subjectTimeData.length === 0 ? (
              <div className="h-64 flex items-center justify-center text-slate-400 text-sm">No subject data.</div>
            ) : (
              <>
                <ResponsiveContainer width="100%" height={180}>
                  <PieChart>
                    <Pie data={subjectTimeData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={60}>
                      {subjectTimeData.map((entry, idx) => (
                        <Cell key={`cell-${idx}`} fill={COLORS[idx % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
                <div className="mt-4 flex flex-wrap justify-center gap-4 text-xs">
                  {subjectTimeData.map((entry, idx) => (
                    <div key={entry.name} className="flex items-center gap-1.5">
                      <span className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[idx % COLORS.length] }} />
                      <span className="font-medium text-slate-700 dark:text-slate-300">
                        {entry.name} ({entry.value}m)
                      </span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Quiz attempt trend */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base font-semibold">Quiz Performance Trend</CardTitle>
        </CardHeader>
        <CardContent>
          {quizTrendData.length === 0 ? (
            <div className="h-64 flex items-center justify-center text-slate-400 text-sm">
              No quiz scores registered yet.
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={260}>
              <LineChart data={quizTrendData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="attempt" />
                <YAxis min={0} max={100} />
                <Tooltip />
                <Line type="monotone" dataKey="score" stroke="#10b981" strokeWidth={3} name="Score (%)" />
              </LineChart>
            </ResponsiveContainer>
          )}
        </CardContent>
      </Card>
    </>
  );
}
