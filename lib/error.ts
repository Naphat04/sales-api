import { NextResponse } from 'next/server'
import { unstable_rethrow } from 'next/navigation'

// สำหรับ erro ที่ไม่คาดคิดเช่น server ล่ม หรือ db ล่ม หรือ error ต่างๆที่เรานั้นไม่คาดคิกนั้นเอง
export function serverError(error: unknown) {
    unstable_rethrow(error)
    console.error(error)
    return NextResponse.json({ error: 'Internal server error'}, { status: 500})
}