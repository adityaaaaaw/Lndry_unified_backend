import Fastify from 'fastify';

let capturedRouteMethod = null;

Object.defineProperty(Object.prototype, 'route', {
  get() {
    return function(routeOptions) {
      console.log('INTERCEPTED ROUTE REGISTRATION:', routeOptions.method, routeOptions.url);
      return capturedRouteMethod.call(this, routeOptions);
    };
  },
  set(val) {
    capturedRouteMethod = val;
  },
  configurable: true
});

const app = Fastify();
app.get('/hacky-route', () => {});
await app.close();
