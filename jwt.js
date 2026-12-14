import jwt from 'jsonwebtoken'

export function SignToken(secret, payLoad)
{
    const token = jwt.sign(payLoad, secret)

    return token
}
