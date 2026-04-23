'use client';

import { useState, useEffect } from 'react';
import { ChangelogItem } from '@/lib/types';
import { ChangelogSection } from '@/components/ChangelogSection';
import { SettingsModal } from '@/components/SettingsModal';
import { useCompetitorStorage } from '@/hooks/useCompetitorStorage';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Settings, LayoutGrid, List } from 'lucide-react';

type DateFilter = 'all' | 'last7days' | 'lastyear' | 'custom';
type TabType = 'all' | string;
type ViewMode = 'grid' | 'list';

export default function Home() {
  const [allItems, setAllItems] = useState<ChangelogItem[]>([]);
  const [filteredItems, setFilteredItems] = useState<ChangelogItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [dateFilter, setDateFilter] = useState<DateFilter>('all');
  const [customStartDate, setCustomStartDate] = useState('');
  const [customEndDate, setCustomEndDate] = useState('');
  const [showCustomDatePicker, setShowCustomDatePicker] = useState(false);
  const [activeTab, setActiveTab] = useState<TabType>('all');
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const { competitors, saveCompetitors, isLoaded } = useCompetitorStorage();

  const allSources = competitors.map(c => c.name.toLowerCase());

  useEffect(() => {
    if (isLoaded) {
      fetchChangelogs();
    }
  }, [isLoaded]);

  const fetchChangelogs = async (sources = competitors) => {
    setIsLoading(true);
    try {
      console.log('[v0] Competitors to fetch:', sources.map(c => ({ name: c.name, url: c.url })));

      const url = new URL('/api/changelog', window.location.origin);
      if (sources.length > 0) {
        url.searchParams.set('customUrls', JSON.stringify(sources.map(c => ({ name: c.name, url: c.url }))));
      }

      console.log('[v0] Fetching from URL:', url.toString());
      
      const response = await fetch(url.toString());
      if (!response.ok) throw new Error('Failed to fetch');
      const data: ChangelogItem[] = await response.json();
      
      // Convert date strings back to Date objects
      const itemsWithDates = data.map(item => ({
        ...item,
        date: new Date(item.date),
      }));
      
      console.log('[v0] Fetched items:', itemsWithDates.length, itemsWithDates);
      setAllItems(itemsWithDates);
      applyFilters(itemsWithDates);
    } catch (error) {
      console.error('[v0] Error fetching changelogs:', error);
      setAllItems([]);
      setFilteredItems([]);
    } finally {
      setIsLoading(false);
    }
  };

  const applyFilters = (items: ChangelogItem[]) => {
    let filtered = items;

    // Filter by date range
    if (dateFilter === 'last7days') {
      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
      filtered = filtered.filter(item => item.date >= sevenDaysAgo);
    } else if (dateFilter === 'lastyear') {
      const oneYearAgo = new Date();
      oneYearAgo.setFullYear(oneYearAgo.getFullYear() - 1);
      filtered = filtered.filter(item => item.date >= oneYearAgo);
    } else if (dateFilter === 'custom' && customStartDate) {
      const startDate = new Date(customStartDate);
      const endDate = customEndDate ? new Date(customEndDate) : new Date();
      endDate.setHours(23, 59, 59, 999);
      filtered = filtered.filter(item => item.date >= startDate && item.date <= endDate);
    }

    // Filter by search query
    if (searchQuery) {
      filtered = filtered.filter(
        item =>
          item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          item.description.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Filter by tab
    if (activeTab !== 'all') {
      filtered = filtered.filter(item => item.source === activeTab);
    }

    setFilteredItems(filtered);
  };

  useEffect(() => {
    applyFilters(allItems);
  }, [dateFilter, customStartDate, customEndDate, searchQuery, activeTab, allItems]);

  const sourceItems = (sourceName: string) => 
    filteredItems.filter(item => item.source === sourceName);

  // Show empty state if no sources configured
  if (!isLoading && competitors.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white">
        <main className="max-w-6xl mx-auto px-4 py-12 sm:px-6 lg:px-8">
          <div className="mb-12 flex items-start justify-between">
            <div>
              <div className="inline-block mb-4 px-3 py-1 rounded-full bg-blue-100 text-blue-700 text-sm font-medium">
                ProductRadar
              </div>
              <h1 className="text-5xl font-bold mb-4 text-slate-900">Changelog Dashboard</h1>
              <p className="text-xl text-slate-600">
                Add changelog sources to get started
              </p>
            </div>
            <Button
              onClick={() => setShowSettingsModal(true)}
              variant="outline"
              size="icon"
              className="flex-shrink-0"
              title="Manage competitor sources"
            >
              <Settings className="w-5 h-5" />
            </Button>
          </div>

          <div className="text-center py-16 px-4 rounded-lg bg-slate-50 border border-slate-200">
            <p className="text-lg font-medium text-slate-900 mb-4">No changelog sources added yet</p>
            <p className="text-slate-600 mb-6">Click the settings button to add your first changelog source</p>
            <Button
              onClick={() => setShowSettingsModal(true)}
              className="bg-blue-600 hover:bg-blue-700 text-white"
            >
              Add Changelog Source
            </Button>
          </div>

          <footer className="mt-20 pt-8 border-t border-slate-200 text-center text-sm text-slate-600">
            <p>
              Developed by{' '}
              <a
                href="https://naeemudheenp.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 hover:text-blue-700 font-medium underline"
              >
                Naeemudheen P
              </a>
            </p>
          </footer>
        </main>

        <SettingsModal
          isOpen={showSettingsModal}
          onClose={() => setShowSettingsModal(false)}
          competitors={competitors}
          onSave={(newCompetitors) => {
            saveCompetitors(newCompetitors);
            fetchChangelogs(newCompetitors);
          }}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white">
      <main className="max-w-6xl mx-auto px-4 py-12 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-12 flex items-start justify-between">
          <div>
            <div className="inline-block mb-4 px-3 py-1 rounded-full bg-blue-100 text-blue-700 text-sm font-medium">
              ProductRadar
            </div>
            <h1 className="text-5xl font-bold mb-4 text-slate-900">Changelog Dashboard</h1>
            <p className="text-xl text-slate-600">
              {competitors.length === 0 
                ? 'Add changelog sources to get started' 
                : 'Track product updates in real-time'}
            </p>
          </div>
          <Button
            onClick={() => setShowSettingsModal(true)}
            variant="outline"
            size="icon"
            className="flex-shrink-0"
            title="Manage competitor sources"
          >
            <Settings className="w-5 h-5" />
          </Button>
        </div>

        {/* Controls */}
        <div className="mb-8 space-y-4">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <Input
              type="search"
              placeholder="Search changelogs..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="max-w-sm bg-white border-slate-200"
            />
            <div className="flex items-center gap-1 border border-slate-200 rounded-lg p-1 bg-white self-start sm:self-auto">
              <Button
                variant={viewMode === 'grid' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setViewMode('grid')}
                className="h-7 w-7 p-0"
                title="Grid view"
              >
                <LayoutGrid className="w-4 h-4" />
              </Button>
              <Button
                variant={viewMode === 'list' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setViewMode('list')}
                className="h-7 w-7 p-0"
                title="List view"
              >
                <List className="w-4 h-4" />
              </Button>
            </div>
          </div>

          {/* Date Filter Buttons */}
          <div className="flex flex-wrap gap-2">
            <Button
              variant={dateFilter === 'all' ? 'default' : 'outline'}
              onClick={() => {
                setDateFilter('all');
                setShowCustomDatePicker(false);
              }}
              size="sm"
              className="text-sm"
            >
              All Time
            </Button>
            <Button
              variant={dateFilter === 'last7days' ? 'default' : 'outline'}
              onClick={() => {
                setDateFilter('last7days');
                setShowCustomDatePicker(false);
              }}
              size="sm"
              className="text-sm"
            >
              Last 7 Days
            </Button>
            <Button
              variant={dateFilter === 'lastyear' ? 'default' : 'outline'}
              onClick={() => {
                setDateFilter('lastyear');
                setShowCustomDatePicker(false);
              }}
              size="sm"
              className="text-sm"
            >
              Last Year
            </Button>
            <Button
              variant={dateFilter === 'custom' ? 'default' : 'outline'}
              onClick={() => {
                setDateFilter('custom');
                setShowCustomDatePicker(!showCustomDatePicker);
              }}
              size="sm"
              className="text-sm"
            >
              Custom Date
            </Button>
          </div>

          {/* Custom Date Picker */}
          {showCustomDatePicker && (
            <div className="flex flex-col gap-3 p-4 rounded-lg bg-slate-50 border border-slate-200">
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="flex-1">
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Start Date
                  </label>
                  <Input
                    type="date"
                    value={customStartDate}
                    onChange={(e) => setCustomStartDate(e.target.value)}
                    className="bg-white border-slate-200"
                  />
                </div>
                <div className="flex-1">
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    End Date
                  </label>
                  <Input
                    type="date"
                    value={customEndDate}
                    onChange={(e) => setCustomEndDate(e.target.value)}
                    className="bg-white border-slate-200"
                  />
                </div>
              </div>
              <p className="text-xs text-slate-600">
                {customStartDate && `From ${new Date(customStartDate).toLocaleDateString()} ${customEndDate ? `to ${new Date(customEndDate).toLocaleDateString()}` : 'to today'}`}
              </p>
            </div>
          )}

          {/* Tab Buttons */}
          {allSources.length > 0 && (
            <div className="flex flex-wrap gap-2">
              <Button
                variant={activeTab === 'all' ? 'default' : 'outline'}
                onClick={() => setActiveTab('all')}
                size="sm"
                className="text-sm"
              >
                All Updates
              </Button>
              {allSources.map(source => (
                <Button
                  key={source}
                  variant={activeTab === source ? 'default' : 'outline'}
                  onClick={() => setActiveTab(source)}
                  size="sm"
                  className="text-sm capitalize"
                >
                  {source}
                </Button>
              ))}
            </div>
          )}
        </div>

        {/* Loading State */}
        {isLoading && (
          <div className="text-center py-16">
            <div className="inline-flex items-center gap-2 text-slate-600">
              <div className="w-2 h-2 rounded-full bg-slate-400 animate-bounce" style={{ animationDelay: '0ms' }}></div>
              <div className="w-2 h-2 rounded-full bg-slate-400 animate-bounce" style={{ animationDelay: '150ms' }}></div>
              <div className="w-2 h-2 rounded-full bg-slate-400 animate-bounce" style={{ animationDelay: '300ms' }}></div>
              <span className="ml-2">Loading changelogs...</span>
            </div>
          </div>
        )}

        {/* Content */}
        {!isLoading && (
          <div className="space-y-12">
            {competitors.map(competitor => (
              activeTab === 'all' || activeTab === competitor.name.toLowerCase() ? (
                <ChangelogSection
                  key={competitor.id}
                  title={`${competitor.name} Updates`}
                  items={sourceItems(competitor.name.toLowerCase())}
                  highlighted={searchQuery}
                  isLoading={false}
                  view={viewMode}
                />
              ) : null
            ))}

            {filteredItems.length === 0 && !isLoading && (
              <div className="text-center py-16 px-4 rounded-lg bg-slate-50 border border-slate-200">
                <p className="text-lg font-medium text-slate-900 mb-2">No updates found</p>
                <p className="text-slate-600">Try adjusting your filters or search query</p>
              </div>
            )}
          </div>
        )}

        {/* Stats Footer */}
        {!isLoading && allItems.length > 0 && (
          <div className="mt-16 pt-8 border-t border-slate-200">
            <div className="grid gap-4 sm:gap-8" style={{ gridTemplateColumns: `repeat(${Math.min(competitors.length, 3)}, 1fr)` }}>
              {competitors.map(competitor => (
                <div key={competitor.id} className="text-center">
                  <div className="text-3xl font-bold text-slate-900">
                    {allItems.filter(i => i.source === competitor.name.toLowerCase()).length}
                  </div>
                  <div className="text-sm text-slate-600 mt-1 capitalize">{competitor.name} Updates</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Developer Footer */}
        <footer className="mt-20 pt-8 border-t border-slate-200 text-center text-sm text-slate-600">
          <p>
            Developed by{' '}
            <a
              href="https://naeemudheenp.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-600 hover:text-blue-700 font-medium underline"
            >
              Naeemudheen P
            </a>
          </p>
        </footer>
      </main>

      {/* Settings Modal */}
      <SettingsModal
        isOpen={showSettingsModal}
        onClose={() => setShowSettingsModal(false)}
        competitors={competitors}
        onSave={(newCompetitors) => {
          saveCompetitors(newCompetitors);
          // Refetch with new competitors
          setTimeout(() => fetchChangelogs(), 100);
        }}
      />
    </div>
  );
}
