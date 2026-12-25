import { sql } from 'drizzle-orm'
import { pgTable, pgEnum, serial, integer, text, timestamp, index, check, } from 'drizzle-orm/pg-core'

export const roleEnum = pgEnum('role', ['admin', 'cashier'])

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  username: text('username').notNull().unique(),
  passwordHash: text('password_hash').notNull(),
  role: roleEnum('role').notNull().default('cashier'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})

export const products = pgTable('products', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  priceSatang: integer('price_satang').notNull(),
  stock: integer('stock').notNull().default(0),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
}, (t) => [
  check('products_stock_nonneg', sql`${t.stock} >= 0`),
  check('products_price_nonneg', sql`${t.priceSatang} >= 0`),
])

export const sales = pgTable('sales', {
  id: serial('id').primaryKey(),
  sellerId: integer('seller_id').notNull().references(() => users.id),
  totalSatang: integer('total_satang').notNull(),
  // เงินที่รับมา และเงินทอน (สตางค์) เว้นว่างได้ก่อน เพราะบิลเก่ายังไม่มีค่า
  paidSatang: integer('paid_satang').notNull(),
  changeSatang: integer('change_satang').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
}, (t) => [
  index('sales_created_at_idx').on(t.createdAt),
  index('sales_seller_id_idx').on(t.sellerId),
])

export const saleItems = pgTable('sale_items', {
  id: serial('id').primaryKey(),
  saleId: integer('sale_id').notNull().references(() => sales.id, { onDelete: 'cascade' }),
  productId: integer('product_id').notNull().references(() => products.id),
  quantity: integer('quantity').notNull(),
  unitPriceSatang: integer('unit_price_satang').notNull(),
}, (t) => [
  index('sale_items_sale_id_idx').on(t.saleId),
  check('sale_items_quantity_positive', sql`${t.quantity} > 0`),
])