'use client';

import { AlertCircle } from 'lucide-react';

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center py-12 text-center">
      <div className="mb-4 inline-flex items-center justify-center w-16 h-16 bg-slate-100 dark:bg-slate-800 rounded-lg">
        <AlertCircle className="w-8 h-8 text-slate-400 dark:text-slate-600" />
      </div>

      <h2 className="text-xl font-semibold text-slate-900 dark:text-white mb-2">
        {title}
      </h2>

      <p className="text-slate-600 dark:text-slate-400 max-w-sm mb-6">
        {description}
      </p>

      {action}
    </div>
  );
}
