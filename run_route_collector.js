import fs from 'fs';
import path from 'path';

// Set up env variables before importing config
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

global.capturedRoutes = [];

const mockFastifyCode = `
import originalFastify from 'fastify';
export default function Fastify(opts) {
  const app = originalFastify(opts);
  app.addHook('onRoute', (routeOpts) => {
    global.capturedRoutes.push({
      method: routeOpts.method,
      url: routeOpts.url,
      prefix: routeOpts.prefix,
      schema: routeOpts.schema ? JSON.parse(JSON.stringify(routeOpts.schema)) : null,
      handlerName: routeOpts.handler?.name || 'anonymous',
      preHandlerNames: Array.isArray(routeOpts.preHandler) 
        ? routeOpts.preHandler.map(h => h.name || 'anonymous')
        : (routeOpts.preHandler ? [routeOpts.preHandler.name || 'anonymous'] : [])
    });
  });
  return app;
}
`;

async function run() {
  const dirB = 'c:\\Users\\ADITYA\\OneDrive\\Documents\\Lndry_master_backend\\dashboard_backend\\LNDRY-Backend-main';
  const dirA = 'c:\\Users\\ADITYA\\OneDrive\\Documents\\Lndry_master_backend\\user_vendor_backend\\backend';
  
  // 1. Write mock_fastify.js to B's src folder
  fs.writeFileSync(path.join(dirB, 'src', 'mock_fastify.js'), mockFastifyCode);
  
  // 2. Create B's app_temp.js
  const appCodeB = fs.readFileSync(path.join(dirB, 'src', 'app.js'), 'utf8');
  const tempAppCodeB = appCodeB.replace("import Fastify from 'fastify'", "import Fastify from './mock_fastify.js'");
  fs.writeFileSync(path.join(dirB, 'src', 'app_temp.js'), tempAppCodeB);
  
  // 3. Create A's app_temp.js
  const appCodeA = fs.readFileSync(path.join(dirA, 'src', 'app.js'), 'utf8');
  const tempAppCodeA = appCodeA.replace("import Fastify from 'fastify'", "import Fastify from '../../../dashboard_backend/LNDRY-Backend-main/src/mock_fastify.js'");
  fs.writeFileSync(path.join(dirA, 'src', 'app_temp.js'), tempAppCodeA);
  
  try {
    console.log('Collecting routes from Backend B (Dashboard)...');
    global.capturedRoutes = [];
    const { buildApp: buildAppB } = await import('./src/app_temp.js');
    const appB = await buildAppB();
    await appB.ready();
    await appB.close();
    const routesB = [...global.capturedRoutes];
    fs.writeFileSync('C:\\Users\\ADITYA\\.gemini\\antigravity\\brain\\bce79b4b-285e-4bb5-aa3f-bdd992cb8583\\scratch\\routes_B.json', JSON.stringify(routesB, null, 2));
    console.log(`Backend B: collected ${routesB.length} routes.`);
    
    console.log('Collecting routes from Backend A (Customer/Vendor)...');
    global.capturedRoutes = [];
    const { buildApp: buildAppA } = await import('../../user_vendor_backend/backend/src/app_temp.js');
    const appA = await buildAppA();
    await appA.ready();
    await appA.close();
    const routesA = [...global.capturedRoutes];
    fs.writeFileSync('C:\\Users\\ADITYA\\.gemini\\antigravity\\brain\\bce79b4b-285e-4bb5-aa3f-bdd992cb8583\\scratch\\routes_A.json', JSON.stringify(routesA, null, 2));
    console.log(`Backend A: collected ${routesA.length} routes.`);
    
  } finally {
    // Cleanup files
    fs.unlinkSync(path.join(dirB, 'src', 'mock_fastify.js'));
    fs.unlinkSync(path.join(dirB, 'src', 'app_temp.js'));
    fs.unlinkSync(path.join(dirA, 'src', 'app_temp.js'));
    console.log('Temporary files cleaned up.');
  }
}

run().catch(err => {
  console.error('Failed to run route collection:', err);
});
