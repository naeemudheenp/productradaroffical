import { useState, useEffect } from 'react';
import { CompetitorSource } from '@/components/SettingsModal';

const STORAGE_KEY = 'changelog-competitors';

export function useCompetitorStorage() {
  const [competitors, setCompetitors] = useState<CompetitorSource[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  // Load from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        setCompetitors(parsed);
        console.log('[v0] Loaded competitors from localStorage:', parsed.length);
      }
    } catch (error) {
      console.error('[v0] Error loading from localStorage:', error);
    }
    setIsLoaded(true);
  }, []);

  // Save to localStorage
  const saveCompetitors = (newCompetitors: CompetitorSource[]) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(newCompetitors));
      setCompetitors(newCompetitors);
      console.log('[v0] Saved competitors to localStorage:', newCompetitors.length);
    } catch (error) {
      console.error('[v0] Error saving to localStorage:', error);
    }
  };

  return { competitors, saveCompetitors, isLoaded };
}
