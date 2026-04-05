import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { createApp } from './index.js';

describe('webhook server', () => {
  const app = createApp();

  test('GET /health', async () => {
    const res = await request(app).get('/health').expect(200);
    assert.equal(res.body.ok, true);
  });

  test('POST /webhooks/pocketsflow returns 200', async () => {
    const res = await request(app)
      .post('/webhooks/pocketsflow')
      .set('Content-Type', 'application/json')
      .send({ event: 'customer.subscription.created', subscription: {} })
      .expect(200);
    assert.equal(res.text, 'OK');
  });
});
