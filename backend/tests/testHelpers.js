import jwt from 'jsonwebtoken';

export const generateTestToken = (userId, role = 'admin') => {
  return jwt.sign({ userId, role }, process.env.JWT_SECRET || 'test-secret', { expiresIn: '1h' });
};
