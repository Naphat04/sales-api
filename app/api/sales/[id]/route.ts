import { getSaleDetailController } from '@/modules/sales/sales.controller'
import { serverError } from '@/lib/error'

/**
 * @openapi
 * /api/sales/{id}:
 *   get:
 *     summary: รายละเอียดใบขาย
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - { in: path, name: id, required: true, schema: { type: integer } }
 *     responses:
 *       200: { description: ใบขายและรายการสินค้า }
 *       400: { description: id ไม่ถูกต้อง }
 *       401: { description: ไม่มี token หรือ token ใช้ไม่ได้ }
 *       404: { description: ไม่พบใบขาย }
 */

export async function GET(req: Request, context: {params: Promise<{id: string}> }) {

    try {
        const params = await context.params
        return   await getSaleDetailController(req, params.id)
    } catch (error) {
        return serverError(error)
    }
   
}