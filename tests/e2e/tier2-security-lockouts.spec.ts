import { expect, test } from '@playwright/test';
import { adminLogin, createApiContext, submitLead } from './helpers/api';
import { ADMIN_PASSWORD, nextTestIp, uniqueId } from './helpers/env';
import { makePatientLeadPayload } from './fixtures/test-data';

test.describe('Tier 2 — Security Exhaustion Lockouts (Project 2, runs strictly last)', () => {
  test('T2-F10-04 Lead rate limit (429) after 3 submissions in 5 minutes from same IP', async ({
    playwright,
  }) => {
    const req = await createApiContext(playwright);
    const dedicatedIp = nextTestIp(198);
    try {
      for (let i = 1; i <= 3; i++) {
        const res = await submitLead(
          req,
          makePatientLeadPayload({ name: `Rate Limit ${i} ${uniqueId('rl').slice(-4)}` }),
          dedicatedIp
        );
        expect(res.status, `Lead #${i} from ${dedicatedIp} should succeed`).toBe(201);
      }

      const fourth = await submitLead(
        req,
        makePatientLeadPayload({ name: `Rate Limit 4 ${uniqueId('rl').slice(-4)}` }),
        dedicatedIp
      );
      expect(fourth.status).toBe(429);
      expect(fourth.data.success).toBe(false);
      expect(String(fourth.data.error || fourth.data.message || '')).toMatch(
        /urinish|kutib|rate|limit|too many/i
      );
    } finally {
      await req.dispose();
    }
  });

  test('T2-F11-02 Admin brute-force lockout (429) after 5 consecutive failures', async ({
    playwright,
  }) => {
    const req = await createApiContext(playwright);
    const dedicatedIp = nextTestIp(203);
    const targetEmail = `lockout-${uniqueId('bf')}@kmb.kr`;
    try {
      for (let i = 1; i <= 5; i++) {
        const failRes = await adminLogin(req, targetEmail, 'WrongPass!999', dedicatedIp);
        expect([401, 429]).toContain(failRes.status);
      }

      const blockedRes = await adminLogin(req, targetEmail, ADMIN_PASSWORD, dedicatedIp);
      expect(blockedRes.status).toBe(429);
    } finally {
      await req.dispose();
    }
  });
});
