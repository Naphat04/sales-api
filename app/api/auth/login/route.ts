import { loginController } from '@/modules/auth/auth.controller'
import { serverError } from '@/lib/error'
/**
 * @openapi
 * /api/auth/login:
 *   post:
 *     summary: Login เพื่อรับ access token
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           example: { username: user, password: password }
 *     responses:
 *       200: { description: ได้ accessToken }
 *       400: { description: body ไม่ถูกต้อง }
 *       401: { description: username หรือ password ผิด }
 */

export async function POST(req: Request) {
   try {
    return  await loginController(req)
   } catch (error) {
    return serverError(error)
   }
}