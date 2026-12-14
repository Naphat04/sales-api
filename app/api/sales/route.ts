import { getSaleListController } from '@/modules/sales/sales.controller'
import { serverError } from '@/lib/error'
/**
 * @openapi
 * /api/sales:
 *   get:
 *     summary: รายการใบขาย
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - { in: query, name: page, schema: { type: integer, default: 1 } }
 *       - { in: query, name: limit, schema: { type: integer, default: 10 } }
 *       - { in: query, name: sort, schema: { type: string, enum: [date, total] } }
 *       - { in: query, name: order, schema: { type: string, enum: [asc, desc] } }
 *       - { in: query, name: sellerId, schema: { type: integer } }
 *       - { in: query, name: search, schema: { type: string } }
 *       - { in: query, name: from, schema: { type: string, format: date } }
 *       - { in: query, name: to, schema: { type: string, format: date } }
 *     responses:
 *       200: { description: รายการใบขาย }
 *       400: { description: ค่าที่ส่งมาไม่ถูกต้อง }
 *       401: { description: ไม่มี token หรือ token ใช้ไม่ได้ }
 */

export async function GET(req: Request) {
   try {
      return  await getSaleListController(req)
   } catch (error) {
      return serverError(error)
   }
}