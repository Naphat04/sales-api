import { checkAuth } from '@/lib/guard'
import { createNewProductService } from '@/modules/products/product.service'
import { NextResponse} from 'next/server'

export async function createNewProduct(req: Request) {
    const {  error } = await checkAuth(req, ['admin'])
    if (error) return error

    let body 
    try {
        body = await req.json()
    } catch {
        return NextResponse.json({ error : 'Invaild body '}, { status: 400 })
    }

    const name = typeof body?.name === 'string'? body.name.trim() : ''
    const stock = body?.stock
    const price = body?.price

    if ( name.length > 100 || name.length < 1 ) {
        return NextResponse.json({ error : 'Invaild body'}, { status: 400})
    }

    if (!Number.isInteger(stock) || stock < 0 || stock > 100000 ) {
        return NextResponse.json({ error: 'Invaild body '}, { status: 400})
    }

    if(!Number.isInteger(price) || price < 1 || price > 100000) {
        return NextResponse.json({error: 'Invaild body'}, {status: 400})
    }

    const [result] = await createNewProductService(name, price,stock)
    return NextResponse.json({ data:  result}, { status: 201})
    

}
    