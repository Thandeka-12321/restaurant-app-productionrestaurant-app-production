import React from 'react';
import { render, screen } from '@testing-library/react-native';
import { SpecialBadge, SpecialStatusBanner } from '../src/components/SpecialBadge';

describe('SpecialBadge Component', () => {
  it('renders when show is true', () => {
    const { getByText } = render(<SpecialBadge show={true} />);
    expect(getByText('Special Customer!')).toBeTruthy();
  });

  it('does not render when show is false', () => {
    const { queryByText } = render(<SpecialBadge show={false} />);
    expect(queryByText('Special Customer!')).toBeFalsy();
  });
});

describe('SpecialStatusBanner Component', () => {
  it('shows loyalty progress when user is not special', () => {
    const { getByText } = render(
      <SpecialStatusBanner isSpecial={false} totalOrders={3} />
    );

    expect(getByText(/Loyalty Progress/i)).toBeTruthy();
    expect(getByText(/3 of 5/i)).toBeTruthy();
  });

  it('shows special customer banner when user is special', () => {
    const { getByText } = render(
      <SpecialStatusBanner isSpecial={true} totalOrders={5} />
    );

    expect(getByText(/⭐ Special Customer/i)).toBeTruthy();
    expect(getByText(/exclusive rewards/i)).toBeTruthy();
  });

  it('calculates correct remaining orders', () => {
    const { getByText } = render(
      <SpecialStatusBanner isSpecial={false} totalOrders={2} />
    );

    expect(getByText(/3 away from/i)).toBeTruthy();
  });
});
