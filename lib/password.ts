import bcrypt from 'bcryptjs'

const SALT_ROUNDS = 10


export async function hashPassword(plainPassword: string) {
    const hash = await bcrypt.hash(plainPassword, SALT_ROUNDS)
    return hash
}

export async function verifyPassword(plainPassword: string, hash: string) {
    const isMatch = await bcrypt.compare(plainPassword, hash)
    return isMatch
}