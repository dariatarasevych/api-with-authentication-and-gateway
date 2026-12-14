import test from 'node:test';
import assert from 'node:assert/strict';
import { fastify } from './server.js';
import { signToken } from './jwt.js';

process.env.JWT_SECRET ||= 'test-secret';
process.env.EXTERNAL_API_URL ||= 'https://example.com';

//1. valid token -> server allows request and returns stub(data)
test('GET /api/products works with stubbed fetch', async (t) => {
    t.mock.method(globalThis, 'fetch', async () => ({
        ok: true,
        status: 200,
        json: async () => ({data: ['phone']})
    }));

    const now = Math.floor(Date.now() / 1000);
    const token = signToken({login: 'daria', exp: now + 900}, process.env.JWT_SECRET);

    const res = await fastify.inject({
        method: 'GET',
        url: '/api/products',
        headers: {authorization: `Bearer ${token}`}
    });

    assert.equal(res.statusCode, 200);
    assert.deepEqual(res.json(), {data: ['phone']});
});

//2. missing token -> server rejects with 401
test('GET /api/products returns 401 without token', async () => {
    const res = await fastify.inject({
        method: 'GET',
        url: '/api/products'
    });

assert.equal(res.statusCode, 401);
});
