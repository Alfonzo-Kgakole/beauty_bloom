import { randomUUID } from "node:crypto";
import type { NextFunction, Request, Response } from "express";

const SAFE_ID = /^[A-Za-z0-9-]{8,64}$/;

export function requetId(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  const supplied = req.get("X-Request-Id") ?? "";
  const id = SAFE_ID.test(supplied) ? supplied : randomUUID();
  res.locals.requestId = id;
  res.setHeader("X-Request-Id", id);
  next();
}

export function requestIdOf(res: Response): string {
  return typeof res.locals.requestId === "string" ? res.locals.requestId : "";
}
