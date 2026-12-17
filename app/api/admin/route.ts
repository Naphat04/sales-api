import { NextResponse } from 'next/server'
import { checkAuth } from '@/lib/guard'

/**
 * @openapi
 * /api/admin:
 *   get:
 *     summary: เฉพาะ admin
 *     tags: [Auth]
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: สำเร็จ }
 *       401: { $ref: '#/components/responses/Unauthorized' }
 *       403: { description: role ไม่มีสิทธิ์, content: { application/json: { schema: { $ref: '#/components/schemas/Error' } } } }
 */

//เช็ค token สำหรับ admin 
export async function GET(req: Request) {
    const { user, error } = await checkAuth(req, ['admin'])
    if (error) return error

    return NextResponse.json({ ok: 'Welcome admin ', userId: user.sub})
}