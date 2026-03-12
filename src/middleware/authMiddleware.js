import jwt from 'jsonwebtoken';
import logger from '../config/logger.js';
import config from '../config/config.js';

export const protect = (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      token = req.headers.authorization.split(' ')[1];
      const decoded = jwt.verify(token, config.jwtSecret);
      req.user = decoded; // In real app, you might fetch user from DB here
      next();
    } catch (error) {
      logger.error('Not authorized, token failed');
      res.status(401);
      throw new Error('Not authorized, token failed');
    }
  }

  if (!token) {
    res.status(401);
    throw new Error('Not authorized, no token');
  }
};
