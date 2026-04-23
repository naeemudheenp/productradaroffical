'use client';

import { ChangelogItem } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

interface ChangelogCardProps {
  item: ChangelogItem;
  highlighted?: string;
  view?: 'grid' | 'list';
}

const sourceConfig: Record<string, { label: string; color: string }> = {
  intercom: { label: 'Intercom', color: 'bg-blue-100 text-blue-800' },
  zendesk: { label: 'Zendesk', color: 'bg-purple-100 text-purple-800' },
  freshdesk: { label: 'Freshdesk', color: 'bg-emerald-100 text-emerald-800' },
};

function highlight(text: string, query: string) {
  if (!query) return text;
  const parts = text.split(new RegExp(`(${query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi'));
  return parts.map((part, i) =>
    part.toLowerCase() === query.toLowerCase()
      ? <mark key={i} className="bg-yellow-200 text-yellow-900 rounded px-0.5">{part}</mark>
      : part
  );
}

export function ChangelogCard({ item, highlighted, view = 'grid' }: ChangelogCardProps) {
  const formattedDate = item.date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });

  const label = item.source.charAt(0).toUpperCase() + item.source.slice(1);
  const config = sourceConfig[item.source] ?? { label, color: 'bg-slate-100 text-slate-700' };

  if (view === 'list') {
    return (
      <div className="flex items-start gap-4 py-4 border-b border-slate-100 last:border-0 hover:bg-slate-50 px-3 -mx-3 rounded-lg transition-colors">
        <div className="flex-shrink-0 w-24 text-xs text-slate-400 pt-0.5 text-right">{formattedDate}</div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap mb-1">
            {item.isNew && (
              <Badge variant="default" className="bg-green-600 hover:bg-green-700 text-white text-xs">New</Badge>
            )}
            <Badge variant="secondary" className={`text-xs font-medium ${config.color}`}>{config.label}</Badge>
            {item.category && (
              <span className="text-xs text-slate-400">{item.category}</span>
            )}
          </div>
          <p className="text-sm font-semibold text-slate-900 leading-snug">
            {highlighted ? highlight(item.title, highlighted) : item.title}
          </p>
          {item.description && (
            <p className="text-xs text-slate-500 mt-1 line-clamp-2">
              {highlighted ? highlight(item.description, highlighted) : item.description}
            </p>
          )}
        </div>
        {item.url && (
          <a
            href={item.url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-shrink-0 text-xs text-blue-600 hover:text-blue-700 font-medium whitespace-nowrap"
          >
            Read →
          </a>
        )}
      </div>
    );
  }

  return (
    <Card className="transition-all duration-200 hover:shadow-lg hover:border-slate-300 border-slate-200 h-full flex flex-col">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
            <CardTitle className="text-base leading-tight text-slate-900">
              {highlighted ? highlight(item.title, highlighted) : item.title}
            </CardTitle>
            <CardDescription className="mt-1.5 text-slate-500">{formattedDate}</CardDescription>
          </div>
          <div className="flex flex-wrap gap-1.5 justify-end flex-shrink-0">
            {item.isNew && (
              <Badge variant="default" className="bg-green-600 hover:bg-green-700 text-white text-xs">New</Badge>
            )}
            <Badge variant="secondary" className={`text-xs font-medium ${config.color}`}>{config.label}</Badge>
          </div>
        </div>
      </CardHeader>
      <CardContent className="flex-1 flex flex-col">
        <div className="text-sm text-slate-600 leading-relaxed flex-1">
          <p>{highlighted ? highlight(item.description, highlighted) : item.description}</p>
        </div>
        <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
          {item.category && (
            <span className="inline-block px-2 py-1 text-xs font-medium text-slate-600 bg-slate-50 rounded">
              {item.category}
            </span>
          )}
          {item.url && (
            <a
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-blue-600 hover:text-blue-700 font-medium ml-auto"
            >
              Read more →
            </a>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
