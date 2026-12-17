import bcrypt from 'bcryptjs'

const SALT_ROUNDS = 10

// ยังไม่ได้ใช้เพราะ ยังไม่มีระบบ register
export async function hashPassword(plainPassword: string) {
    const hash = await bcrypt.hash(plainPassword, SALT_ROUNDS)
    return hash
}

// เทียบ password ท่ี่ใส่มา กับ hash ที่เก็บไว้ใน db
export async function verifyPassword(plainPassword: string, hash: string) {
    const isMatch = await bcrypt.compare(plainPassword, hash)
    return isMatch
}