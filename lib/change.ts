// ชนิดแบงก์และเหรียญของไทย เรียงจากใหญ่ไปเล็ก (หน่วยเป็นสตางค์ 100 สตางค์ = 1 บาท)
const DENOMINATIONS = [
    { value: 100000, type: 'banknote' }, // 1000 บาท
    { value: 50000, type: 'banknote' },  // 500 บาท
    { value: 10000, type: 'banknote' },  // 100 บาท
    { value: 5000, type: 'banknote' },   // 50 บาท
    { value: 2000, type: 'banknote' },   // 20 บาท
    { value: 1000, type: 'coin' },       // 10 บาท
    { value: 500, type: 'coin' },        // 5 บาท
    { value: 200, type: 'coin' },        // 2 บาท
    { value: 100, type: 'coin' },        // 1 บาท
    { value: 50, type: 'coin' },         // 50 สตางค์
    { value: 25, type: 'coin' },         // 25 สตางค์
]

// รับเงินทอนเป็นสตางค์ แตกเป็นแบงก์/เหรียญให้ใช้จำนวนชิ้นน้อยที่สุด
// คืน { items, leftoverSatang } โดย items คือรายการที่ต้องทอน เช่น [{ value: 50000, type: 'banknote', count: 1 }]
// leftoverSatang คือเศษที่เหรียญเล็กสุด (25 สตางค์) ทอนไม่ลง ปกติเป็น 0
// ถ้าค่าที่ส่งมาไม่ใช่จำนวนเต็มที่ไม่ติดลบ คืน null
export function makeChange(changeSatang: number) {
    if (!Number.isInteger(changeSatang) || changeSatang < 0) return null

    const items: { value: number; type: string; count: number }[] = []
    let remaining = changeSatang 

    for (const money of DENOMINATIONS) {
        const count = Math.floor(remaining / money.value)
        if (count > 0) {
            items.push({ value: money.value, type: money.type, count: count })
            remaining -= count * money.value
        }
    }

    return { items: items, leftoverSatang: remaining }
}
