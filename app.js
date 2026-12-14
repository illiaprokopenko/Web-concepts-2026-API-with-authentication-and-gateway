import Fastify from 'fastify'
import fastifyStatic from '@fastify/static'
import path from 'node:path'
import { SignToken } from './jwt.js'

const fastify = Fastify({ logger: true});
const secret=process.env.JWT_SECRET

fastify.register(fastifyStatic, {
  root: path.join(import.meta.dirname, 'public')
})

fastify.get('/', function(request, reply)
{
    reply.sendFile('index.html', {maxAge: 0, immutable: false})
})


fastify.post('/auth', (request, reply) =>
{
  if(request.body === null || request.body === undefined)
  {
    return reply.status(401).send({ "message": 'Invalid credentials' });
  }

  const {login, password} = request.body;

  if (login !== process.env.USER_LOGIN || password !== process.env.USER_PASSWORD)
  {
    return reply.status(401).send({ "message": 'Invalid credentials' });
  }

  const iat = Math.floor(Date.now() / 1000);
  const exp = iat + 15 * 60;

  const payLoad = {
    login: login,
    iat: iat,
    exp: exp
  }

  const token = SignToken(secret, payLoad);

  return reply.status(200).send({"token": token})

})

fastify.listen({ port: 3000 }, function (err, address) {
  if (err) {
    fastify.log.error(err)
    process.exit(1)
  }
})
