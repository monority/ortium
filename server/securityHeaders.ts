import type express from 'express';

export function securityHeadersMiddleware(
  req: express.Request,
  res: express.Response,
  next: express.NextFunction,
): void {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  res.setHeader('X-Permitted-Cross-Domain-Policies', 'none');

  if (req.path.startsWith('/api/')) {
    res.setHeader('Cache-Control', 'no-store');
  }
  next();
}

export function jsonSyntaxErrorHandler(
  err: unknown,
  _req: express.Request,
  res: express.Response,
  next: express.NextFunction,
): void {
  if (
    err instanceof SyntaxError &&
    (err as { status?: unknown }).status === 400
  ) {
    res.status(400).json({
      code: 'INVALID_JSON',
      error: 'Malformed JSON request body.',
    });
    return;
  }
  next(err);
}
