    import {test} from 'node:test'
    import assert from 'node:assert/strict'
    import { SignToken, VerifyToken } from './jwt.js'

    test("JWT testing",() =>
    {
        const secret = "testSecret";
        const login = "testUser"
        const iat = 1000
        const exp = 1900
        const time = 1500
        
        const payLoad = 
        {
            login: login,
            iat: iat,
            exp: exp
        }

        const wrongSecret = "falseSecret"
        const outDatingTime = 2100;
        const falseToken = "I am not a true token >:("
        const InTimeTime = exp - 1

        const missingPlayLoad = 
        {
            iat: iat,
            exp: exp
        }

        
        const token = SignToken(secret, payLoad)
        const result = VerifyToken(token, secret, time)
        const wrongResult = VerifyToken(token, wrongSecret, time)
        const outDatingResult = VerifyToken(token, secret, outDatingTime)
        const falseTokenResult = VerifyToken(falseToken, secret, time) 
        const missingToken = SignToken(secret, missingPlayLoad) 
        const missingResultToken = VerifyToken(missingToken, secret, time)
        const InTimeResult = VerifyToken(token, secret, InTimeTime) 
        const OutTimeResult = VerifyToken(token, secret, exp);

        assert.strictEqual(typeof token, "string");
        assert.ok(token.length > 0)
        assert.strictEqual(token.split('.').length, 3);
        assert.deepStrictEqual(result, payLoad);
        assert.strictEqual(wrongResult, null);
        assert.strictEqual(outDatingResult, null);
        assert.strictEqual(falseTokenResult, null);
        assert.strictEqual(missingResultToken, null);
        assert.deepStrictEqual(InTimeResult, payLoad);
        assert.strictEqual(OutTimeResult, null);
    })