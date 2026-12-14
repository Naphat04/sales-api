import { eq } from 'drizzle-orm'
import { db } from '@/db'
import { users } from '@/db/schema'

// หา users ไม่ได้เจอ undefined
export async function findUserByUsername(username: string) {
    const result = await db.select().from(users).where(eq(users.username, username))
    return result[0]
}