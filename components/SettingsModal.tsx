import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { X } from 'lucide-react';

export interface CompetitorSource {
  id: string;
  name: string;
  url: string;
  createdAt: string;
}

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  competitors: CompetitorSource[];
  onSave: (competitors: CompetitorSource[]) => void;
}

export function SettingsModal({ isOpen, onClose, competitors, onSave }: SettingsModalProps) {
  const [localCompetitors, setLocalCompetitors] = useState<CompetitorSource[]>(competitors);
  const [newName, setNewName] = useState('');
  const [newUrl, setNewUrl] = useState('');
  const [error, setError] = useState('');

  const handleAddCompetitor = () => {
    if (!newName.trim()) {
      setError('Please enter a competitor name');
      return;
    }
    if (!newUrl.trim()) {
      setError('Please enter a changelog URL');
      return;
    }
    try {
      new URL(newUrl);
    } catch {
      setError('Please enter a valid URL');
      return;
    }

    const newCompetitor: CompetitorSource = {
      id: `comp-${Date.now()}`,
      name: newName,
      url: newUrl,
      createdAt: new Date().toISOString(),
    };

    setLocalCompetitors([...localCompetitors, newCompetitor]);
    setNewName('');
    setNewUrl('');
    setError('');
  };

  const handleRemove = (id: string) => {
    setLocalCompetitors(localCompetitors.filter(c => c.id !== id));
  };

  const handleSave = () => {
    onSave(localCompetitors);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50"
      onClick={onClose}
    >
      <Card 
        className="w-full max-w-lg mx-4 max-h-96 overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <CardHeader className="sticky top-0 bg-white border-b flex items-start justify-between">
          <div>
            <CardTitle>Competitor Changelog Sources</CardTitle>
            <CardDescription>Add URLs to track competitor changelogs</CardDescription>
          </div>
          <button
            onClick={onClose}
            className="flex-shrink-0 p-1 text-slate-400 hover:text-slate-600 transition-colors"
            title="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </CardHeader>
        <CardContent className="pt-6 space-y-4">
          {/* Add New Competitor */}
          <div className="space-y-3 p-4 rounded-lg bg-slate-50 border border-slate-200">
            <h3 className="text-sm font-semibold text-slate-900">Add New Source</h3>
            <Input
              placeholder="Competitor name (e.g., Slack, Notion)"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              className="bg-white"
            />
            <Input
              placeholder="Changelog URL (e.g., https://slack.com/changelog)"
              value={newUrl}
              onChange={(e) => setNewUrl(e.target.value)}
              className="bg-white"
            />
            {error && <p className="text-sm text-red-600">{error}</p>}
            <Button onClick={handleAddCompetitor} className="w-full">
              Add Source
            </Button>
          </div>

          {/* Current Competitors */}
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-slate-900">Active Sources ({localCompetitors.length})</h3>
            {localCompetitors.length === 0 ? (
              <p className="text-sm text-slate-500">No competitors added yet</p>
            ) : (
              <div className="space-y-2">
                {localCompetitors.map((competitor) => (
                  <div
                    key={competitor.id}
                    className="flex items-start justify-between gap-3 p-3 rounded-lg bg-slate-50 border border-slate-200"
                  >
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-slate-900">{competitor.name}</p>
                      <p className="text-xs text-slate-500 truncate">{competitor.url}</p>
                    </div>
                    <button
                      onClick={() => handleRemove(competitor.id)}
                      className="flex-shrink-0 p-1 text-slate-400 hover:text-red-600 transition-colors"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex gap-2 pt-4 border-t">
            <Button variant="outline" onClick={onClose} className="flex-1">
              Cancel
            </Button>
            <Button onClick={handleSave} className="flex-1">
              Save Changes
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
