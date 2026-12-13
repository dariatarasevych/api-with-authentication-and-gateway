import 'dotenv/config';
import path from 'node:path';
import Fastify from 'fastify';
import fastifyStatic from '@fastify/static';

const fastify = Fastify ({logger: true});

fastify.register(fastifyStatic, {root: path.join(import.meta.dirname, 'public')});

await fastify.listen({port: 3000});