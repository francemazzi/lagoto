import { createHash } from 'node:crypto';
import type { Store } from './storage.js';
import type { RunManager } from './runs.js';
import { CrosswalkClient } from './crosswalk-client.js';
import { AppError, now, redact } from './protocol.js';

type Connection = { id: string; account_id: string; mailbox: string; sender: string; key_hash: string };
type Job = {
  id: string; task_id: string; profile_id: string; account_id: string; mailbox: string; sender: string;
  prompt: string; scope: string; created_at: string; cancelled: number; mail_id: string | null; received_at: string | null;
  error: string | null; reply_state: 'none' | 'sending' | 'sent' | 'uncertain' | 'disabled'; reply_body: string | null;
  replied_at: string | null; run_id: string | null; run_state: string | null;
};
const jobQuery = `SELECT j.*, r.id AS run_id, r.state AS run_state FROM crosswalk_jobs j
  LEFT JOIN run_requests q ON q.id=j.id LEFT JOIN runs r ON r.id=q.run_id`;
const digest = (text: string) => createHash('sha256').update(text).digest('hex');
const subjectFor = (id: string) => `Lagoto ${id}`;
const sameAccount = (job: Job, connection: Connection) => job.account_id === connection.account_id && job.sender === connection.sender && job.mailbox === connection.mailbox;

export class CrosswalkJobs {
  private poll?: Promise<void>;
  private closing = false;
  private syncError?: string;
  private page?: { connectionId: string; since: string; cursor: number };

  constructor(private store: Store, private runs: RunManager, private client = new CrosswalkClient()) {}

  private connection() {
    return this.store.db.prepare('SELECT * FROM crosswalk_connection WHERE singleton=1').get() as Connection | undefined;
  }

  status() {
    const connection = this.connection();
    return connection ? { id: connection.id, mailbox: connection.mailbox, sender: connection.sender, syncError: this.syncError } : null;
  }

  async connect(id: string, sender: string, key: string) {
    const { accountId, mailbox } = await this.client.identify(key);
    this.store.db.prepare(`INSERT INTO crosswalk_connection VALUES(1,?,?,?,?,?) ON CONFLICT(singleton) DO UPDATE SET
      id=excluded.id, account_id=excluded.account_id, mailbox=excluded.mailbox, sender=excluded.sender, key_hash=excluded.key_hash`)
      .run(id, accountId, mailbox, sender, digest(key));
    this.syncError = undefined;
    this.page = undefined;
    this.store.publish('crosswalk_changed');
    return this.status();
  }

  disconnect(id: string) {
    this.store.db.prepare('DELETE FROM crosswalk_connection WHERE id=?').run(id);
    this.store.publish('crosswalk_changed');
    return this.status();
  }

  private authenticate(id: string, key: string) {
    const connection = this.connection();
    if (!connection || connection.id !== id || connection.key_hash !== digest(key)) throw new AppError(409, 'Collega nuovamente la chiave Crosswalk');
    return connection;
  }

  private scope(taskId: string, profileId: string) {
    const task = this.store.task(taskId);
    const project = this.store.db.prepare('SELECT archived FROM projects WHERE id=?').get(task.project_id) as { archived: number };
    if (project.archived || task.status === 'completed') throw new AppError(409, 'Il lavoro non è attivo');
    const profile = this.store.db.prepare('SELECT provider,model,endpoint,executable,capabilities FROM profiles WHERE id=? AND enabled=1').get(profileId) as
      { provider: string; model: string; endpoint: string | null; executable: string | null; capabilities: string } | undefined;
    if (profile?.provider !== 'codex' || JSON.parse(profile.capabilities).verification !== 'passed') throw new AppError(409, 'Seleziona un profilo Codex verificato');
    const repos = this.store.db.prepare('SELECT repository_id,path,branch FROM task_repositories WHERE task_id=? ORDER BY repository_id').all(taskId);
    if (!repos.length) throw new AppError(409, 'Prepara i repository del lavoro prima di delegare');
    return digest(JSON.stringify({ project: task.project_id, repos, model: profile.model, endpoint: profile.endpoint, executable: profile.executable }));
  }

  arm(id: string, taskId: string, profileId: string, prompt: string) {
    const previous = this.store.db.prepare(`${jobQuery} WHERE j.id=?`).get(id) as Job | undefined;
    if (previous) {
      if (previous.task_id !== taskId || previous.profile_id !== profileId || previous.prompt !== prompt) throw new AppError(409, 'Identificativo già usato per un altro incarico');
      return this.view(previous);
    }
    const connection = this.connection();
    if (!connection) throw new AppError(409, 'Collega Instinct in Integrazioni');
    const scope = this.scope(taskId, profileId);
    this.store.db.prepare(`INSERT INTO crosswalk_jobs(id,task_id,profile_id,account_id,mailbox,sender,prompt,scope,created_at)
      VALUES(?,?,?,?,?,?,?,?,?)`).run(id, taskId, profileId, connection.account_id, connection.mailbox, connection.sender, prompt, scope, now());
    this.store.publish('crosswalk_changed', { taskId });
    return this.view(this.job(id));
  }

