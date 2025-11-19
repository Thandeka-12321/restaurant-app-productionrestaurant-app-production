import { useEffect, useState } from 'react';
import useAuthStore from '../store/authStore.js';

export const useAuth = () => {
  const [isInitialized, setIsInitialized] = useState(false);
  const authStore = useAuthStore();

  useEffect(() => {
    authStore.initialize().then(() => {
      setIsInitialized(true);
    });
  }, []);

  return {
    ...authStore,
    isInitialized
  };
};
