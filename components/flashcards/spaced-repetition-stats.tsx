'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line } from 'recharts';

interface StudySessionStats {
  date: string;
  reviewed: number;
  mastered: number;
  learned: number;
}

interface SpacedRepetitionStatsProps {
  weeklyStats: StudySessionStats[];
  totalReviewed: number;
  consistencyDays: number;
  averageAccuracy: number;
}

export function SpacedRepetitionStats({
  weeklyStats,
  totalReviewed,
  consistencyDays,
  averageAccuracy,
}: SpacedRepetitionStatsProps) {
  return (
    <div className="space-y-6">
      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm text-slate-600 dark:text-slate-400">
              Total Reviewed
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-slate-900 dark:text-white">
              {totalReviewed}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm text-slate-600 dark:text-slate-400">
              Study Streak
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-blue-600 dark:text-blue-400">
              {consistencyDays}
            </p>
            <p className="text-xs text-slate-500 mt-1">days</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm text-slate-600 dark:text-slate-400">
              Average Accuracy
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-green-600 dark:text-green-400">
              {Math.round(averageAccuracy)}%
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm text-slate-600 dark:text-slate-400">
              Algorithm
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-lg font-bold text-slate-900 dark:text-white">
              SM-2
            </p>
            <p className="text-xs text-slate-500 mt-1">SuperMemo 2</p>
          </CardContent>
        </Card>
      </div>

      {/* Weekly Review Chart */}
      {weeklyStats.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Weekly Review Activity</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={weeklyStats}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="reviewed" fill="#3b82f6" name="Reviewed" />
                <Bar dataKey="mastered" fill="#10b981" name="Mastered" />
                <Bar dataKey="learned" fill="#f59e0b" name="Learning" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
