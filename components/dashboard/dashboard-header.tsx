'use client';

import { User } from '@prisma/client';
import { Calendar, Flame, Target } from 'lucide-react';

interface DashboardHeaderProps {
  user: User;
  streak: number;
}

export function DashboardHeader({ user, streak }: DashboardHeaderProps) {
  const greeting = getGreeting();

  return (
    <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
      <div>
        <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white">
          {greeting}, {user.firstName}!
        </h1>
        <p className="text-slate-600 dark:text-slate-400 mt-1">
          Welcome back to your learning journey
        </p>
      </div>

      <div className="flex gap-4">
        {streak > 0 && (
          <div className="flex items-center gap-2 bg-orange-100 dark:bg-orange-900/30 rounded-lg px-4 py-2">
            <Flame className="w-5 h-5 text-orange-500" />
            <div>
              <p className="text-sm text-slate-600 dark:text-slate-400">Streak</p>
              <p className="text-xl font-bold text-orange-600 dark:text-orange-400">{streak} days</p>
            </div>
          </div>
        )}

        <div className="flex items-center gap-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg px-4 py-2">
          <Calendar className="w-5 h-5 text-blue-500" />
          <div>
            <p className="text-sm text-slate-600 dark:text-slate-400">Today</p>
            <p className="text-xl font-bold text-blue-600 dark:text-blue-400">
              {new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function getGreeting(): string {
  const hour = new Date().getHours();

  if (hour < 12) return '🌅 Good Morning';
  if (hour < 18) return '🌤️ Good Afternoon';
  return '🌙 Good Evening';
}
