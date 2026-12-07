import type express from 'express';
import zlib from 'zlib';

const MIN_COMPRESS_BYTES = 1024;
const COMPRESSIBLE_MIME =
  /^(text\/|application\/(json|javascript|xml|manifest\+json)|image\/svg\+xml)/i;

function pickEncoding(acceptEncoding: string | undefined): 'br' | 'gzip' | null {
  if (!acceptEncoding) return null;
  const header = acceptEncoding.toLowerCase();
  if (header.includes('br')) return 'br';
  if (header.includes('gzip')) return 'gzip';
  return null;
}

function toBuffer(chunk: unknown, encoding?: BufferEncoding): Buffer | null {
  if (chunk === undefined || chunk === null) return null;
  if (Buffer.isBuffer(chunk)) return chunk;
  if (typeof chunk === 'string') return Buffer.from(chunk, encoding ?? 'utf8');
  if (chunk instanceof Uint8Array) return Buffer.from(chunk);
  return null;
}

export function compressionMiddleware(
  req: express.Request,
  res: express.Response,
  next: express.NextFunction,
): void {
  if (req.method === 'HEAD') {
    next();
    return;
  }
  const encoding = pickEncoding(req.header('accept-encoding'));
  if (!encoding) {
    next();
    return;
  }

  const origWrite = res.write.bind(res);
  const origEnd = res.end.bind(res);
  const chunks: Buffer[] = [];
  let bypassed = false;

  const shouldCompress = (): boolean => {
    if (res.getHeader('content-encoding')) return false;
    const ct = String(res.getHeader('content-type') || '');
    return COMPRESSIBLE_MIME.test(ct);
  };

  res.write = ((chunk: unknown, enc?: BufferEncoding | (() => void), cb?: () => void) => {
    if (bypassed || !shouldCompress()) {
      bypassed = true;
      return origWrite(chunk as never, enc as never, cb as never);
    }
    const buf = toBuffer(chunk, typeof enc === 'string' ? enc : undefined);
    if (buf) chunks.push(buf);
    if (typeof enc === 'function') enc();
    else if (typeof cb === 'function') cb();
    return true;
  }) as typeof res.write;

  res.end = ((chunk?: unknown, enc?: BufferEncoding | (() => void), cb?: () => void) => {
    const callback = typeof enc === 'function' ? enc : cb;
    if (bypassed || !shouldCompress()) {
      return origEnd(chunk as never, enc as never, cb as never);
    }
    const buf = toBuffer(chunk, typeof enc === 'string' ? enc : undefined);
    if (buf) chunks.push(buf);

    const payload = Buffer.concat(chunks);
    res.vary('Accept-Encoding');

    if (payload.length < MIN_COMPRESS_BYTES) {
      return origEnd(payload, callback);
    }

    const compressed =
      encoding === 'br'
        ? zlib.brotliCompressSync(payload, {
            params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 4 },
          })
        : zlib.gzipSync(payload, { level: 6 });

    res.setHeader('Content-Encoding', encoding);
    res.setHeader('Content-Length', String(compressed.length));
    return origEnd(compressed, callback);
  }) as typeof res.end;

  next();
}
