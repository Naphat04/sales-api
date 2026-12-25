import bcrypt from 'bcryptjs'
import { db } from '@/db'
import { users, products, sales, saleItems } from '@/db/schema'
import { requireEnv } from '@/lib/env'

const demoPassword = requireEnv('SEED_PASSWORD')
const randInt = (min: number, max: number) =>
  Math.floor(Math.random() * (max - min + 1)) + min

const DAY_MS = 24 * 60 * 60 * 1000

async function main() {
  await db.transaction(async (tx) => {
    // 1) ล้างข้อมูลเก่า เรียงจาก "ลูก" ไป "แม่" เพราะมี foreign key
    await tx.delete(saleItems)
    await tx.delete(sales)
    await tx.delete(products)
    await tx.delete(users)

    // 2) users: ใช้รหัสผ่านเดียวกัน (เฉพาะ dev) hash ครั้งเดียวพอ
    const passwordHash = await bcrypt.hash(demoPassword, 10)
    const insertedUsers = await tx
      .insert(users)
      .values([
        { username: 'admin', passwordHash, role: 'admin' },
        { username: 'cashier1', passwordHash, role: 'cashier' },
        { username: 'cashier2', passwordHash, role: 'cashier' },
      ])
      .returning()
    const cashiers = insertedUsers.filter((u) => u.role === 'cashier')

    // 3) products: ราคาเป็นสตางค์ (4500 = 45.00 บาท)
    const insertedProducts = await tx
      .insert(products)
      .values([
        { name: 'น้ำดื่ม 600ml', priceSatang: 700, stock: 500 },
        { name: 'ข้าวกล่อง', priceSatang: 4500, stock: 200 },
        { name: 'กาแฟกระป๋อง', priceSatang: 1500, stock: 300 },
        { name: 'ขนมปังไส้ครีม', priceSatang: 1200, stock: 250 },
        { name: 'มาม่าคัพ', priceSatang: 1800, stock: 400 },
        { name: 'นมกล่อง', priceSatang: 1400, stock: 350 },
        { name: 'ขนมมันฝรั่ง', priceSatang: 2000, stock: 300 },
        { name: 'ไข่ต้ม', priceSatang: 1000, stock: 150 },
      ])
      .returning()

    // 4) sales: 50 บิล กระจายในช่วง 30 วันที่ผ่านมา
    for (let i = 0; i < 50; i++) {
      const seller = cashiers[randInt(0, cashiers.length - 1)]
      const createdAt = new Date(Date.now() - Math.random() * 30 * DAY_MS)

      // สุ่มเลือกสินค้า 1-4 ชิ้นที่ "ไม่ซ้ำกัน"
      const picked = [...insertedProducts]
        .sort(() => Math.random() - 0.5)
        .slice(0, randInt(1, 4))

      const lines = picked.map((p) => ({
        productId: p.id,
        quantity: randInt(1, 5),
        unitPriceSatang: p.priceSatang,
      }))
      const totalSatang = lines.reduce(
        (sum, l) => sum + l.unitPriceSatang * l.quantity,
        0,
      )
      const steps = [0, 2000, 5000, 10000, 50000]
      const step = steps[i % 5]
      const paidSatang = step === 0 ? totalSatang : Math.ceil(totalSatang / step ) * step
      const changeSatang = paidSatang - totalSatang

      const [sale] = await tx
        .insert(sales)
        .values({ sellerId: seller.id, totalSatang,paidSatang, changeSatang, createdAt })
        .returning()

      await tx.insert(saleItems).values(lines.map((l) => ({ ...l, saleId: sale.id })))
    }
  })
}

main()
  .then(() => {
    console.log('seed done')
    process.exit(0)
  })
  .catch((err) => {
    console.error(err)
    process.exit(1)
  })