import dotenv from "dotenv";
dotenv.config();

import { createClient } from 'redis';

const client = createClient({
    username: process.env.REDIS_CLIENT,
    password: process.env.REDIS_PASS,
    socket: {
        host: process.env.REDIS_HOST,
        port: process.env.REDIS_PORT
    }
});

client.on('error', err => console.log('Redis Client Error', err));

await client.connect();

await client.set('foo', 'bar');

export default client


