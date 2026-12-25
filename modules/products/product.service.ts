import { creatProduct } from '@/modules/products/product.repository'

export async function createNewProductService(name: string, price: number, stock: number) {
    const result = await creatProduct(name, price, stock)
    return result
}