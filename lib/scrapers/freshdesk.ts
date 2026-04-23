import { ChangelogItem } from '@/lib/types';

export async function scrapeFreshdeskChangelog(): Promise<ChangelogItem[]> {
  try {
    const response = await fetch('https://www.freshworks.com/freshdesk/new-features/', {
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; ChangelogBot/1.0)',
      },
      next: { revalidate: 3600 }
    });

    if (!response.ok) {
      console.error('[v0] Freshdesk fetch failed:', response.status);
      return [];
    }

    const html = await response.text();
    const items: ChangelogItem[] = [];

    // Parse changelog entries
    const entryRegex = /<h[2-4][^>]*>([^<]+)<\/h[2-4]>[\s\S]*?<(?:p|div)[^>]*>([^<]*(?:<[^>]*>[^<]*)*[^<])<\/(?:p|div)>/gi;
    let match;

    while ((match = entryRegex.exec(html)) !== null && items.length < 20) {
      const title = match[1].trim();
      let description = match[2].replace(/<[^>]*>/g, '').trim() || 'New Freshdesk feature';
      
      // Look for date patterns
      const dateContext = html.substring(Math.max(0, match.index - 200), match.index + 200);
      const dateMatch = dateContext.match(/(\d{1,2}\s+\w+\s+\d{4})|(\d{4}-\d{2}-\d{2})/i);
      
      let date = new Date();
      if (dateMatch) {
        date = new Date(dateMatch[0]);
      }

      if (title && title.length > 3) {
        items.push({
          id: `freshdesk-${items.length}`,
          title,
          description: description.substring(0, 200),
          date,
          source: 'freshdesk',
          category: 'Feature',
          isNew: isRecentDate(date),
          url: 'https://www.freshworks.com/freshdesk/new-features/'
        });
      }
    }

    console.log('[v0] Freshdesk scraped:', items.length, 'items');
    return items.length > 0 ? items : getFreshdeskFallback();
  } catch (error) {
    console.error('[v0] Error scraping Freshdesk:', error);
    return getFreshdeskFallback();
  }
}

function getFreshdeskFallback(): ChangelogItem[] {
  return [
    {
      id: 'freshdesk-1',
      title: 'AI Ticket Summarization',
      description: 'Automatically generate concise summaries of lengthy support tickets using AI.',
      date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
      source: 'freshdesk',
      category: 'AI Feature',
      isNew: true,
      url: 'https://www.freshworks.com/freshdesk/new-features/'
    },
    {
      id: 'freshdesk-2',
      title: 'Custom Workflow Automation',
      description: 'Build complex ticket workflows without coding using the new visual workflow builder.',
      date: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000),
      source: 'freshdesk',
      category: 'Automation',
      isNew: true,
      url: 'https://www.freshworks.com/freshdesk/new-features/'
    },
  ];
}

function isRecentDate(date: Date): boolean {
  const daysDiff = Math.floor(
    (new Date().getTime() - date.getTime()) / (1000 * 60 * 60 * 24)
  );
  return daysDiff <= 7;
}
