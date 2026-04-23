export interface ChangelogItem {
  id: string;
  title: string;
  description: string;
  date: Date;
  source: 'intercom' | 'zendesk' | 'freshdesk';
  category?: string;
  tags?: string[];
  isNew?: boolean;
  url?: string;
}

export interface ScraperResult {
  items: ChangelogItem[];
  lastFetched: Date;
  source: string;
}
