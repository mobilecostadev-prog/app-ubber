import { Request, Response, NextFunction } from 'express';
import { ValidationError } from './errors';

const SERVER_ERROR_MIN_STATUS = 500;

export interface ApiErrorResponse {
  readonly statusCode: number;
  readonly classification: 'client' | 'server';
  readonly error: string;
  readonly message: string | string[];
  readonly errors: string[];
  readonly timestamp: string;
  readonly path: string;
}

function inferHttpStatusFromErrors(errors?: string[]): number {
  const normalized = (errors ?? []).filter(
    (e): e is string => typeof e === 'string' && e.trim().length > 0,
  );

  if (!normalized.length) {
    return SERVER_ERROR_MIN_STATUS;
  }

  return normalized.some((e) => e.endsWith('_ERROR'))
    ? SERVER_ERROR_MIN_STATUS
    : 400;
}

export function apiErrorHandler(
  err: unknown,
  _req: Request,
  res: Response<ApiErrorResponse>,
  _next: NextFunction,
): void {
  const statusCode = err instanceof ValidationError
    ? 400
    : typeof err === 'object' && err !== null && 'statusCode' in err
      ? (err as { statusCode?: number }).statusCode ?? SERVER_ERROR_MIN_STATUS
      : SERVER_ERROR_MIN_STATUS;

  const classification =
    statusCode >= SERVER_ERROR_MIN_STATUS ? 'server' : 'client';

  const errors: string[] =
    err instanceof ValidationError
      ? err.messages.map((m) => m.code)
      : typeof err === 'object' && err !== null && 'errors' in err
        ? Array.isArray((err as { errors?: unknown }).errors)
          ? (err as { errors: string[] }).errors.filter(
              (e): e is string => typeof e === 'string',
            )
        : []
        : [];

  const message: string | string[] =
    errors.length ? errors : typeof err === 'object' && err !== null && 'message' in err
      ? (err as { message?: string | string[] }).message ?? 'Unexpected Error'
      : 'Unexpected Error';

  const errorLabel: string =
    typeof err === 'object' && err !== null && 'error' in err
      ? (err as { error?: string }).error ?? 'Unexpected Error'
      : 'Unexpected Error';

  const payload: ApiErrorResponse = {
    statusCode,
    classification,
    error: errorLabel,
    message,
    errors,
    timestamp: new Date().toISOString(),
    path: _req.url,
  };

  if (classification === 'server') {
    // eslint-disable-next-line no-console
    console.error(
      `Request ${_req.method} ${_req.url} failed with status ${statusCode}`,
      err instanceof Error ? err.stack : undefined,
    );
  }

  res.status(statusCode).json(payload);
}
