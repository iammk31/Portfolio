import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { portfolioApi } from '../api/portfolioApi';

const PortfolioContext = createContext(null);

export function PortfolioProvider({ children }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [previewMode, setPreviewMode] = useState(false);

  const loadPortfolio = useCallback(async (isPreview = false) => {
    setLoading(true);
    setError(null);
    setPreviewMode(isPreview);
    try {
      const bootstrap = await portfolioApi.getBootstrap(isPreview);
      setData(bootstrap);
      if (bootstrap?.settings) {
        const s = bootstrap.settings;
        document.documentElement.style.setProperty('--accent-primary', s.accent_primary || '#3b82f6');
        document.documentElement.style.setProperty('--accent-secondary', s.accent_secondary || '#8b5cf6');
        document.documentElement.style.setProperty('--glass-opacity', String(s.glass_opacity ?? 0.65));
        if (s.site_title) document.title = s.site_title;
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load portfolio data.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    loadPortfolio(params.get('preview') === 'true');
  }, [loadPortfolio]);

  return (
    <PortfolioContext.Provider value={{ data, loading, error, previewMode, reload: loadPortfolio }}>
      {children}
    </PortfolioContext.Provider>
  );
}

export function usePortfolio() {
  return useContext(PortfolioContext);
}
