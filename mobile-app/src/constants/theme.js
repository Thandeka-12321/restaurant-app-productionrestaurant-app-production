export const COLORS = {
  // Primary green (restaurant theme)
  primary: '#0A7E40',
  primaryLight: '#1fa459',
  primaryDark: '#054d2a',

  // Secondary
  secondary: '#FFA500',
  secondaryLight: '#FFB833',
  secondaryDark: '#CC8400',

  // Neutrals
  white: '#FFFFFF',
  black: '#000000',
  darkGray: '#1A1A1A',
  gray: '#808080',
  lightGray: '#F5F5F5',
  border: '#E0E0E0',

  // Semantic
  success: '#4CAF50',
  warning: '#FF9800',
  error: '#F44336',
  info: '#2196F3',

  // Background
  background: '#FFFFFF',
  backgroundAlt: '#F8F8F8',

  // Text
  text: '#333333',
  textLight: '#666666',
  textDisabled: '#BDBDBD'
};

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48
};

export const BORDER_RADIUS = {
  sm: 4,
  md: 8,
  lg: 12,
  xl: 16,
  round: 999
};

export const TYPOGRAPHY = {
  h1: {
    fontSize: 32,
    fontWeight: '700',
    lineHeight: 40
  },
  h2: {
    fontSize: 28,
    fontWeight: '700',
    lineHeight: 36
  },
  h3: {
    fontSize: 24,
    fontWeight: '700',
    lineHeight: 32
  },
  h4: {
    fontSize: 20,
    fontWeight: '700',
    lineHeight: 28
  },
  h5: {
    fontSize: 18,
    fontWeight: '600',
    lineHeight: 26
  },
  body: {
    fontSize: 16,
    fontWeight: '400',
    lineHeight: 24
  },
  bodySmall: {
    fontSize: 14,
    fontWeight: '400',
    lineHeight: 20
  },
  caption: {
    fontSize: 12,
    fontWeight: '400',
    lineHeight: 16
  },
  button: {
    fontSize: 16,
    fontWeight: '600',
    lineHeight: 20
  }
};

export const ORDER_STATUS = {
  pending: { label: 'Pending', color: '#FF9800' },
  confirmed: { label: 'Confirmed', color: '#2196F3' },
  preparing: { label: 'Preparing', color: '#FF9800' },
  ready: { label: 'Ready', color: '#4CAF50' },
  out_for_delivery: { label: 'Out for Delivery', color: '#2196F3' },
  delivered: { label: 'Delivered', color: '#4CAF50' },
  cancelled: { label: 'Cancelled', color: '#F44336' }
};

export const PASSWORD_REQUIREMENTS = [
  { regex: /.{8,}/, label: 'At least 8 characters' },
  { regex: /[A-Z]/, label: 'At least one uppercase letter' },
  { regex: /[a-z]/, label: 'At least one lowercase letter' },
  { regex: /[0-9]/, label: 'At least one number' },
  { regex: /[@$!%*?&]/, label: 'At least one special character (@$!%*?&)' }
];
