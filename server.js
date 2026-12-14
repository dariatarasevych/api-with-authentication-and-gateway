import 'dotenv/config';
import path from 'node:path';
import Fastify from 'fastify';
import fastifyStatic from '@fastify/static';
import { signToken, verifyToken} from './jwt.js';

const fastify = Fastify ({logger: true});

fastify.register(fastifyStatic, {root: path.join(import.meta.dirname, 'public')});

//authentication
fastify.post('/auth', async(request, reply) => {
    const { login, password } = request.body || {};

    if (login != process.env.USER_LOGIN || password != process.env.USER_PASSWORD) {
        return reply.code(401).send({ error: "Invalid login or password" });
    }

    const now = Math.floor(Date.now() / 1000);
    const payload = {login, iat: now, exp: now + 15 * 60};
    const token = signToken(payload, process.env.JWT_SECRET);
    return {token};
});

//token verification is a separate hook applied to all /api/* routes, preHandler
async function requireAuth(request, reply){
    const authHeader = request.headers.authorization;

    if(!authHeader || !authHeader.startsWith('Bearer ')) {
        return reply.code(401).send({error: 'Missing or invalid Authorization header'});
    }

    const token = authHeader.slice(7); //removes 'Bearer'
    const now = Math.floor(Date.now() / 1000);
    const payload = verifyToken(token, process.env.JWT_SECRET, now);

    if(!payload) {
        return reply.code(401).send({error: 'Invalid or expired token'});
    }

    request.user = payload;
}

//api gateway
fastify.get('/api/*', {preHandler:requireAuth}, async(request, reply) => {
    const targetUrl = `${process.env.EXTERNAL_API_URL}${request.url}`;
    try {
        const response = await fetch(targetUrl);
        if (!response.ok) {
            return reply.code(502).send({ error: 'External API returned an error' });
        }
        const data = await response.json();
        return reply.code(response.status).send(data);
    } catch (err){
        request.log.error(err);
        return reply.code(502).send({error: 'Failed to fetch data from external API'});
    }
});

export {fastify};
if(process.argv[1] === import.meta.filename) {
    await fastify.listen({port: 3000});
}