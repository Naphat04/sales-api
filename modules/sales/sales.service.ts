import { findSaleById, findItemsBySaleId, countSales, findSales, sumSales, sumSalesBySeller, sumSalesByDay, SaleFilter } from './sales.repository'

export async function getSaleDetail(saleId: number, userId: number, role: string ) {
    const sale = await findSaleById(saleId)
    if (!sale) return null 

    if (role != 'admin' && sale.sellerId !== userId)  return null

    const items = await findItemsBySaleId(saleId)
    return { sale: sale, items: items, }
}

export type ListOptions = {
    filter: SaleFilter
    sort: string
    order: string
    page: number
    limit: number
}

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
        totalPages: Math.ceil(total/ options.limit),
    }
}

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