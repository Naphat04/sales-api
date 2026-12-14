import { NextResponse, connection } from 'next/server'
import { pingDatabase } from '@/modules/health/health.repository'

/**
 * @openapi
 * /api/health:
 *   get:
 *     summary: เช็คว่าเซิร์ฟเวอร์และฐานข้อมูลยังทำงาน
 *     tags: [System]
 *     responses:
 *       200: { description: ใช้งานได้ }
 *       503: { description: ต่อฐานข้อมูลไม่ได้ }
 */

export async function GET() {
    await connection() // ให้เช็คใหม่ทุกครั้ง ห้ามเก็บคำตอบไว้ตอน build

    try {
        await pingDatabase()
        return NextResponse.json({ status: 'ok' })
    } catch (error) {
        console.error(error)
        return NextResponse.json({ error: 'Database unavailable' }, { status: 503 })
    }
}