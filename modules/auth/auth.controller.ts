import { NextResponse } from 'next/server'
import { login } from './auth.service'

export async function loginController(req: Request) {
    // อ่าน body
    let body
    try {
        body = await req.json()
    } catch {
        return NextResponse.json({ error: 'Invalid body'}, { status: 400})
    }

    const username = body?.username
    const password = body?.password

    if( typeof username !== 'string' || typeof password !== 'string' || !username || !password) {
        return NextResponse.json({ error: 'Invalid body'}, { status: 400})
    }

    // เช็ค user/password ออก token 
    const token = await login(username, password)
    if(!token) {
        return NextResponse.json({ error: 'Invalid credentials'}, {status: 401})
    }

    return NextResponse.json({ accessToken: token, tokenType: 'Bearer', expiresIn: 3600})
}