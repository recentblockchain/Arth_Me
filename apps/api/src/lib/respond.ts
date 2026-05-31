import type { Response } from "express";
import type { ApiResponse } from "@arth-social/shared";

export function ok<T>(res: Response, data: T, status = 200) {
  const body: ApiResponse<T> = { ok: true, data };
  res.status(status).json(body);
}

export function fail(
  res: Response,
  code: string,
  message: string,
  status = 400,
) {
  const body: ApiResponse<never> = { ok: false, error: { code, message } };
  res.status(status).json(body);
}