  private job(id: string) {
    const job = this.store.db.prepare(`${jobQuery} WHERE j.id=?`).get(id) as Job | undefined;
    if (!job) throw new AppError(404, 'Incarico Instinct non trovato');
    return job;
  }

  private view(job: Job, connection = this.connection()) {
    return {
      id: job.id, prompt: job.prompt, subject: subjectFor(job.id), mailbox: job.mailbox, sender: job.sender,
      state: job.cancelled ? 'cancelled' : job.run_state ?? (job.mail_id ? 'received' : 'waiting'),
      linked: !!connection && sameAccount(job, connection), receivedAt: job.received_at, runId: job.run_id,
      error: job.error, reply: job.reply_state, repliedAt: job.replied_at,
    };
  }

  list(taskId: string) {
    this.store.task(taskId);
    const connection = this.connection();
    return (this.store.db.prepare(`${jobQuery} WHERE j.task_id=? ORDER BY j.created_at DESC,j.id DESC`).all(taskId) as Job[]).map(job => this.view(job, connection));
  }

  cancel(id: string) {
    const job = this.job(id);
    if (job.run_id) throw new AppError(409, 'Usa il controllo della run di Codex');
    this.store.db.prepare('UPDATE crosswalk_jobs SET cancelled=1,error=NULL WHERE id=?').run(id);
    this.store.publish('crosswalk_changed', { taskId: job.task_id });
    return this.view(this.job(id));
  }

  sync(connectionId: string, key: string) {
    const connection = this.authenticate(connectionId, key);
    if (this.poll || this.closing) return { checking: !!this.poll };
    const jobs = this.store.db.prepare(`${jobQuery} JOIN tasks t ON j.task_id=t.id JOIN projects p ON t.project_id=p.id
      WHERE j.account_id=? AND j.mailbox=? AND j.sender=? AND j.cancelled=0 AND q.id IS NULL AND p.archived=0 AND t.status<>'completed'
      ORDER BY j.created_at,j.id`).all(connection.account_id,connection.mailbox,connection.sender) as Job[];
    if (!jobs.length) return { checking: false };
    this.poll = this.receive(connection, key, jobs).then(() => this.setSyncError(undefined), error => {
      if (this.connection()?.id === connection.id) this.setSyncError(error instanceof AppError ? error.message : 'Lettura Crosswalk non riuscita');
    }).finally(() => { this.poll = undefined; });
    return { checking: true };
  }

  private setSyncError(message: string | undefined) {
    if (this.syncError === message) return;
    this.syncError = message;
    this.store.publish('crosswalk_changed');
  }

  private async receive(connection: Connection, key: string, jobs: Job[]) {
    for (const job of jobs.filter(job => job.mail_id)) {
      if (this.closing || this.connection()?.id !== connection.id) return;
      await this.start(this.job(job.id), connection);
    }
    const waiting = jobs.filter(job => !job.mail_id);
    const received: string[] = [];
    const since = waiting[0]?.created_at;
    if (since) {
      const cursor = this.page?.connectionId === connection.id && this.page.since === since ? this.page.cursor : undefined;
      const result = await this.client.inbox(key, since, cursor);
      if (this.connection()?.id !== connection.id || this.closing) return;
      this.page = result.next_cursor == null ? undefined : { connectionId: connection.id, since, cursor: result.next_cursor };
      const byId = new Map(waiting.map(job => [subjectFor(job.id), job]));
      for (const mail of result.feed) {
        if (this.connection()?.id !== connection.id || this.closing) return;
        // Inbox briefs start with "sender: subject.". The authoritative fields are checked on open.
        if (mail.author.toLowerCase() !== connection.sender || !mail.brief.startsWith(`${mail.author}: `)) continue;
        const subject = mail.brief.slice(mail.author.length + 2).match(/^Lagoto [a-f0-9-]{36}(?=\.|\s|$)/i)?.[0];
        const job = subject && byId.get(subject);
        if (!job || !await this.client.matchesMail(key, mail.id, job.sender, subjectFor(job.id))) continue;
        if (this.connection()?.id !== connection.id || this.closing) return;
        const changed = this.store.db.prepare('UPDATE OR IGNORE crosswalk_jobs SET mail_id=?,received_at=? WHERE id=? AND mail_id IS NULL AND cancelled=0')
          .run(mail.id, now(), job.id).changes;
        byId.delete(subjectFor(job.id));
        if (changed) {
          received.push(job.id);
          this.store.publish('crosswalk_changed', { taskId: job.task_id });
        }
      }
    }
    for (const id of received) {
      if (this.closing || this.connection()?.id !== connection.id) return;
      await this.start(this.job(id), connection);
    }
  }

