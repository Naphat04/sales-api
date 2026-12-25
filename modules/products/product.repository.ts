import { and, asc, count, desc, eq, gte, ilike, inArray, lt, sql, sum,  } from 'drizzle-orm'
import { db } from '@/db'
import { sales, users, saleItems, products } from '@/db/schema'  

export async function creatProduct(Productname: string, price: number, stock: number) {
    const result = await db
    .insert(products)
    .values({ name: Productname , stock: stock, priceSatang: price})
    .returning()

    return (result)
}
