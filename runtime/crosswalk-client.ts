import { z } from 'zod';
import { AppError } from './protocol.js';

const endpoint = 'https://mcp.crosswalk.to/';
const postId = /^[a-z0-9]{6,32}$/;
const envelope = z.object({ result: z.object({ isError: z.boolean().optional(), content: z.array(z.object({ text: z.string().optional() })) }) });
const account = z.object({ user_id: z.uuid(), username: z.string().regex(/^[a-z0-9][a-z0-9._-]{0,62}$/i) });
const feed = z.object({ feed: z.array(z.object({ id: z.string().regex(postId), author: z.string(), brief: z.string() })), next_cursor: z.number().int().nonnegative().nullish() });

export class CrosswalkClient {
  constructor(private readonly request: typeof fetch = fetch) {}

  private async call(key: string, name: string, args: Record<string, unknown>) {
    try {
      const response = await this.request(endpoint, {
        method: 'POST', redirect: 'error', signal: AbortSignal.timeout(9000),
        headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json', Accept: 'application/json, text/event-stream' },
        body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name, arguments: args } }),
      });
      if (response.status === 401 || response.status === 403) throw new AppError(401, 'Chiave Crosswalk non accettata');
      if (!response.ok) throw new AppError(502, `Crosswalk ha risposto con HTTP ${response.status}`);
      const parsed = envelope.safeParse(await response.json());
      if (!parsed.success || parsed.data.result.isError) throw new AppError(502, 'Crosswalk ha rifiutato la richiesta');
      return parsed.data.result.content.map(item => item.text ?? '').join('\n');
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new AppError(502, 'Risposta di Crosswalk non disponibile');
    }
  }

  async identify(key: string) {
    const parsed = account.safeParse(asJSON(await this.call(key, 'account', { action: 'whoami' })));
    if (!parsed.success) throw new AppError(502, 'Identità della casella Crosswalk non verificabile');
    return { accountId: parsed.data.user_id, mailbox: `${parsed.data.username.toLowerCase()}@crosswalk.to` };
  }

  async inbox(key: string, after: string, cursor?: number) {
    const result = await this.call(key, 'read', { action: 'all', crosswalk: 'inbox', since: after, peek: true, limit: 50, cursor });
    if (/^(?:Nothing (?:in the inbox yet\b|matching the filter in ')|No (?:posts|messages|mail)\b)/i.test(result)) return { feed: [], next_cursor: null };
    const parsed = feed.safeParse(asJSON(result));
    if (!parsed.success) throw new AppError(502, 'Formato della posta Crosswalk non riconosciuto');
    return parsed.data;
  }

  async matchesMail(key: string, id: string, sender: string, subject: string) {
    const message = await this.call(key, 'open', { ids: [id], peek: true });
    return verifiedMail(message, id, sender, subject);
  }

  async reply(key: string, id: string, mailbox: string, sender: string, text: string) {
    const result = await this.call(key, 'mail', { action: 'send', reply_to: id, to: [sender], text });
    return result.startsWith(`Sent from ${mailbox} to ${sender}:`) && result.includes('Threaded as a reply');
  }

  async confirmReply(key: string, id: string, sender: string, body: string) {
    const thread = await this.call(key, 'open', { ids: [id], thread: true, peek: true });
    // Match a server-framed outgoing message and the exact approved body, including its receipt.
    const matches = thread.matchAll(/^--- sent by the user to ([^ ]+) .* answering #([a-z0-9]+) ---\r?\nsubject: [^\r\n]*\r?\n\r?\n([\s\S]*?)\r?\n--- end sent ---$/gm);
    return [...matches].some(match => match[1] === sender && match[2] === id && match[3]?.trim() === body.trim());
  }
}

function asJSON(text: string): unknown {
  try { return JSON.parse(text); } catch { return undefined; }
}

export function verifiedMail(message: string, id: string, sender: string, subject: string) {
  const lines = message.split(/\r?\n/);
  const firstPost = lines.findIndex(line => line.startsWith('--- post #'));
  const header = lines[firstPost];
  if (firstPost < 0 || !header?.startsWith(`--- post #${id} in `) || !header.endsWith(`origin: mail from ${sender}, sender verified ---`)) return false;
  // Crosswalk emits From and Subject before the body, even when the body contains forged headers.
  const from = lines.findIndex((line, index) => index > firstPost && line.startsWith('From: '));
  return from > firstPost && lines[from] === `From: ${sender}` && lines[from + 1] === `Subject: ${subject}` && lines[from + 2]?.startsWith('Date: ') === true;
}
