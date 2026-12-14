import { NextResponse } from 'next/server'
import { checkAuth } from '@/lib/guard'


/**
 * @openapi
 * /api/me:
 *   get:
 *     summary: ข้อมูลผู้ใช้ที่ login อยู่
 *     tags: [Auth]
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200:
 *         description: userId และ role
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Me' }
 *       401: { $ref: '#/components/responses/Unauthorized' }
 */
export async function GET(req: Request) {
    const { user, error } =  await checkAuth(req)
    if (error) return error

    return NextResponse.json({ userId: user.sub, role: user.role })
}