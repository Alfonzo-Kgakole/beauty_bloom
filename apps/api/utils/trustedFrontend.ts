import  { timingSafeEqual } from "node:crypto"
import type { Request } from "express"
import { ipKeyGenerator } from "express-rate-limit"

const KEY_HEADER = "X-bloom-booth-internal"
const CLIENT_IP_HEADER = "X-bloom-booth-client-ip"

function configureKey(): Buffer | null {
    const key = process.env.INTERNAL_API_KEY?.trim()
    return key && key.length >= 16 ? Buffer.from(key) : null
}

//true when the request carries the sharedd frontend key
export function isTrustedFrontend(req: Request): boolean {
    const expected = configureKey()
    const sent = req.get(KEY_HEADER)
    if(!expected || !sent) return false
    const given = Buffer.from(sent)
    return given.length === expected.length && timingSafeEqual(given, expected)
}


//trusted visitors from the frontend
export function forwardClientIp(req: Request): string | null {
    if(!isTrustedFrontend(req)) return null
    const ip = req.get(CLIENT_IP_HEADER)?.split(",")[0]?.trim();
    return ip ? ip.slice(0, 64) : null
}

// rate limit key: the forwarded visitor when trusted
export function limiterKey(req: Request): string {
    return ipKeyGenerator(forwardClientIp(req) ?? req.ip ?? req.socket.remoteAddress ?? "unknown")
}