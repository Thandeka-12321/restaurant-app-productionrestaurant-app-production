import create from 'zustand';
import AsyncStorage from '@react-native-community/async-storage';

const useAuthStore = create((set, get) => ({
  token: null,
  user: null,
  isLoading: false,
  error: null,

  // Initialize from AsyncStorage
  initialize: async () => {
    try {
      const [token, userJson] = await Promise.all([
        AsyncStorage.getItem('auth_token'),
        AsyncStorage.getItem('auth_user')
      ]);

      if (token && userJson) {
        set({
          token,
          user: JSON.parse(userJson)
        });
        return true;
      }
      return false;
    } catch (error) {
      console.error('Failed to initialize auth:', error);
      return false;
    }
  },

  // Login
  login: async (email, password) => {
    set({ isLoading: true, error: null });
    try {
      const response = await fetch(`${process.env.REACT_APP_API_URL || 'http://localhost:5000/api'}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Login failed');
      }

      await Promise.all([
        AsyncStorage.setItem('auth_token', data.token),
        AsyncStorage.setItem('auth_user', JSON.stringify(data.user))
      ]);

      set({
        token: data.token,
        user: data.user,
        isLoading: false,
        error: null
      });

      return data;
    } catch (error) {
      const errorMessage = error.message || 'Login failed. Please try again.';
      set({ error: errorMessage, isLoading: false });
      throw error;
    }
  },

  // Register
  register: async (name, email, password) => {
    set({ isLoading: true, error: null });
    try {
      const response = await fetch(`${process.env.REACT_APP_API_URL || 'http://localhost:5000/api'}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Registration failed');
      }

      await Promise.all([
        AsyncStorage.setItem('auth_token', data.token),
        AsyncStorage.setItem('auth_user', JSON.stringify(data.user))
      ]);

      set({
        token: data.token,
        user: data.user,
        isLoading: false,
        error: null
      });

      return data;
    } catch (error) {
      const errorMessage = error.message || 'Registration failed. Please try again.';
      set({ error: errorMessage, isLoading: false });
      throw error;
    }
  },

  // Logout
  logout: async () => {
    try {
      await Promise.all([AsyncStorage.removeItem('auth_token'), AsyncStorage.removeItem('auth_user')]);

      set({
        token: null,
        user: null,
        error: null
      });
    } catch (error) {
      console.error('Logout error:', error);
    }
  },

  // Update profile
  updateProfile: (user) => {
    set({ user });
  },

  setError: (error) => set({ error })
}));

export default useAuthStore;
