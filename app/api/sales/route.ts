import { getSaleListController, createNewController } from '@/modules/sales/sales.controller'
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


/**
 * @openapi
 * /api/sales:
 *   post:
 *     summary: เปิดบิลใหม่ (ผู้ขายคือเจ้าของ token ราคาและยอดรวมคำนวณจากฝั่งเซิร์ฟเวอร์)
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [items, reciveSatang]
 *             properties:
 *               reciveSatang: { type: integer, minimum: 1, maximum: 10000000, description: เงินที่รับมาจากลูกค้า หน่วยเป็นสตางค์ ต้องไม่น้อยกว่ายอดบิล }
 *               items:
 *                 type: array
 *                 minItems: 1
 *                 maxItems: 500
 *                 items:
 *                   type: object
 *                   required: [productId, quantity]
 *                   properties:
 *                     productId: { type: integer, minimum: 1 }
 *                     quantity: { type: integer, minimum: 1, maximum: 50 }
 *           example: { items: [{ productId: 1, quantity: 2 }, { productId: 3, quantity: 1 }], reciveSatang: 100000 }
 *     responses:
 *       201:
 *         description: เปิดบิลสำเร็จ (เงินทุกช่องเป็นสตางค์ change คือรายการแบงก์และเหรียญที่ต้องทอน)
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   type: object
 *                   properties:
 *                     sale: { type: object, properties: { id: { type: integer }, sellerId: { type: integer }, totalSatang: { type: integer }, paidSatang: { type: integer }, changeSatang: { type: integer }, createdAt: { type: string, format: date-time } } }
 *                     items:
 *                       type: array
 *                       items: { type: object, properties: { productId: { type: integer }, quantity: { type: integer }, unitPriceSatang: { type: integer }, lineSatang: { type: integer } } }
 *                     change:
 *                       type: array
 *                       items: { type: object, properties: { value: { type: integer, description: มูลค่าต่อชิ้น หน่วยสตางค์ }, type: { type: string, enum: [banknote, coin] }, count: { type: integer } } }
 *       400: { description: body ไม่ถูกต้อง productId ซ้ำกัน หรือรับเงินน้อยกว่ายอดบิล }
 *       401: { description: ไม่มี token หรือ token ใช้ไม่ได้ }
 *       404: { description: ไม่พบสินค้าบางรายการ }
 *       409: { description: สต็อกไม่พอ }
 */
export async function POST(req: Request) {
   try {
      return  await createNewController(req)
   } catch (error) {
      return serverError(error)
   }
}