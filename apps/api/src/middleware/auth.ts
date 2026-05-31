import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { config } from "../config.js";
import { fail } from "../lib/respond.js";

export interface AuthedRequest extends Request {
  did?: string;
}

/** Verifies the bearer JWT issued by the identity service and attaches the DID. */
export function requireAuth(
  req: AuthedRequest,
  res: Response,
  next: NextFunction,
) {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) {
    return fail(res, "unauthorized", "Missing bearer token", 401);
  }
  try {
    const token = header.slice("Bearer ".length);
    const payload = jwt.verify(token, config.jwtSecret) as { did: string };
    req.did = payload.did;
    next();
  } catch {
    fail(res, "unauthorized", "Invalid or expired token", 401);
  }
}

/** Optional auth: attaches DID when present but never rejects. */
export function optionalAuth(
  req: AuthedRequest,
  _res: Response,
  next: NextFunction,
) {
  const header = req.headers.authorization;
  if (header?.startsWith("Bearer ")) {
    try {
      const token = header.slice("Bearer ".length);
      const payload = jwt.verify(token, config.jwtSecret) as { did: string };
      req.did = payload.did;
    } catch {
      /* ignore */
    }
  }
  next();
}
