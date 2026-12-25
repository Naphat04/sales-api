import { createNewProduct } from '@/modules/products/product.controller'
import { serverError } from '@/lib/error'

export async function POST(req: Request) {
   try {
      return await createNewProduct(req)
   } catch (error) {
      return serverError(error)
   }
}