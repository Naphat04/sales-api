import { NextResponse } from 'next/server'
import { checkAuth } from '@/lib/guard'
import { readDateRange } from '@/lib/date'
import { getSaleDetail, getSaleList,getSaleSummary, createNewService } from './sales.service'
import { type SaleFilter } from './sales.repository'

// หาใบขาย แล้วก้ product ของตาม sellerId
export async function getSaleDetailController(req: Request, idText: string) {

    // เช็ค user token
    const { user, error } = await checkAuth(req, ['admin', 'cashier'])
    if( error ) return error

    // รับ แปลง idtex number เพื่อเอามาเช็คค่า
    const saleId = Number(idText)
    if (!Number.isInteger(saleId) || saleId <= 0 || saleId > 2147483647) {
        return NextResponse.json({ error: 'Invalid id'}, { status: 400})
    }

    // หา sales แล้วก็ products
    const result = await getSaleDetail(saleId, Number(user.sub), (user.role))
    if(!result) {
        return NextResponse.json({ error: 'Sale not found'}, { status: 404 } )
    }

    return NextResponse.json({ data: result.sale, items: result.items })
}
// กึง บิลพร้อมกับ List ที่ต้องการ 
export async function getSaleListController(req: Request) {
    // เช็ค token
    const { user, error } = await checkAuth(req, ['admin', 'cashier'])
    if( error ) return error

     // 2. แบ่งหน้า
    const url = new URL(req.url)
    const page = Number(url.searchParams.get('page') || '1')
    const limit = Number(url.searchParams.get('limit') || '10')

    if (!Number.isInteger(page) || page < 1 || page > 100000) {
        return NextResponse.json({ error: 'Invalid page' }, { status: 400 })
    }
    if (!Number.isInteger(limit) || limit < 1 || limit > 100) {
        return NextResponse.json({ error: 'Invalid limit' }, { status: 400 })
    }

    // 3. เรียงลำดับ
    const sort = url.searchParams.get('sort') || 'date'
    const order = url.searchParams.get('order') || 'desc'

    if (sort !== 'date' && sort !== 'total') {
        return NextResponse.json({ error: 'Invalid sort' }, { status: 400 })
    }
    if (order !== 'asc' && order !== 'desc') {
        return NextResponse.json({ error: 'Invalid order' }, { status: 400 })
    }
    
    // ownerId?: number 
    // sellerId?: number 
    // search?: string 
    // start?: Date     
    // end?: Date  
    const filter: SaleFilter = {}


    //กรองตามผู้ขาย 
    const sellerIdText = url.searchParams.get('sellerId')
    if (sellerIdText) {
        const sellerId = Number(sellerIdText) 
        if (!Number.isInteger(sellerId) || sellerId < 1 || sellerId > 2147483647) {
            return NextResponse.json({ error: 'Invalid sellerId'}, { status: 400 })
        }
        filter.sellerId = sellerId
    }

    const search = url.searchParams.get('search')
    if (search) {
        if (search.length > 100) {
            return NextResponse.json({ error: 'Search too long'}, { status: 400})
        }
        filter.search = search
    }

    // กรองช่วงวันที่
    const range = readDateRange(url)
    if (range.error) {
        return NextResponse.json({ error: range.error}, { status: 400})
    }
    filter.start = range.start
    filter.end = range.end

    const options = { filter: filter, sort: sort, order: order, page: page, limit: limit}
    const result = await getSaleList(options, Number(user.sub), user.role)

    return NextResponse.json(result)
}

//สรุปยอดขายตาม from - to 
export async function getSaleSummaryController(req: Request) {
    const { user, error } = await checkAuth(req, ['admin', 'cashier'])
    if (error) return error

    const url = new URL(req.url)
    const filter: SaleFilter = {}

    const range = readDateRange(url)
    if (range.error) {
        return NextResponse.json({ error : range.error}, { status: 400})
    }

    filter.start = range.start
    filter.end  = range.end 
    
    // 3. ให้ service ทำงาน แล้วส่งคำตอบ
    const result = await getSaleSummary(filter, Number(user.sub), user.role)
    return NextResponse.json(result)
}

export async function createNewController(req: Request) {
    const { user, error } = await checkAuth(req, ['admin','cashier'])
    if (error) return error
    
    let body
    try {
        body = await req.json()
    } catch {
        return NextResponse.json({ error: 'Invalid body'}, {status: 400})
    }

    const items = body?.items

    if (!Array.isArray(items) || items.length == 0 || items.length > 500) {
        return NextResponse.json({ error: 'Invalid body'}, { status: 400})
    }

    const seen = new Set<number>()
    const result = []
    for (const item of items) {
        const productId = item?.productId
        const quantity = item?.quantity

        const NproductId = Number(productId)
        const Nquantity = Number(quantity)


        if (!Number.isInteger(NproductId) || NproductId < 1 || NproductId > 2147483647) {
            return NextResponse.json({error: 'Invalid body'}, {status: 400})
        }

        if (!Number.isInteger(Nquantity) || Nquantity < 1 || Nquantity > 50) {
            return NextResponse.json({ error: 'Invalid body'}, {status : 400})
        }

        if (seen.has(NproductId)) {
            return NextResponse.json({error: 'Duplicate productId'}, {status: 400})
        }
        seen.add(NproductId)
        
        result.push({ NproductId, Nquantity })
    }

    const reciveSatang = body?.reciveSatang
    const Nrecive = Number(reciveSatang)

    if (!Number.isInteger(Nrecive) || Nrecive < 1 || Nrecive > 10000000 ) {
        return NextResponse.json({ error: 'Invalid body'} , { status: 400})
    }

   
    
    const created = await createNewService(result ,Nrecive , Number(user.sub))

    if ('error' in created) {
        if (created.error === 'PRODUCT_NOT_FOUND') {
            return NextResponse.json({ error: 'Product not found' }, { status: 404 })
        }
        if (created.error === 'INSUFFICIENT_STOCK') {
            return NextResponse.json({ error: 'Insufficient stock' }, { status: 409 })
        }
        if (created.error === 'PAYMENT_NOT_ENOUGH') {
            return NextResponse.json({ error: 'PAYMENT_NOT_ENOUGH'}, { status: 400 })
        }
        return NextResponse.json({ error: 'Cannot create sale' }, { status: 400 })
    }

    return NextResponse.json({data: created}, {status : 201})

}




