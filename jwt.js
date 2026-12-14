import crypto from 'node:crypto';

//encodes a string to base64url format (for url and http headers)
function base64UrlEncode(str){
    return Buffer.from(str).toString('base64url');
}

//decodes a base64url string back into utf8 text
function base64UrlDecode(str) {
    return Buffer.from(str, 'base64url').toString('utf8');
}

//creates a signed jwt (header.payload.signature) using hmac-sha256
export function signToken(payload, secret){
    const header = {alg: 'HS256', typ: 'JWT'};

    const encodedHeader = base64UrlEncode(JSON.stringify(header));
    const encodedPayload = base64UrlEncode(JSON.stringify(payload));
    const data = `${encodedHeader}.${encodedPayload}`;

    //generate signature using the jwt secret from .env
    const signature = crypto.createHmac('sha256', secret).update(data).digest('base64url');

    return `${data}.${signature}`; //header.payload.signature --> encodedHeader.encodedPayload.signature
}

//verifies the jwt signature and exp time, returns payload or null
export function verifyToken(token, secret, nowInSeconds) {
    if(typeof token !== 'string') return null;
    const parts = token.split('.');
    if (parts.length !== 3) return null; //header, payload and signature

    const [encodedHeader, encodedPayload, signature] = parts;
    const data = `${encodedHeader}.${encodedPayload}`;

    const expectedSignature = crypto.createHmac('sha256', secret).update(data).digest('base64url');

    if(signature != expectedSignature) return null;

    try {
        const payload = JSON.parse(base64UrlDecode(encodedPayload)); //decode and parse the payload json
        if(typeof payload.exp !== 'number' || payload.exp <= nowInSeconds) { //reject if exp time is not number or already passed
            return null;
        }
        return payload; //{ login: ..., iat: ..., exp: ... }
    } catch {
        return null; //if json parsing fails
    }
}