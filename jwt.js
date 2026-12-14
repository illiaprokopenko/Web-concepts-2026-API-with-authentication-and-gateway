import jwt from 'jsonwebtoken'

export function SignToken(secret, payLoad)
{
    const token = jwt.sign(payLoad, secret)

    return token
}

export function VerifyToken(jwtToken, secret, time)
{
    try
    {
        const decoded = jwt.verify(jwtToken, secret, {clockTimestamp: time, algorithms: [ "HS256" ]})
        
        if (typeof decoded.login !== "string" || !Number.isInteger(decoded.iat) || !Number.isInteger(decoded.exp))
        {
            return null
        }

        return decoded;
    }
    catch(err)
    {
        return null;
    }
}