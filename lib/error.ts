import { NextResponse } from 'next/server'
import { unstable_rethrow } from 'next/navigation'

export function serverError(error: unknown) {
    unstable_rethrow(error)
    console.error(error)
    return NextResponse.json({ error: 'Internal server error'}, { status: 500})
}