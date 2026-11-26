export interface TurnstileVerificationResult {
  ok: boolean;
  mocked?: boolean;
  reason?: string;
}

export function verifyHoneypot(honeypot: unknown): boolean {
  return honeypot === undefined || honeypot === null || honeypot === '';
}

export async function verifyTurnstile(
  token: string | undefined | null,
  ip?: string
): Promise<TurnstileVerificationResult> {
  const secret = process.env.TURNSTILE_SECRET_KEY?.trim() || '';
  const hasRealSecret = secret.length > 0 && secret !== 'mock';

  if (hasRealSecret) {
    const trimmedToken = typeof token === 'string' ? token.trim() : '';
    if (!trimmedToken || trimmedToken === 'mock-turnstile-token') {
      return {
        ok: false,
        reason: 'missing_or_mock_token',
      };
    }

    try {
      const formData = new URLSearchParams();
      formData.set('secret', secret);
      formData.set('response', trimmedToken);
      if (ip && ip !== '127.0.0.1') {
        formData.set('remoteip', ip);
      }

      const response = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: formData.toString(),
        signal: AbortSignal.timeout(4000),
      });

      if (!response.ok) {
        return {
          ok: false,
          reason: `http_${response.status}`,
        };
      }

      const data = (await response.json()) as { success?: boolean };
      if (!data?.success) {
        return {
          ok: false,
          reason: 'siteverify_failed',
        };
      }

      return { ok: true, mocked: false };
    } catch {
      return {
        ok: false,
        reason: 'turnstile_unreachable',
      };
    }
  }

  // Mock / development fallback when TURNSTILE_SECRET_KEY is unset or 'mock'
  if (typeof token === 'string' && token.trim() === 'fail-turnstile-mock') {
    return {
      ok: false,
      mocked: true,
      reason: 'mock_rejected',
    };
  }

  return {
    ok: true,
    mocked: true,
  };
}
