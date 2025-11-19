import { PASSWORD_REQUIREMENTS } from '../constants/theme.js';

export const validatePassword = (password) => {
  const requirements = PASSWORD_REQUIREMENTS.map((req) => ({
    ...req,
    met: req.regex.test(password)
  }));

  return {
    isValid: requirements.every((req) => req.met),
    requirements
  };
};

export const validateEmail = (email) => {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email);
};

export const formatCurrency = (amount) => {
  return `$${(Math.round(amount * 100) / 100).toFixed(2)}`;
};

export const formatDate = (date) => {
  return new Date(date).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });
};

export const getStatusIcon = (status) => {
  const icons = {
    pending: 'clock-o',
    confirmed: 'check',
    preparing: 'fire',
    ready: 'bell',
    out_for_delivery: 'truck',
    delivered: 'home',
    cancelled: 'times'
  };
  return icons[status] || 'info';
};
