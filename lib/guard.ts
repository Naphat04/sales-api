import { NextResponse } from 'next/server'
import { verifyToken, type TokenPayload } from '@/lib/auth'

type Role = 'admin' | 'cashier'

// เช็ค token
export async function checkAuth(req: Request, allowedRoles: Role[] = []) {
    const header = req.headers.get('authorization')
    if (!header || !header.startsWith('Bearer ')) {
        return { user: null, error: unauthorized() }
    }

    const token = header.replace('Bearer ', '')

    let user: TokenPayload
    try {
        user = await verifyToken(token)
    } catch {
        return { user: null, error: unauthorized() }
    }

    if (allowedRoles.length > 0 && !allowedRoles.includes(user.role )) {
        return { user: null , error: NextResponse.json({ error: 'Forbidden'}, { status: 403 })}
    }

    return { user, error: null}
}

function unauthorized() {
    return NextResponse.json({ error : 'Unauthorized'}, { status: 401})
}