import { isBlocked, getRemainingBlockedMs } from '../utils/loginAttempts.js';

export const loginLimiterMiddleware = (req, res, next) => {
  const ip = req.ip || req.connection.remoteAddress || req.headers['x-forwarded-for'];
  if (isBlocked(ip)) {
    const remainingMs = getRemainingBlockedMs(ip);
    const remainingSec = Math.ceil(remainingMs / 1000);
    return res.status(429).json({
      success: false,
      message: `Too many failed login attempts. Try again in ${remainingSec} seconds.`
    });
  }
  next();
};
