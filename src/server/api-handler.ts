import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";

/** Keep infrastructure details out of responses; correlate failures by request ID. */
export function apiHandler<A extends unknown[]>(
  handler: (...args: A) => Promise<Response>,
) {
  return async (...args: A): Promise<Response> => {
    try {
      return await handler(...args);
    } catch (error) {
      const requestId = randomUUID();
      const code =
        error && typeof error === "object" && "code" in error
          ? String(error.code)
          : "unknown";
      console.error("api_failure", {
        requestId,
        code: /^[A-Z0-9_]{1,40}$/.test(code) ? code : "unknown",
        handler: handler.name,
      });
      const unavailable =
        /^(08|53|57P|ECONN|ETIMEDOUT|CONNECT_TIMEOUT|CONNECTION_CLOSED)/.test(
          code,
        );
      return NextResponse.json(
        {
          error: unavailable
            ? "This service is temporarily unavailable. Please try again."
            : "The request could not be completed. Please try again.",
          requestId,
        },
        {
          status: unavailable ? 503 : 500,
          headers: { "Cache-Control": "no-store", "X-Request-ID": requestId },
        },
      );
    }
  };
}
