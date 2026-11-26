import { NextRequest, NextResponse } from 'next/server';
import { guardAdminMutation } from '@/lib/auth';
import { processAndSaveUpload, UploadValidationError } from '@/lib/upload';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  const guard = await guardAdminMutation(req);
  if ('error' in guard) return guard.error;

  let formData: FormData;
  try {
    formData = await req.formData();
  } catch {
    return NextResponse.json(
      { success: false, error: 'Multipart form-data xatosi' },
      { status: 400 }
    );
  }

  const file = formData.get('file');
  if (!file || !(file instanceof File)) {
    return NextResponse.json(
      { success: false, error: 'Fayl tanlanmagan' },
      { status: 400 }
    );
  }

  try {
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const saved = await processAndSaveUpload({
      buffer,
      mimeType: file.type,
    });

    return NextResponse.json(
      {
        success: true,
        ...saved,
      },
      { status: 201 }
    );
  } catch (err) {
    if (err instanceof UploadValidationError) {
      return NextResponse.json(
        { success: false, error: err.message },
        { status: err.status }
      );
    }
    console.error('POST /api/upload error:', err);
    return NextResponse.json(
      { success: false, error: 'Faylni saqlashda xatolik yuz berdi' },
      { status: 500 }
    );
  }
}
