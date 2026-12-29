import type { Request, Response, NextFunction } from "express";
import { API_FEATURE, API_VERSION } from "../config/feature.js";
import { requestIdOf } from "./requestIdMiddleware.js";

type CustomError = Error & {
  status?: number;
  statusCode?: number;
  type?: string;
};

export function errorHandler(
  err: CustomError,
  req: Request,
  res: Response,
  _next: NextFunction,
) {
  let statusCode =
    res.statusCode && res.statusCode !== 200
      ? res.statusCode
      : (err.statusCode ?? err.statusCode ?? 500);
  let message = err.message || "Something went wrong";
  let code = "error";
  let hint: string | undefined = undefined;

  if (err.type === "entity.parse.failed") {
    statusCode = 400;
    code = "bad_json";
    message = "The request is not valid json";
  } else if (err.type === "entity.too.large") {
    statusCode = 413;
    code = "too_large";
    message = "the request body is too large (limiy 2MB)";
  } else if (statusCode === 500) {
    code = "server_error";
  } else if (statusCode === 401) {
    code = "unauthorized";
  } else if (statusCode === 403) {
    code = "forbidden";
  } else if (statusCode === 404) {
    code = "not_found";
    hint = `this api is build ${API_VERSION}; a client expecting a newer route need the api restarted`;
  } else if (statusCode === 400) {
    code = "bad_request";
  } else if (statusCode === 409) {
    code = "conflict";
  } else if (statusCode === 429) {
    code = "rate_limited";
  }

  const requestId = requestIdOf(res);

  if (statusCode === 500) {
    console.log(`[api] ${req.method} ${req.originalUrl} -> ${statusCode}`, err);
  }
  if (statusCode === 500 && process.env.NODE_ENV === "production") {
    message: `Something went wrong on our side. The team has been notified - qoute request ${requestId}`;
  }

  if (res.headersSent) return;
  res.status(statusCode).json({
    success: false,
    code,
    message,
    path: req.originalUrl,
    ...(requestId ? {requestId} : {}),
    ...(hint ? { hint } : {}),
    //only in development
    ...(process.env.NODE_ENV === "development" ? { stack: err.stack } : {}),
  });
}

export function notFoundHandler(req: Request, res: Response) {
  res.status(404).json({
    success: false,
    code: "not_found",
    message: `No route for ${req.method} ${req.originalUrl}`,
    requestId: requestIdOf(res),
    hint: `This API is build ${API_VERSION}. If a client expects a route this build odes not serve, restart the API after pulling`,
    version: API_VERSION,
    features: API_FEATURE,
  });
}
