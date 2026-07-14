'use client';

import { BookOpen, Edit3, BarChart3, MessageCircle, Zap } from 'lucide-react';
import Link from 'next/link';

const actions = [
  {
    icon: BookOpen,
    label: 'New Subject',
    href: '/subjects?new=true',
    color: 'blue',
  },
  {
    icon: Edit3,
    label: 'Start Session',
    href: '/study',
    color: 'green',
  },
  {
    icon: Zap,
    label: 'Take Quiz',
    href: '/quiz',
    color: 'purple',
  },
  {
    icon: MessageCircle,
    label: 'Ask AI',
    href: '/tutor',
    color: 'orange',
  },
  {
    icon: BarChart3,
    label: 'View Analytics',
    href: '/analytics',
    color: 'red',
  },
];

export function QuickActions() {
  return (
    <div className="bg-white dark:bg-slate-800 rounded-lg p-6 border border-slate-200 dark:border-slate-700">
      <h2 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">Quick Actions</h2>

      <div className="grid grid-cols-1 gap-3">
        {actions.map((action) => {
          const Icon = action.icon;
          const colorClasses = {
            blue: 'bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 hover:bg-blue-200 dark:hover:bg-blue-900/50',
            green: 'bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 hover:bg-green-200 dark:hover:bg-green-900/50',
            purple:
              'bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 hover:bg-purple-200 dark:hover:bg-purple-900/50',
            orange:
              'bg-orange-100 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400 hover:bg-orange-200 dark:hover:bg-orange-900/50',
            red: 'bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 hover:bg-red-200 dark:hover:bg-red-900/50',
          };

          return (
            <Link
              key={action.label}
              href={action.href}
              className={`flex items-center gap-3 p-3 rounded-lg transition-colors ${colorClasses[action.color as keyof typeof colorClasses]}`}
            >
              <Icon className="w-5 h-5 flex-shrink-0" />
              <span className="font-medium text-sm">{action.label}</span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
