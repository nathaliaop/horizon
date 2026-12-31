import * as push from 'web-push';
import { LATE, writeAhead, type Ahead } from './_ahead.js';

/** Sends each message to each phone and says how many got through. A phone that is gone for good is forgotten. */
export const tellPhones = async (ahead: Pick<Ahead, 'phones' | 'push_keys'>, says: readonly { title: string; body: string }[]): Promise<number> => {
  if (!ahead.push_keys) return 0;
  const vapidDetails = { ...ahead.push_keys, subject: 'https://horizon-climb.vercel.app' };
  const gone = new Set<string>();
  const sent = await Promise.all(ahead.phones.flatMap((phone) => says.map(async ({ title, body }) => {
    try {
      const { endpoint, method, headers, body: sealed } = push.generateRequestDetails(phone, JSON.stringify({ title, body }), { vapidDetails, TTL: LATE / 1000, urgency: 'high' });
      const answer = await fetch(endpoint, { method, headers: headers as Record<string, string>, body: new Uint8Array(sealed) });
      if (answer.status === 404 || answer.status === 410) gone.add(phone.endpoint); else if (!answer.ok) console.error(`push answered ${answer.status}`);
      return answer.ok;
    } catch { return false; }
  })));
  if (gone.size) await writeAhead({ phones: ahead.phones.filter((p) => !gone.has(p.endpoint)) });
  return sent.filter(Boolean).length;
};
