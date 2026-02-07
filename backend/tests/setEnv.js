/**
 * Set environment variables before tests run
 * This file is loaded before any test files
 */

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test_jwt_secret';
