import React from 'react';
import { render, screen } from '@testing-library/react-native';
import { ProfileScreen } from '../src/screens/ProfileScreen';
import useAuthStore from '../src/store/authStore.js';

jest.mock('../src/store/authStore.js');
jest.mock('../src/services/apiClient.js', () => ({
  authAPI: {
    getProfile: jest.fn(() =>
      Promise.resolve({
        data: {
          user: {
            _id: '123',
            name: 'Test User',
            email: 'test@example.com',
            totalOrders: 5,
            specialStatus: true,
            addresses: [
              {
                label: 'Home',
                street: '123 Main St',
                city: 'Springfield',
                postalCode: '12345',
                isDefault: true
              }
            ]
          }
        }
      })
    )
  }
}));

describe('ProfileScreen', () => {
  beforeEach(() => {
    useAuthStore.mockImplementation(() => ({
      user: {
        _id: '123',
        name: 'Test User',
        email: 'test@example.com',
        totalOrders: 5,
        specialStatus: true
      },
      logout: jest.fn()
    }));
  });

  it('displays user profile information', () => {
    render(<ProfileScreen />);

    expect(screen.getByText('Test User')).toBeTruthy();
    expect(screen.getByText('test@example.com')).toBeTruthy();
  });

  it('displays special customer status when user is special', () => {
    render(<ProfileScreen />);

    expect(screen.getByText(/Special Customer/i)).toBeTruthy();
  });

  it('displays total orders count', () => {
    render(<ProfileScreen />);

    expect(screen.getByText('5')).toBeTruthy();
  });
});
