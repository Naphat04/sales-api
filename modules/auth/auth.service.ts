import { signToken } from '@/lib/auth'
import{ verifyPassword } from '@/lib/password'
import { findUserByUsername } from './auth.repository'

// ถ้า usernam หรือ password ผิด คืน null 
export async function login(username: string, password: string) {
    const user = await findUserByUsername(username)
    if(!user) return null


    const passwordOk = await verifyPassword(password, user.passwordHash)
    if(!passwordOk) return null 

    return signToken(user.id, user.role)
}