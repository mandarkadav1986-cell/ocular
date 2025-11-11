import { useState, useEffect, useCallback } from 'react';

export const useApiKey = () => {
  const [apiKey, setApiKey] = useState<string | null>(null);
  const [isKeyLoaded, setIsKeyLoaded] = useState(false);

  useEffect(() => {
    try {
      const storedKey = localStorage.getItem('gemini_api_key');
      if (storedKey) {
        setApiKey(storedKey);
      }
    } catch (error) {
      console.error("Could not access localStorage:", error);
    } finally {
      setIsKeyLoaded(true);
    }
  }, []);

  const saveApiKey = useCallback((key: string) => {
    try {
      localStorage.setItem('gemini_api_key', key);
      setApiKey(key);
    } catch (error) {
      console.error("Could not save to localStorage:", error);
    }
  }, []);

  const removeApiKey = useCallback(() => {
    try {
      localStorage.removeItem('gemini_api_key');
      setApiKey(null);
    } catch (error) {
      console.error("Could not remove from localStorage:", error);
    }
  }, []);

  return { apiKey, saveApiKey, removeApiKey, isKeyLoaded };
};
