import fs from 'node:fs/promises';
import path from 'node:path';
import { NextRequest, NextResponse } from 'next/server';
import { UPLOAD_DIR } from '@/lib/upload';

export const dynamic = 'force-dynamic';

const SAFE_FILENAME_REGEX = /^[a-zA-Z0-9_-]+\.(webp|pdf)$/;

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ filename: string }> }
) {
  const { filename } = await context.params;

  if (!filename || !SAFE_FILENAME_REGEX.test(filename)) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }

  const safeName = path.basename(filename);
  const fullPath = path.join(UPLOAD_DIR, safeName);

  try {
    const data = await fs.readFile(fullPath);
    const contentType = safeName.endsWith('.pdf') ? 'application/pdf' : 'image/webp';
    return new NextResponse(new Uint8Array(data), {
      status: 200,
      headers: {
        'Content-Type': contentType,
        'Cache-Control': 'public, max-age=31536000, immutable',
        'X-Content-Type-Options': 'nosniff',
      },
    });
  } catch {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }
}
