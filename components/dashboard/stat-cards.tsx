'use client';

import { Clock, TrendingUp, BookOpen, Target } from 'lucide-react';

interface StatCardsProps {
  totalTimeStudied: number;
  averageProductivity: number;
  totalTopics: number;
  averageMastery: number;
}

export function StatCards({
  totalTimeStudied,
  averageProductivity,
  totalTopics,
  averageMastery,
}: StatCardsProps) {
  const cards = [
    {
      icon: Clock,
      label: 'Study Time',
      value: formatMinutes(totalTimeStudied),
      subtext: 'This week',
      color: 'blue',
    },
    {
      icon: TrendingUp,
      label: 'Productivity',
      value: `${Math.round(averageProductivity)}%`,
      subtext: 'Average',
      color: 'green',
    },
    {
      icon: BookOpen,
      label: 'Topics',
      value: totalTopics.toString(),
      subtext: 'Learning',
      color: 'purple',
    },
    {
      icon: Target,
      label: 'Mastery',
      value: `${Math.round(averageMastery)}%`,
      subtext: 'Overall',
      color: 'orange',
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map((card) => {
        const Icon = card.icon;
        const colorClasses = {
          blue: 'bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400',
          green: 'bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400',
          purple: 'bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400',
          orange: 'bg-orange-100 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400',
        };

        return (
          <div
            key={card.label}
            className="bg-white dark:bg-slate-800 rounded-lg p-6 border border-slate-200 dark:border-slate-700 hover:shadow-lg dark:hover:shadow-slate-900/50 transition-shadow"
          >
            <div className={`w-12 h-12 rounded-lg flex items-center justify-center mb-4 ${colorClasses[card.color as keyof typeof colorClasses]}`}>
              <Icon className="w-6 h-6" />
            </div>

            <p className="text-sm text-slate-600 dark:text-slate-400 mb-1">{card.label}</p>
            <p className="text-2xl font-bold text-slate-900 dark:text-white mb-1">{card.value}</p>
            <p className="text-xs text-slate-500 dark:text-slate-500">{card.subtext}</p>
          </div>
        );
      })}
    </div>
  );
}

function formatMinutes(seconds: number): string {
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);

  if (hours > 0) {
    return `${hours}h ${minutes % 60}m`;
  }

  return `${minutes}m`;
}
