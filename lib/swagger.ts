export function isSwaggerEnabled() {
    if (process.env.NODE_ENV !== 'production') return true
    return process.env.ENABLE_SWAGGER === 'true'
}