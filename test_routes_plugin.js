import { buildApp } from './src/app.js';
import fastifyRoutes from '@fastify/routes';

process.env.NODE_ENV = 'test';
process.env.DB_HOST = 'localhost';
process.env.DB_PORT = '5432';
process.env.DB_NAME = 'postgres';
process.env.DB_USER = 'postgres';
process.env.DB_PASSWORD = 'postgres';
process.env.REDIS_HOST = 'localhost';
process.env.REDIS_PORT = '6379';
process.env.COOKIE_SECRET = 'testcookie_secret_16chars';
process.env.JWT_ACCESS_SECRET = 'testaccess_secret_32chars_long_long_long';
process.env.JWT_REFRESH_SECRET = 'testrefresh_secret_32chars_long_long_long';
process.env.LOG_LEVEL = 'error';

console.log('Building app...');
const app = await buildApp();

console.log('Registering fastify-routes...');
await app.register(fastifyRoutes);

console.log('Calling app.ready()...');
await app.ready();

console.log('Routes keys:', Object.keys(app.routes));
console.log('Total routes collected:', Object.keys(app.routes).length);

await app.close();
