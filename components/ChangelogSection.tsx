'use client';

import { ChangelogItem } from '@/lib/types';
import { ChangelogCard } from './ChangelogCard';

interface ChangelogSectionProps {
  title: string;
  items: ChangelogItem[];
  highlighted?: string;
  isLoading?: boolean;
  view?: 'grid' | 'list';
}

export function ChangelogSection({
  title,
  items,
  highlighted,
  isLoading = false,
  view = 'grid',
}: ChangelogSectionProps) {
  if (isLoading) {
    return (
      <div className="space-y-4">
        <h2 className="text-2xl font-bold text-slate-900">{title}</h2>
        <div className={view === 'grid' ? 'grid gap-4 sm:grid-cols-2 lg:grid-cols-3' : 'space-y-0'}>
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-32 bg-slate-100 rounded-lg animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="space-y-4">
        <h2 className="text-2xl font-bold text-slate-900">{title}</h2>
        <div className="text-center py-8 text-slate-500">No updates found</div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <h2 className="text-2xl font-bold text-slate-900">{title}</h2>
        <span className="inline-block px-2.5 py-1 text-sm font-medium text-slate-600 bg-slate-100 rounded-full">
          {items.length}
        </span>
      </div>

      {view === 'grid' ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <ChangelogCard key={item.id} item={item} highlighted={highlighted} view="grid" />
          ))}
        </div>
      ) : (
        <div className="rounded-lg border border-slate-200 bg-white px-3 divide-y divide-slate-100">
          {items.map((item) => (
            <ChangelogCard key={item.id} item={item} highlighted={highlighted} view="list" />
          ))}
        </div>
      )}
    </div>
  );
}
