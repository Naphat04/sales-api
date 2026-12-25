import { findSaleById, findItemsBySaleId, countSales, findSales, sumSales, sumSalesBySeller, sumSalesByDay, SaleFilter, findItemById, creatSales } from './sales.repository'
import { makeChange } from '@/lib/change'
// หาบิล กับ products ตาม sallerId
export async function getSaleDetail(saleId: number, userId: number, role: string ) {
    const sale = await findSaleById(saleId)
    if (!sale) return null 
    
     
    // admin ดูได้ตลอดแต่ cashier ต้องตาม seller.id นั้นเอง
    if (role != 'admin' && sale.sellerId !== userId)  return null

    const items = await findItemsBySaleId(saleId)
    return { sale: sale, items: items, }
}
// ชุดคำสั่งทั้งหดที่ service ต้องใช้ตอนดึง รายการบิล ว่่า จำแนกจากอะไร เรียงจากมากไปน้อย หน้าไหน กี่แผ่น 
export type ListOptions = {
    filter: SaleFilter // ชุดคำสั่ง ว่าใครเจ้าของ ขอบิลใคร เซิจชื่ออไร เริ่มวันไหน จบวันไหน
    sort: string 
    order: string
    page: number
    limit: number
}

// ดึงบิลตาม list ที่ได้มาจาก controller 
export async function getSaleList(options: ListOptions, userId: number, role: string) {
    const filter = options.filter

    if ( role !== 'admin') {
        filter.ownerId = userId
    }

    const total = await countSales(filter)

    const offset = (options.page - 1 ) * options.limit
    const data = await findSales(filter, options.sort, options.order, options.limit, offset)

    return { 
        data: data,
        page: options.page,
        limit: options.limit,
        total: total,
        totalPages: Math.ceil(total/ options.limit), // จำนวนบิลทั้งหมดหารด้วยจำนวนต่อหน้าแล้วปัดดขึ้น
    }
}

// คิดค่ารวมของของใบเสร็จ บิลกี่ใบ ยอดรวมเท่าไหร่ จากใคร วันไหน 
export async function getSaleSummary(filter: SaleFilter, userId: number, role: string) {
    if (role !== 'admin') {
        filter.ownerId = userId
    }

    const total = await sumSales(filter)
    const bySeller = await sumSalesBySeller(filter)
    const byDay = await sumSalesByDay(filter)

    return {
        saleCount: total.salecount,
        totalSatang: total.totalSatang,
        bySeller: bySeller,
        byDay: byDay,
    }
}

export type NewSaleItems = { NproductId: number, Nquantity: number}

export async function createNewService(items: NewSaleItems[], recive: number , userId: number) {

   const ids = items.map(i => i.NproductId)
   

   const findProduct = await findItemById(ids)
   
   if( findProduct.length !== ids.length) {
        return { error: 'PRODUCT_NOT_FOUND' }
   }
    let totaSatang = 0
    const lines = []

   for (const item of items) {
    const product = findProduct.find(i => i.id === item.NproductId) 
        if (!product || product.stock < item.Nquantity) {
            return { error: 'INSUFFICIENT_STOCK' }
        }
        const lineSatang = product.price * item.Nquantity 
        lines.push({ productId: item.NproductId, quantity: item.Nquantity, unitPriceSatang: product.price, lineSatang })
        totaSatang += lineSatang
   }
   
   if (recive < totaSatang ) {
    return { error: 'PAYMENT_NOT_ENOUGH'}
   }

   const finalRecive = recive - totaSatang
   const changeResult = makeChange(finalRecive)

   if(!changeResult) return { error: 'can not give you a change'}

   const sale = await creatSales(userId, totaSatang, lines, recive, finalRecive )
   if ('error' in sale) return { error: sale.error }
   return { sale: sale, items: lines, change: changeResult.items }
  
}

