import { getSaleSummaryController } from '@/modules/sales/sales.controller'
import { serverError } from '@/lib/error'
/**
 * @openapi
 * /api/sales/summary:
 *   get:
 *     summary: สรุปยอดขาย
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - { in: query, name: from, schema: { type: string, format: date } }
 *       - { in: query, name: to, schema: { type: string, format: date } }
 *     responses:
 *       200: { description: ยอดรวมและยอดแยกตามคนขายกับวัน }
 *       400: { description: วันที่ไม่ถูกต้อง }
 *       401: { description: ไม่มี token หรือ token ใช้ไม่ได้ }
 */

export async function GET(req: Request) {
    try {
        return await getSaleSummaryController(req)
    } catch (error) {
        return serverError(error)
    }
}