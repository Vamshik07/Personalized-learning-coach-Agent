import { getCurrentUser } from '@/lib/db';
import prisma from '@/lib/prisma';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Container } from '@/components/ui/container';
import { Clock, BrainCircuit, Target, CheckCircle2 } from 'lucide-react';
import { AnalyticsCharts } from '@/components/analytics/analytics-charts';

export default async function AnalyticsPage() {
  const user = await getCurrentUser();

  if (!user) {
    return <div className="p-8 text-center text-red-500">Unauthorized</div>;
  }

  // Fetch user data
  const [sessions, quizAttempts, subjects] = await Promise.all([
    prisma.studySession.findMany({
      where: { userId: user.id },
      orderBy: { startTime: 'asc' },
    }),
    prisma.quizAttempt.findMany({
      where: { userId: user.id },
      orderBy: { startedAt: 'asc' },
    }),
    prisma.subject.findMany({
      where: { userId: user.id },
      include: {
        topics: true,
      },
    }),
  ]);

  // Calculations
  const totalStudyTime = sessions.reduce((acc, s) => acc + (s.duration || 0), 0);
  const avgFocus = sessions.length > 0 ? sessions.reduce((acc, s) => acc + (s.focusScore || 0), 0) / sessions.length : 0;
  const avgProductivity = sessions.length > 0 ? sessions.reduce((acc, s) => acc + (s.productivityScore || 0), 0) / sessions.length : 0;
  const totalQuizzesTaken = quizAttempts.length;
  const averageQuizScore = quizAttempts.length > 0 ? quizAttempts.reduce((acc, q) => acc + (q.scorePercentage || 0), 0) / quizAttempts.length : 0;

  // Study time by subject
  const subjectTimeMap: Record<string, number> = {};
  sessions.forEach(s => {
    const subjectName = subjects.find(sub => sub.id === s.subjectId)?.name || 'Other';
    subjectTimeMap[subjectName] = (subjectTimeMap[subjectName] || 0) + Math.round(s.duration / 60); // in minutes
  });

  const subjectTimeData = Object.entries(subjectTimeMap).map(([name, value]) => ({
    name,
    value,
  }));

  // Study time trend (last 7 entries)
  const sessionTrendData = sessions.slice(-7).map(s => ({
    date: new Date(s.startTime).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
    duration: Math.round(s.duration / 60), // in minutes
    focus: s.focusScore,
  }));

  // Quiz score trend
  const quizTrendData = quizAttempts.slice(-7).map((q, idx) => ({
    attempt: `Quiz ${idx + 1}`,
    score: q.scorePercentage,
    accuracy: q.accuracy,
  }));

  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ec4899', '#8b5cf6', '#06b6d4'];

  return (
    <Container className="py-8 space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Learning Analytics</h1>
        <p className="text-slate-600 dark:text-slate-400 mt-1">
          Detailed metrics showing your focus trends, study session duration, and quiz results.
        </p>
      </div>

      {/* KPI Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="flex items-center p-4">
          <div className="p-3 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-xl mr-4">
            <Clock className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-medium">Study Duration</p>
            <p className="text-xl font-bold text-slate-900 dark:text-white">
              {Math.round(totalStudyTime / 60)} <span className="text-xs font-normal text-slate-500">mins</span>
            </p>
          </div>
        </Card>

        <Card className="flex items-center p-4">
          <div className="p-3 bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 rounded-xl mr-4">
            <BrainCircuit className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-medium">Average Focus</p>
            <p className="text-xl font-bold text-slate-900 dark:text-white">{Math.round(avgFocus)}%</p>
          </div>
        </Card>

        <Card className="flex items-center p-4">
          <div className="p-3 bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400 rounded-xl mr-4">
            <Target className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-medium">Average Accuracy</p>
            <p className="text-xl font-bold text-slate-900 dark:text-white">{Math.round(averageQuizScore)}%</p>
          </div>
        </Card>

        <Card className="flex items-center p-4">
          <div className="p-3 bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 rounded-xl mr-4">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-medium">Quizzes Completed</p>
            <p className="text-xl font-bold text-slate-900 dark:text-white">{totalQuizzesTaken}</p>
          </div>
        </Card>
      </div>

      {/* Render Recharts Visualizations in Client Boundary */}
      <AnalyticsCharts
        sessionTrendData={sessionTrendData}
        subjectTimeData={subjectTimeData}
        quizTrendData={quizTrendData}
        COLORS={COLORS}
      />
    </Container>
  );
}
