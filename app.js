import Fastify from 'fastify'
import fastifyStatic from '@fastify/static'
import path from 'node:path'
import { SignToken, VerifyToken } from './jwt.js'

const fastify = Fastify({ logger: true});
const secret=process.env.JWT_SECRET

fastify.register(fastifyStatic, {
  root: path.join(import.meta.dirname, 'public')
})

fastify.register(async function(instance, options)
{ 
  
  instance.addHook('onRequest', async function(request, reply)
  {

    const header = request.headers.authorization;
    
    if (typeof header !== "string")
    {
      return reply.status(401).send({ "message": 'Invalid token' })
    }

    const parts = header.split(" ")
    if(parts.length !== 2)
    {
      return reply.status(401).send({ "message": 'Invalid token' })
    }

    if (parts[0].toLowerCase() !== "bearer" || parts[1].length === 0)
    {
      return reply.status(401).send({ "message": 'Invalid token' })
    }

    const decodedToken = VerifyToken(parts[1], secret, Math.floor(Date.now() / 1000))

    if(decodedToken === null)
    {
      return reply.status(401).send({ "message": 'Invalid token' }) 
    }


  })

  instance.get('/products', async function(request, reply)
  {
    let page = Number(request.query.page)
    let limit = Number(request.query.limit)
    let search = request.query.search

    
    if (!Number.isInteger(limit) || limit <= 0)
    {
      limit = 10
    }

    if (!Number.isInteger(page) || page <= 0)
    {
      page = 1
    }
    
    const API_URL = new URL("/api/products", process.env.EXTERNAL_API_URL)

    API_URL.searchParams.set("page", page);
    API_URL.searchParams.set("limit", limit);
    
    if(typeof search === "string" && search.trim().length > 0)
    {
      API_URL.searchParams.set("search", search)
    }

    try
    {
    const response = await fetch(API_URL)

    if(!response.ok)
    {
      return reply.status(502).send({ "message": 'Bad Gateway' }) 
    }

    const data = await response.json()
    
    return reply.send(data)
    }
    catch(err)
    {
      return reply.status(502).send({"message": "Bad Gateway"})
    }
  })

},
{
    prefix: '/api'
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