import { prisma } from './prisma';

export interface TelegramLeadRecord {
  id: number;
  name: string;
  country?: string | null;
  phone: string;
  messenger?: string | null;
  direction?: string | null;
  tariffName?: string | null;
  message?: string | null;
  sourcePage?: string | null;
  language?: string | null;
  type?: string | null;
  companyName?: string | null;
  email?: string | null;
  activityType?: string | null;
  createdAt?: Date;
}

export interface MockTelegramMessage {
  text: string;
  timestamp: string;
}

export interface TelegramSendResult {
  sent: boolean;
  mocked: boolean;
  attempts: number;
  error?: string;
}

declare global {
  var __kmbMockTelegramMessages: MockTelegramMessage[] | undefined;
}

function getMockStore(): MockTelegramMessage[] {
  if (!globalThis.__kmbMockTelegramMessages) {
    globalThis.__kmbMockTelegramMessages = [];
  }
  return globalThis.__kmbMockTelegramMessages;
}

export function getMockTelegramMessages(): MockTelegramMessage[] {
  return [...getMockStore()];
}

export function clearMockTelegramMessages(): void {
  getMockStore().length = 0;
}

export function escapeTelegramHtml(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function formatInTimezone(date: Date, timeZone: string): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(date);

  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? '00';
  return `${get('year')}-${get('month')}-${get('day')} ${get('hour')}:${get('minute')}`;
}

export function formatKstUztTimestamps(date: Date = new Date()): { kst: string; uzt: string } {
  return {
    kst: `${formatInTimezone(date, 'Asia/Seoul')} (KST)`,
    uzt: `${formatInTimezone(date, 'Asia/Tashkent')} (UZT)`,
  };
}

export function formatLeadTelegramMessage(lead: TelegramLeadRecord): string {
  const { kst, uzt } = formatKstUztTimestamps(lead.createdAt ?? new Date());
  const digitsOnly = lead.phone.replace(/[^\d]/g, '');
  const tgPhone = lead.phone.startsWith('+') ? lead.phone : `+${digitsOnly}`;
  const waPhone = digitsOnly;

  if (lead.type === 'b2b') {
    const lines = [
      `🤝 <b>YANGI HAMKORLIK ARIZASI #${lead.id}</b>`,
      '',
      `🏢 Kompaniya: ${escapeTelegramHtml(lead.companyName || '-')}`,
      `👤 Kontakt: ${escapeTelegramHtml(lead.name)}`,
      `📧 Email: ${escapeTelegramHtml(lead.email || '-')}`,
      `📞 Telefon: ${escapeTelegramHtml(lead.phone)}`,
      `🌍 Davlat: ${escapeTelegramHtml(lead.country || '-')}`,
      `💼 Faoliyat: ${escapeTelegramHtml(lead.activityType || '-')}`,
      `📄 Manba sahifa: ${escapeTelegramHtml(lead.sourcePage || '-')}`,
      `📝 Xabar: ${escapeTelegramHtml(lead.message || '-')}`,
      '',
      `🕒 Koreya vaqti: ${kst}`,
      `🕒 O'zbekiston vaqti: ${uzt}`,
      '',
      `📲 Tezkor aloqa:`,
      `• Telegram: tg://resolve?phone=${escapeTelegramHtml(tgPhone)}`,
      `• WhatsApp: https://wa.me/${escapeTelegramHtml(waPhone)}`,
    ];
    return lines.join('\n');
  }

  const lines = [
    `📋 <b>YANGI ARIZA #${lead.id}</b>`,
    '',
    `🌍 Til: ${escapeTelegramHtml((lead.language || 'uz').toUpperCase())}`,
    `👤 Ism: ${escapeTelegramHtml(lead.name)}`,
    `🏳️ Davlat: ${escapeTelegramHtml(lead.country || '-')}`,
    `📞 Telefon: ${escapeTelegramHtml(lead.phone)}`,
    `📱 Qulay messenjer: ${escapeTelegramHtml(lead.messenger || '-')}`,
    `🏥 Yo'nalish: ${escapeTelegramHtml(lead.direction || '-')}`,
  ];

  if (lead.tariffName) {
    lines.push(`💎 Tarif: ${escapeTelegramHtml(lead.tariffName)}`);
  }

  lines.push(
    `📄 Manba sahifa: ${escapeTelegramHtml(lead.sourcePage || '-')}`,
    `📝 Xabar: ${escapeTelegramHtml(lead.message || '-')}`,
    '',
    `🕒 Koreya vaqti: ${kst}`,
    `🕒 O'zbekiston vaqti: ${uzt}`,
    '',
    `📲 Tezkor aloqa:`,
    `• Telegram: tg://resolve?phone=${escapeTelegramHtml(tgPhone)}`,
    `• WhatsApp: https://wa.me/${escapeTelegramHtml(waPhone)}`
  );

  return lines.join('\n');
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function sendTelegramMessage(
  text: string,
  opts?: { maxRetries?: number }
): Promise<TelegramSendResult> {
  const token = process.env.TELEGRAM_BOT_TOKEN?.trim() || '';
  const chatId = process.env.TELEGRAM_CHAT_ID?.trim() || '';
  const mode = process.env.TELEGRAM_MODE?.trim().toLowerCase() || '';

  const isMock =
    mode === 'mock' || !token || token === 'mock' || !chatId || chatId === 'mock';

  if (isMock) {
    getMockStore().push({
      text,
      timestamp: new Date().toISOString(),
    });
    if (process.env.NODE_ENV !== 'test') {
      console.info('[Telegram MOCK] Captured lead notification:\n' + text);
    }
    return {
      sent: true,
      mocked: true,
      attempts: 1,
    };
  }

  const maxRetries = Math.max(1, opts?.maxRetries ?? 3);
  let lastError = 'Unknown Telegram API error';

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      const response = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          chat_id: chatId,
          text,
          parse_mode: 'HTML',
          disable_web_page_preview: true,
        }),
        signal: AbortSignal.timeout(3000),
      });

      if (response.ok) {
        const json = (await response.json().catch(() => ({ ok: true }))) as { ok?: boolean };
        if (json?.ok !== false) {
          return {
            sent: true,
            mocked: false,
            attempts: attempt,
          };
        }
        lastError = 'Telegram API returned ok=false';
      } else {
        lastError = `Telegram API HTTP ${response.status}`;
      }
    } catch (err) {
      lastError = err instanceof Error ? err.message : 'Network error';
    }

    if (attempt < maxRetries) {
      await sleep(150 * attempt);
    }
  }

  return {
    sent: false,
    mocked: false,
    attempts: maxRetries,
    error: lastError,
  };
}

export async function sendLeadTelegramNotification(
  leadId: number
): Promise<TelegramSendResult> {
  const lead = await prisma.lead.findUnique({ where: { id: leadId } });
  if (!lead) {
    return {
      sent: false,
      mocked: false,
      attempts: 0,
      error: 'Lead not found',
    };
  }

  const message = formatLeadTelegramMessage(lead);
  const result = await sendTelegramMessage(message, { maxRetries: 3 });

  await prisma.lead.update({
    where: { id: leadId },
    data: {
      telegramSent: result.sent,
    },
  });

  return result;
}
