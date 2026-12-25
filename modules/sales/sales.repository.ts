import { and, asc, count, desc, eq, gte, ilike, inArray, lt, sql, sum,  } from 'drizzle-orm'
import { db } from '@/db'
import { sales, users, saleItems, products } from '@/db/schema'  



// ใบเสร็จหนึ่งใบ กับ ชื่อคนขาย
export async function findSaleById(saleId: number) {
    const result = await db
    .select({
        id: sales.id,
        sellerId: sales.sellerId,
        sellerName: users.username,
        totalSatang: sales.totalSatang,
        createdAt: sales.createdAt,
    })
    .from(sales)
    .innerJoin(users, eq(sales.sellerId, users.id))
    .where(eq(sales.id, saleId))

    return result[0]
}

// หาขอจาก seleId
export async function findItemsBySaleId(saleId: number) {
    return db
    .select({
        productId: saleItems.productId,
        productName: products.name,
        quantity: saleItems.quantity,
        unitPriceSatang: saleItems.unitPriceSatang,
    })
    .from(saleItems)
    .innerJoin(products, eq(saleItems.productId , products.id))
    .where(eq(saleItems.saleId, saleId))
}

// ใครล็อคอิน บิลของใครที่เลือก ชื่อสินค้า เริ่ม จบ วันไหน 
export type SaleFilter = {
    ownerId?: number // จำกัดให้เห็นเฉพาะของคนนี้
    sellerId?: number // ผูัขายที่เลือกจาก ?sellerId
    search?: string // ชื่อสินค้า
    start?: Date // ตั้งแต่วันนี้
    end?: Date // ก่อนเวลานี้ 
}

function buildCondition(filter: SaleFilter) {
    const conditions = []

    if(filter.ownerId) conditions.push(eq(sales.sellerId, filter.ownerId))
    if(filter.sellerId) conditions.push(eq(sales.sellerId, filter.sellerId))
    if(filter.start) conditions.push(gte(sales.createdAt, filter.start))
    if(filter.end) conditions.push(lt(sales.createdAt, filter.end))

    if (filter.search) {
        const text = filter.search
        .replaceAll('\\', '\\\\')
        .replaceAll('%', '\\%')
        .replaceAll('_', '\\_')

        const matchedIds = db
        .select({ saleId: saleItems.saleId})
        .from(saleItems)
        .innerJoin(products, eq(saleItems.productId, products.id))
        .where(ilike(products.name, `%${text}%`))

        conditions.push(inArray(sales.id, matchedIds))
    }
    // แตก array แล้วทำการ and
    return and(...conditions)

}
// นับใบขายทั้งหมดที่ตรงเงื่อนไข 
 export async function countSales(filter: SaleFilter) {
        const result = await db
        .select({ total: count()})
        .from(sales)
        .where(buildCondition(filter))

        return result[0].total
    }

// ดึงใบขาย 1 หน้า 
export async function findSales(filter: SaleFilter, sort: string, order: string, limit: number, offset: number) {
    let sortBy = desc(sales.createdAt)
    if (sort === 'date' && order === 'asc') sortBy = asc(sales.createdAt)
    if (sort === 'total' && order === 'desc') sortBy = desc(sales.totalSatang)
    if (sort === 'total' && order === 'asc') sortBy = asc(sales.totalSatang)

    return db
    .select({
        id: sales.id,
        sellerId: sales.sellerId,
        sellerName: users.username,
        totalSatang: sales.totalSatang,
        createdAt: sales.createdAt,
    })
    .from(sales)
    .innerJoin(users, eq(sales.sellerId, users.id))
    .where(buildCondition(filter))
    .orderBy(sortBy, desc(sales.id))
    .limit(limit)
    .offset(offset)
}
//ยอดรวทั้งหมด
export async function sumSales(filter: SaleFilter) {
    const result = await db 
    .select({ saleCount: count(), totalSatang: sum(sales.totalSatang)})
    .from(sales)
    .where(buildCondition(filter))
    // sum() คืนค่าเป็นข้อความ (หรือ null ถ้าไม่มีข้อมูล ) จึงแปลงเป็นตัวเลข
    return {
        salecount: result[0].saleCount,
        totalSatang: Number(result[0].totalSatang),
    }
}

// ยอดแยกตามผู้ขาย 
export async function sumSalesBySeller(filter: SaleFilter) {
    const result = await db
    .select({
        sellerId: sales.sellerId,
        sellerName: users.username,
        saleCount: count(),
        totalSatang: sum(sales.totalSatang),
    })
    .from(sales)
    .innerJoin(users, eq(sales.sellerId, users.id))
    .where(buildCondition(filter))
    .groupBy(sales.sellerId, users.username)
    .orderBy(sales.sellerId)

    return result.map((row) => ({
        sellerId: row.sellerId,
        sellerName: row.sellerName,
        saleCount: row.saleCount,
        totalSatang: Number(row.totalSatang),
    }))
}

// ยอดแยกตามวันเวลาไทย

export async function sumSalesByDay(filter: SaleFilter) {
    const thaiDay = sql<string>`to_char(${sales.createdAt} at time zone 'Asia/Bangkok', 'YYYY-MM-DD')`

    const result = await db
    .select({ date: thaiDay, saleCount: count(), totalSatang: sum(sales.totalSatang)})
    .from(sales)
    .where(buildCondition(filter))
    .groupBy(thaiDay)
    .orderBy(thaiDay)

    return result.map((row) => ({
        date: row.date,
        saleCount: row.saleCount,
        totalSatang: Number(row.totalSatang),
    }))
}

export async function findItemById(ids: number[]) {
    const result = await db 
    .select({
        id: products.id,
        name: products.name,
        price: products.priceSatang,
        stock:  products.stock
    })
    .from(products)
    .where(inArray(products.id , ids))

    return result
}

export type NewSaleLine = { productId: number, quantity: number, unitPriceSatang: number }

export async function creatSales(userId: number, totalSatang: number, lines: NewSaleLine[], recive: number, finalRecive: number) {
    return db.transaction(async (tx) => {
      
        const ids = lines.map((l) => l.productId)
        // เราจะได้ตัวของ products.id and products.stock ที่มาจาก db โดยดึงเอามาเฉพาะค่าที่ถูกอิงมาจาก lines แล้วเรียงจากน้อยไปมาก
        const locked = await tx
            .select({ id: products.id, stock: products.stock})
            .from(products)
            .where(inArray(products.id, ids))
            .orderBy(products.id)
            .for('update')

                // จับเรียงมันตรงกัน แล้วทำการเช็คว่า มากว่า stock จริงหรือเปล่า 
                for (const line of lines) {
                    const product = locked.find((p) => p.id === line.productId)
                if (!product || product.stock < line.quantity)
                    return { error: 'INSUFFICIENT_STOCK' }
                }
            
            const result = await tx
            .insert(sales)
            .values({sellerId: userId, totalSatang: totalSatang, paidSatang: recive, changeSatang: finalRecive})
            .returning()
            const sale = result[0]

            for (const line of lines ) {
                await tx.insert(saleItems).values({
                    saleId: sale.id,
                    productId: line.productId,
                    quantity: line.quantity,
                    unitPriceSatang: line.unitPriceSatang
                })

                await tx
                .update(products)
                .set({ stock: sql`${products.stock} - ${line.quantity}`})
                .where(eq(products.id , line.productId))
                
            }
            return sale
    })
        
}

