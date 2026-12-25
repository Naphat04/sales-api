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
 *     summary: เปิดบิลใหม่ รับเงินและทอนเงิน
 *     description: >
 *       ผู้ขายคือเจ้าของ token ราคาสินค้า ยอดรวม และเงินทอนถูกคำนวณที่ฝั่งเซิร์ฟเวอร์เสมอ
 *       เงินทุกช่องมีหน่วยเป็นสตางค์ (100 สตางค์ = 1 บาท)
 *       การบันทึกบิล รายการสินค้า และการตัดสต็อกทำในครั้งเดียว ถ้าขั้นไหนล้มเหลวจะไม่บันทึกอะไรเลย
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
 *                 description: รายการสินค้าในบิล ห้ามมี productId ซ้ำกัน
 *                 items:
 *                   type: object
 *                   required: [productId, quantity]
 *                   properties:
 *                     productId: { type: integer, minimum: 1 }
 *                     quantity: { type: integer, minimum: 1, maximum: 50 }
 *           example:
 *             items:
 *               - { productId: 1, quantity: 2 }
 *               - { productId: 2, quantity: 1 }
 *             reciveSatang: 100000
 *     responses:
 *       201:
 *         description: เปิดบิลสำเร็จ change คือรายการแบงก์และเหรียญที่ต้องทอน (ว่างถ้าจ่ายพอดี)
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
 *             example:
 *               data:
 *                 sale: { id: 51, sellerId: 2, totalSatang: 450, paidSatang: 100000, changeSatang: 99550, createdAt: "2026-12-25T03:00:00.000Z" }
 *                 items:
 *                   - { productId: 1, quantity: 2, unitPriceSatang: 100, lineSatang: 200 }
 *                   - { productId: 2, quantity: 1, unitPriceSatang: 250, lineSatang: 250 }
 *                 change:
 *                   - { value: 50000, type: banknote, count: 1 }
 *                   - { value: 10000, type: banknote, count: 4 }
 *                   - { value: 5000, type: banknote, count: 1 }
 *                   - { value: 2000, type: banknote, count: 2 }
 *                   - { value: 500, type: coin, count: 1 }
 *                   - { value: 50, type: coin, count: 1 }
 *       400:
 *         description: ข้อมูลที่ส่งมาไม่ถูกต้อง หรือรับเงินน้อยกว่ายอดบิล
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Error' }
 *             examples:
 *               invalidBody:
 *                 summary: body items หรือ reciveSatang ไม่ถูกต้อง
 *                 value: { error: Invalid body }
 *               duplicate:
 *                 summary: productId ซ้ำกันในบิลเดียว
 *                 value: { error: Duplicate productId }
 *               notEnough:
 *                 summary: รับเงินน้อยกว่ายอดบิล
 *                 value: { error: PAYMENT_NOT_ENOUGH }
 *       401:
 *         description: ไม่มี token หรือ token ใช้ไม่ได้
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Error' }
 *             example: { error: Unauthorized }
 *       404:
 *         description: ไม่พบสินค้าบางรายการ
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Error' }
 *             example: { error: Product not found }
 *       409:
 *         description: สต็อกสินค้าไม่พอ
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Error' }
 *             example: { error: Insufficient stock }
 */
export async function POST(req: Request) {
   try {
      return  await createNewController(req)
   } catch (error) {
      return serverError(error)
   }
}

