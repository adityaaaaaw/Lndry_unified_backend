import Fastify from 'fastify';

const app = Fastify();
let current = app;
while (current) {
  if (Object.prototype.hasOwnProperty.call(current, 'route')) {
    console.log('Found route on:', current === app ? 'instance' : 'prototype');
    break;
  }
  current = Object.getPrototypeOf(current);
}

await app.close();
