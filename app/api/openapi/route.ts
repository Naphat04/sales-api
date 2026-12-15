import swaggerJsdoc from 'swagger-jsdoc'
import { isSwaggerEnabled } from '@/lib/swagger'

const int = { type: 'integer' }
const text = { type: 'string' }
const dateTime = { type: 'string', format: 'date-time' }

// สร้างรูปแบบ object และ array ให้เขียนสั้นลง
function object(properties: Record<string, unknown>) {
    return { type: 'object', properties: properties }
}

function list(items: unknown) {
    return { type: 'array', items: items }
}

// คำตอบแบบ error ทุกตัวมีหน้าตาเดียวกันคือ { error: "ข้อความ" }
function errorResponse(description: string) {
    return {
        description: description,
        content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } },
    }
}

const sale = object({ id: int, sellerId: int, sellerName: text, totalSatang: int, createdAt: dateTime })
const saleItem = object({ productId: int, productName: text, quantity: int, unitPriceSatang: int })

const schemas = {
    Error: object({ error: text }),
    Token: object({ accessToken: text, tokenType: text, expiresIn: int }),
    Me: object({ userId: text, role: { type: 'string', enum: ['admin', 'cashier'] } }),
    SaleList: object({ data: list(sale), page: int, limit: int, total: int, totalPages: int }),
    SaleDetail: object({ data: sale, items: list(saleItem) }),
    SaleSummary: object({
        saleCount: int,
        totalSatang: int,
        bySeller: list(object({ sellerId: int, sellerName: text, saleCount: int, totalSatang: int })),
        byDay: list(object({ date: { type: 'string', format: 'date' }, saleCount: int, totalSatang: int })),
    }),
}

const responses = {
    BadRequest: errorResponse('ค่าที่ส่งมาไม่ถูกต้อง'),
    Unauthorized: errorResponse('ไม่มี token หรือ token ใช้ไม่ได้'),
    NotFound: errorResponse('ไม่พบใบขาย'),
    ServerError: errorResponse('เกิดข้อผิดพลาดในระบบ'),
}

export async function GET() {
    if (!isSwaggerEnabled()) {
        return Response.json({ error: 'Notfound'}, {status: 404})
    }
    
    const spec = swaggerJsdoc({
        definition: {
            openapi: '3.0.3',
            info: {
                title: 'Sales API',
                version: '1.0.0',
                description: 'จำนวนเงินทุกช่องมีหน่วยเป็นสตางค์ (100 สตางค์ = 1 บาท)',
            },
            components: {
                securitySchemes: {
                    bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
                },
                schemas: schemas,
                responses: responses,
            },
        },
        apis: ['./app/api/**/route.ts'],
    })
    return Response.json(spec)
}
