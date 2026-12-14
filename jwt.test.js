import test from 'node:test';
import assert from 'node:assert/strict';
import { signToken, verifyToken } from './jwt.js';

const SECRET = 'test-secret-key';

//1. Valid token: returns the original payload
test('signToken and verifyToken return payload for a valid token', () => {
    const payload = {login: 'daria', iat: 1000, exp: 1900};
    const token = signToken(payload, SECRET);
    const result = verifyToken(token, SECRET, 1500);
    assert.deepEqual(result, payload);
});

//2. Wrong secret: returns -> null
test('verifyToken returns null for wrong secret', () => {
    const payload = {login: 'daria', iat: 1000, exp: 1900};
    const token = signToken(payload, SECRET);
    const result = verifyToken(token, 'wrong-secret', 1500);
    assert.equal(result, null);
});

//3. Fake payload: someone changed the middle part -> null
test('verifyToken returns null for fake payload', () => {
    const payload = {login: 'daria', iat: 1000, exp: 1900};
    const token = signToken(payload, SECRET);

    const parts = token.split('.');
    const fakePayload = Buffer.from(JSON.stringify({login: 'someone', exp: 9999})).toString('base64url');
    const fakeToken = `${parts[0]}.${fakePayload}.${parts[2]}`;

    const result = verifyToken(fakeToken, SECRET, 1500);
    assert.equal(result, null);
});

//4. Expired token: current time >= exp -> null
test('verifyToken returns null for expired token', () => {
    const payload = {login: 'daria', iat: 1000, exp: 1900};
    const token = signToken(payload, SECRET);

    assert.equal(verifyToken(token, SECRET, 1900), null);
    assert.equal(verifyToken(token, SECRET, 2000), null);
});

//5. Not valid token format: broken structure -> null
test('verifyToken returns null for broken structure token', () => {
    assert.equal(verifyToken('not.valid.token.format', SECRET, 1500), null);
    assert.equal(verifyToken('only-one-part', SECRET, 1500), null);
    assert.equal(verifyToken('', SECRET, 1500), null);
    assert.equal(verifyToken(null, SECRET, 1500), null);
});