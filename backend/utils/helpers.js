import jwt from 'jsonwebtoken';

export const getSignedToken = (userId, role) => {
  const token = jwt.sign({ userId, role }, process.env.JWT_SECRET, {
    expiresIn: '30d'
  });
  return token;
};

export const validatePasswordStrength = (password) => {
  const errors = [];

  if (password.length < 8) {
    errors.push('Password must be at least 8 characters long');
  }
  if (!/[a-z]/.test(password)) {
    errors.push('Password must contain at least one lowercase letter');
  }
  if (!/[A-Z]/.test(password)) {
    errors.push('Password must contain at least one uppercase letter');
  }
  if (!/[0-9]/.test(password)) {
    errors.push('Password must contain at least one number');
  }
  if (!/[@$!%*?&]/.test(password)) {
    errors.push('Password must contain at least one special character (@$!%*?&)');
  }

  return {
    isValid: errors.length === 0,
    errors
  };
};

export const calculateOrderTotal = (items, taxRate = 0.1) => {
  const subtotal = items.reduce((sum, item) => {
    const itemTotal = item.price * item.quantity;
    const modifierTotal = item.modifiers
      ? Object.values(item.modifiers).reduce((sum, modifier) => sum + (modifier.price || 0), 0) * item.quantity
      : 0;
    return sum + itemTotal + modifierTotal;
  }, 0);

  const tax = Math.round(subtotal * taxRate * 100) / 100;
  const deliveryFee = subtotal > 50 ? 0 : 4.99;
  const total = subtotal + tax + deliveryFee;

  return {
    subtotal: Math.round(subtotal * 100) / 100,
    tax,
    deliveryFee,
    total: Math.round(total * 100) / 100
  };
};

// Special user logic - critical business rule
export const checkAndUpdateSpecialStatus = async (user) => {
  if (!user.specialStatus && user.totalOrders >= 5) {
    user.specialStatus = true;
    user.specialUnlockedAt = new Date();
    await user.save();
    return true;
  }
  return false;
};
