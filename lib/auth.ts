import { SignJWT, jwtVerify } from 'jose'
import { requireEnv } from '@/lib/env'

const secret = new TextEncoder().encode(requireEnv('JWT_SECRET'))

export type TokenPayload = { sub: string; role: 'admin' | 'cashier' }

export async function signToken(userId: number, role: 'admin' | 'cashier') {
    return new SignJWT({ role }) 
    .setProtectedHeader({ alg: 'HS256'})
    .setSubject(String(userId))
    .setIssuedAt()
    .setExpirationTime('1h')
    .sign(secret)
}

export async function verifyToken(token: string) {
    const { payload } = await jwtVerify(token, secret, {
        algorithms: ['HS256'],
    }) 
    return payload as unknown as TokenPayload
}