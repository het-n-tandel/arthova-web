import { handlers } from "@/auth";
import { checkRateLimit, getClientIp, rateLimitResponse } from "@/lib/rate-limiter";
import { NextRequest, NextResponse } from "next/server";

function addCorsHeaders(res: Response, req: NextRequest): Response {
  const origin = req.headers.get("origin");
  if (origin) {
    res.headers.set("Access-Control-Allow-Origin", origin);
    res.headers.set("Access-Control-Allow-Credentials", "true");
    res.headers.set("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
    res.headers.set("Access-Control-Allow-Headers", "Content-Type, Authorization, X-Requested-With, X-Auth-Return-Redirect");
  }
  return res;
}

export async function OPTIONS(req: NextRequest) {
  const res = new NextResponse(null, { status: 204 });
  return addCorsHeaders(res, req);
}

export async function GET(req: NextRequest) {
  const res = await handlers.GET(req);
  return addCorsHeaders(res, req);
}

export async function POST(req: NextRequest) {
  if (process.env.NODE_ENV === 'production') {
    const clientIp = getClientIp(req);
    const rlKey = `auth-login:${clientIp}`;
    const rlResult = checkRateLimit(rlKey, { limit: 60, windowMs: 60 * 1000 });
    if (!rlResult.success) {
      return rateLimitResponse(rlResult);
    }
  }
  const res = await handlers.POST(req);
  return addCorsHeaders(res, req);
}