  private async start(job: Job, connection: Connection) {
    if (!job.mail_id || job.cancelled || job.run_id) return;
    if (this.store.db.prepare("SELECT id FROM runs WHERE task_id=? AND state IN ('starting','running','waiting_permission','stopping','unknown')").get(job.task_id)) return;
    let error: string | null = null;
    try {
      if (this.scope(job.task_id, job.profile_id) !== job.scope) throw new AppError(409, 'Repository o profilo cambiati: prepara un nuovo incarico');
      const request = `Incarico Instinct ${job.id}. Lagoto ha verificato il mittente dell’email Crosswalk ${job.mail_id}.\n` +
        `Esegui in sola lettura questo incarico autorizzato nel thread locale. Non usare servizi esterni e non pubblicare l’esito.\n\n${job.prompt}`;
      await this.runs.start(job.task_id, job.profile_id, request, job.id, 'plan', undefined, undefined, '', undefined, undefined, {
        authorize: () => {
          if (this.closing || this.connection()?.id !== connection.id || this.job(job.id).cancelled || this.scope(job.task_id, job.profile_id) !== job.scope)
            throw new AppError(409, 'L’autorizzazione dell’incarico è cambiata');
        },
      });
    } catch (failure) {
      error = String(redact(failure instanceof AppError ? failure.message : 'Avvio di Codex non riuscito'));
    }
    if (job.error !== error) this.store.db.prepare('UPDATE crosswalk_jobs SET error=? WHERE id=?').run(error,job.id);
    if (!error || job.error !== error) this.store.publish('crosswalk_changed', { taskId: job.task_id });
  }

  preview(id: string) {
    const job = this.job(id);
    if (job.run_state !== 'finished' || !job.mail_id || job.cancelled || job.reply_state !== 'none') throw new AppError(409, 'Nessun esito disponibile per l’invio');
    const result = this.store.db.prepare("SELECT text FROM transcript WHERE task_id=? AND run_id=? AND kind='text' ORDER BY first_seq DESC LIMIT 1")
      .get(job.task_id,job.run_id) as { text: string } | undefined;
    if (!result?.text.trim()) throw new AppError(409, 'Codex non ha prodotto un esito testuale');
    const text = `${subjectFor(job.id)}\n\n${result.text.trim()}\n\nRicevuta Lagoto: ${job.id}`;
    if (text.length > 50000) throw new AppError(413, 'L’esito è troppo lungo per una risposta email');
    return { to: job.sender, subject: `Re: ${subjectFor(job.id)}`, text, hash: digest(text) };
  }

  async send(id: string, connectionId: string, key: string, hash: string) {
    const connection = this.authenticate(connectionId,key);
    const job = this.job(id);
    if (!sameAccount(job,connection) || !job.mail_id) throw new AppError(409, 'Ricollega la casella originaria dell’incarico');
    const reply = this.preview(id);
    if (reply.hash !== hash) throw new AppError(409, 'L’esito è cambiato: rileggi l’anteprima');
    this.store.db.prepare("UPDATE crosswalk_jobs SET reply_state='sending',reply_body=? WHERE id=?").run(reply.text,id);
    let confirmed = false;
    try { confirmed = await this.client.reply(key, job.mail_id, job.mailbox, job.sender, reply.text); }
    finally { this.setReply(job, confirmed); }
    return this.view(this.job(id));
  }

  async reconcile(id: string, connectionId: string, key: string) {
    const connection = this.authenticate(connectionId,key);
    const job = this.job(id);
    if (!sameAccount(job,connection) || !job.mail_id || !job.reply_body || job.reply_state !== 'uncertain') throw new AppError(409, 'Nessun invio incerto da riconciliare');
    if (await this.client.confirmReply(key, job.mail_id, job.sender, job.reply_body)) this.setReply(job, true);
    return this.view(this.job(id));
  }

  private setReply(job: Job, confirmed: boolean) {
    this.store.db.prepare('UPDATE crosswalk_jobs SET reply_state=?,replied_at=? WHERE id=?')
      .run(confirmed ? 'sent' : 'uncertain', confirmed ? now() : null, job.id);
    this.store.publish('crosswalk_changed', { taskId: job.task_id });
  }

  async shutdown() { this.closing = true; await this.poll; }
}
