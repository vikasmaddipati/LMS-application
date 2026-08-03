import * as dotenv from 'dotenv';
dotenv.config();

export const JWT_SECRET_KEY =
  process.env.JWT_SECRET || 'lms-super-secret-jwt-key-change-in-production-min-32-chars';

export const JWT_REFRESH_SECRET_KEY =
  process.env.JWT_REFRESH_SECRET || 'lms-super-secret-refresh-jwt-key-min-32-chars';
