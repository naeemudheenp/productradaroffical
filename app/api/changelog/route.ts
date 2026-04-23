import { scrapeGenericChangelog } from '@/lib/scrapers/generic';
import { ChangelogItem } from '@/lib/types';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const customUrlsParam = searchParams.get('customUrls');
    
    console.log('[v0] Starting changelog fetch...');
    
    // Parse custom URLs if provided
    let customUrls: { name: string; url: string }[] = [];
    if (customUrlsParam) {
      try {
        customUrls = JSON.parse(customUrlsParam);
      } catch (error) {
        console.error('[v0] Error parsing custom URLs:', error);
      }
    }

    if (customUrls.length === 0) {
      console.log('[v0] No custom sources configured');
      return Response.json([]);
    }

    // Fetch from custom sources in parallel
    const results = await Promise.all(
      customUrls.map(({ name, url }) => scrapeGenericChangelog(name, url))
    );

    console.log(`[v0] Custom sources: ${results.reduce((sum, items) => sum + items.length, 0)} total items`);

    // Combine and sort by date (newest first)
    const allItems: ChangelogItem[] = results
      .flat()
      .sort((a, b) => b.date.getTime() - a.date.getTime());

    return Response.json(allItems);
  } catch (error) {
    console.error('[v0] Error fetching changelog:', error);
    return Response.json([], { status: 500 });
  }
}
