import fs from 'fs';
import path from 'path';
import Fastify from 'fastify';

// Set up valid env variables before importing config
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

// Array to store captured routes
let capturedRoutes = [];

// Patch Fastify prototype before any app is built
const dummyInstance = Fastify();
const proto = Object.getPrototypeOf(dummyInstance);
const originalRoute = proto.route;

Object.defineProperty(proto, 'route', {
  value: function(routeOptions) {
    capturedRoutes.push({
      method: routeOptions.method,
      url: routeOptions.url,
      prefix: routeOptions.prefix,
      schema: routeOptions.schema ? JSON.parse(JSON.stringify(routeOptions.schema)) : null,
      handlerName: routeOptions.handler?.name || 'anonymous',
      preHandlerNames: Array.isArray(routeOptions.preHandler) 
        ? routeOptions.preHandler.map(h => h.name || 'anonymous')
        : (routeOptions.preHandler ? [routeOptions.preHandler.name || 'anonymous'] : [])
    });
    return originalRoute.call(this, routeOptions);
  },
  enumerable: false,
  writable: true,
  configurable: true
});

// Close the dummy instance
await dummyInstance.close();

async function collectFrom(appJsPath) {
  capturedRoutes = [];
  const { buildApp } = await import(appJsPath);
  const app = await buildApp();
  await app.ready();
  await app.close();
  return [...capturedRoutes];
}

async function run() {
  console.log('Collecting routes from Backend B (Dashboard)...');
  const pathB = './src/app.js';
  const routesB = await collectFrom(pathB);
  
  console.log('Collecting routes from Backend A (Customer/Vendor)...');
  const pathA = '../../user_vendor_backend/backend/src/app.js';
  const routesA = await collectFrom(pathA);
  
  fs.writeFileSync('C:\\Users\\ADITYA\\.gemini\\antigravity\\brain\\bce79b4b-285e-4bb5-aa3f-bdd992cb8583\\scratch\\routes_A.json', JSON.stringify(routesA, null, 2));
  fs.writeFileSync('C:\\Users\\ADITYA\\.gemini\\antigravity\\brain\\bce79b4b-285e-4bb5-aa3f-bdd992cb8583\\scratch\\routes_B.json', JSON.stringify(routesB, null, 2));
  
  console.log(`Routes collected successfully:`);
  console.log(`Backend A (Customer/Vendor): ${routesA.length}`);
  console.log(`Backend B (Dashboard): ${routesB.length}`);
}

run().catch(err => {
  console.error('Failed to collect routes:', err);
});
