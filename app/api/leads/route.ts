import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { leadSubmitSchema } from '@/lib/validators';
import { sanitizePlainText } from '@/lib/sanitize';
import { checkLeadRateLimit, getClientIp } from '@/lib/rate-limit';
import { verifyHoneypot, verifyTurnstile } from '@/lib/turnstile';
import { sendLeadTelegramNotification } from '@/lib/telegram';
import { zodErrorResponse } from '@/lib/api-utils';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  let rawBody: Record<string, unknown>;
  try {
    rawBody = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json(
      { success: false, error: 'Noto‘g‘ri JSON so‘rov' },
      { status: 400 }
    );
  }

  if (!rawBody || typeof rawBody !== 'object') {
    return NextResponse.json(
      { success: false, error: 'So‘rov tanasi bo‘sh' },
      { status: 400 }
    );
  }

  // Honeypot check (must be empty)
  if (!verifyHoneypot(rawBody.honeypot)) {
    return NextResponse.json(
      {
        success: false,
        error: 'Spam tekshiruvidan o‘tmadi',
        errors: { honeypot: 'Invalid submission' },
      },
      { status: 422 }
    );
  }

  const clientIp = getClientIp(req);

  // Rate limit check (3/5min per IP, 100/hr global)
  const rateLimit = checkLeadRateLimit(clientIp);
  if (!rateLimit.allowed) {
    const retryAfterSec = Math.max(1, Math.ceil((rateLimit.resetAt - Date.now()) / 1000));
    return NextResponse.json(
      {
        success: false,
        error: "Juda ko'p urinish. Biroz kutib qayta urinib ko'ring.",
      },
      {
        status: 429,
        headers: {
          'Retry-After': String(retryAfterSec),
        },
      }
    );
  }

  // Normalize source_page -> sourcePage alias
  const normalizedPayload = {
    ...rawBody,
    sourcePage:
      rawBody.sourcePage !== undefined ? rawBody.sourcePage : rawBody.source_page,
  };

  const parsed = leadSubmitSchema.safeParse(normalizedPayload);
  if (!parsed.success) {
    return zodErrorResponse(parsed.error);
  }

  const data = parsed.data;

  // Turnstile check
  const turnstileResult = await verifyTurnstile(data.turnstile_token, clientIp);
  if (!turnstileResult.ok) {
    return NextResponse.json(
      {
        success: false,
        error: 'Turnstile xavfsizlik tekshiruvidan o‘tmadi',
        errors: { turnstile_token: turnstileResult.reason ?? 'Turnstile verification failed' },
      },
      { status: 422 }
    );
  }

  try {
    const createdLead = await prisma.lead.create({
      data: {
        name: sanitizePlainText(data.name),
        country: data.country ? sanitizePlainText(data.country) : null,
        phone: data.phone,
        messenger: data.messenger || null,
        direction: data.direction || null,
        tariffName: data.tariffName ? sanitizePlainText(data.tariffName) : null,
        message: data.message ? sanitizePlainText(data.message) : null,
        sourcePage: data.sourcePage ? sanitizePlainText(data.sourcePage) : null,
        language: data.language,
        type: data.type,
        companyName: data.companyName ? sanitizePlainText(data.companyName) : null,
        email: data.email ? sanitizePlainText(data.email) : null,
        activityType: data.activityType ? sanitizePlainText(data.activityType) : null,
        isRead: false,
        telegramSent: false,
      },
    });

    const tgResult = await sendLeadTelegramNotification(createdLead.id);

    return NextResponse.json(
      {
        success: true,
        message: 'Arizangiz qabul qilindi',
        leadId: createdLead.id,
        telegramSent: tgResult.sent,
        telegramMocked: tgResult.mocked,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error('POST /api/leads error:', err);
    return NextResponse.json(
      { success: false, error: 'Server xatosi yuz berdi' },
      { status: 500 }
    );
  }
}
