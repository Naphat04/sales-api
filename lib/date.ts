// รับข้อความ "2026-12-07" คืนเวลา 00:00 ของวันนั้นตามเวลาไทย
// ถ้ารูปแบบผิด หรือไม่มีวันนั้นจริง คืน null
export function readThaiDate(text: string) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(text)) return null
    if (text < '1000-01-01') return null

    // เช็คว่าวันนี้มีจริง (กันเช่น 2026-02-31)
    const check = new Date(text + 'T00:00:00Z')
    if (Number.isNaN(check.getTime())) return null
    if (check.toISOString().slice(0, 10) !== text) return null

    return new Date(text + 'T00:00:00+07:00')
}

// ทำหน้าที่แปลงข้อความที่ user พิมพ์มา ให้เป็นเที่ยงคืนไทย ก่อนไปเทียบกับ db
export function readDateRange(url: URL) {
    const range: { start?: Date; end?: Date; error?: string } = {}
    const from = url.searchParams.get('from')
    const to = url.searchParams.get('to')

    if (from) {
        const start = readThaiDate(from)
        if (!start) {
            range.error = 'Invalid from'
            return range
        }
        range.start = start
    }

    if (to) {
        const end = readThaiDate(to)
        if (!end) {
            range.error = 'Ivalid to'
            return range
        }

        end.setUTCDate(end.getUTCDate() + 1)
        range.end = end
    }

    if (from && to && from > to) {
        range.error = 'from must not be after to'
    }

    return range
}
