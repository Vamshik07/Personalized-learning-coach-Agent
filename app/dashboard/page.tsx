import { getCurrentUser } from '@/lib/db';
import prisma from '@/lib/prisma';
import { DashboardHeader } from '@/components/dashboard/dashboard-header';
import { StatCards } from '@/components/dashboard/stat-cards';
import { WeeklyChart } from '@/components/dashboard/weekly-chart';
import { WeakTopics } from '@/components/dashboard/weak-topics';
import { AIRecommendations } from '@/components/dashboard/ai-recommendations';
import { QuickActions } from '@/components/dashboard/quick-actions';
import { Container } from '@/components/ui/container';

export const revalidate = 60;

export default async function DashboardPage() {
  const user = await getCurrentUser();

  if (!user) {
    return <div>User not found</div>;
  }

  // Fetch dashboard data
  let subjects: any[] = [];
  let recentSessions: any[] = [];
  let weakTopics: any[] = [];
  let recommendations: any[] = [];
  let streak = 0;

  try {
    [subjects, recentSessions, weakTopics, recommendations, streak] = await Promise.all([
      prisma.subject.findMany({
        where: { userId: user.id },
        include: {
          topics: {
            include: {
              progress: {
                where: { userId: user.id },
              },
            },
          },
        },
      }),
      prisma.studySession.findMany({
        where: { userId: user.id },
        orderBy: { startTime: 'desc' },
        take: 7,
      }),
      prisma.topic.findMany({
        where: {
          userId: user.id,
          masteryScore: { lt: 50 },
        },
        orderBy: { masteryScore: 'asc' },
        take: 5,
      }),
      prisma.aIRecommendation.findMany({
        where: { userId: user.id, isActioned: false },
        orderBy: { priority: 'desc' },
        take: 3,
      }),
      calculateStreak(user.id),
    ]);
  } catch (error) {
    console.error('Dashboard data unavailable, showing empty state:', error);
  }

  // Calculate stats
  const totalTimeStudied = recentSessions.reduce((acc, session) => acc + (session.duration || 0), 0);
  const averageProductivity =
    recentSessions.length > 0
      ? recentSessions.reduce((acc: number, s: any) => acc + (s.productivityScore || 0), 0) / recentSessions.length
      : 0;
  const totalTopics = subjects.reduce((acc: number, s: any) => acc + (s.topics?.length || 0), 0);
  const averageMastery = totalTopics > 0
    ? (subjects.reduce((acc: number, s: any) => acc + s.topics.reduce((t: number, tp: any) => t + (tp.masteryScore || 0), 0), 0) / totalTopics)
    : 0;

  return (
    <Container className="py-8">
      <DashboardHeader user={user} streak={streak} />

      <div className="space-y-8 mt-8">
        {/* Stats Cards */}
        <StatCards
          totalTimeStudied={totalTimeStudied}
          averageProductivity={averageProductivity}
          totalTopics={totalTopics}
          averageMastery={averageMastery}
        />

        {/* Main Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Weekly Chart */}
          <div className="lg:col-span-2">
            <WeeklyChart sessions={recentSessions} />
          </div>

          {/* Quick Actions */}
          <QuickActions />
        </div>

        {/* Bottom Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Weak Topics */}
          <WeakTopics topics={weakTopics} />

          {/* AI Recommendations */}
          <AIRecommendations recommendations={recommendations} />
        </div>
      </div>
    </Container>
  );
}

/**
 * Calculate learning streak
 */
async function calculateStreak(userId: string): Promise<number> {
  try {
    const sessions = await prisma.studySession.findMany({
      where: { userId },
      orderBy: { startTime: 'desc' },
      select: { startTime: true },
    });

    if (sessions.length === 0) return 0;

    let streak = 0;
    let currentDate = new Date();
    currentDate.setHours(0, 0, 0, 0);

    for (const session of sessions) {
      const sessionDate = new Date(session.startTime);
      sessionDate.setHours(0, 0, 0, 0);

      const daysDifference = Math.floor(
        (currentDate.getTime() - sessionDate.getTime()) / (1000 * 60 * 60 * 24)
      );

      if (daysDifference === streak) {
        streak++;
      } else if (daysDifference > streak) {
        break;
      }
    }

    return streak;
  } catch (error) {
    console.error('Streak calculation unavailable:', error);
    return 0;
  }
}
