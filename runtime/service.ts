import { randomUUID } from 'node:crypto';
import { z } from 'zod';
import { Store } from './storage.js';
import { Request, AppError, identifier, now, protocolVersion } from './protocol.js';
import { addRepository, prepareWorktrees, diffs, git } from './git.js';
import { RunManager } from './runs.js';
import { inventory, codexModels, localModels, claudeModels, cursorModels } from './integrations.js';
import { createCheckpoint, contextPack, changesSince } from './checkpoint.js';
import { transcript } from './transcript.js';
import { ProfileVerifier } from './profiles.js';
import { Handoffs } from './handoff.js';
import { Verifications } from './verification.js';
import { RunBudgets } from './budget.js';
import { createBackup,restoreBackup } from './backup.js';
import { Deliveries,deliveryView } from './delivery.js';
import { TaskMemory } from './task-memory.js';
import { Repositories } from './repositories.js';
import { GitHubLinks } from './github-link.js';
import { GitInitializations } from './git-initialize.js';
import { authStatus } from './auth-status.js';
import { contextMeter } from './context-meter.js';
import { APP_VERSION } from './version.js';
import { exportPreview, exportTask, importTask } from './export.js';
import { storageUsage, cleanupPlan, cleanupApply } from './retention.js';
import { requestReview } from './review.js';
import { profileStates } from './profile-state.js';
import { searchArchive } from './search.js';
import { listDirectory, readWorkspaceFile, fileDiff } from './workspace-files.js';
import { childrenReport, stopChild } from './children.js';
import { readUsage, UsageOverview, withFreshness } from './usage-sources.js';
import { CrosswalkJobs } from './crosswalk.js';

const crosswalkKey = z.string().regex(/^[A-Za-z0-9._~-]{12,512}$/);
const crosswalkCredential = { connectionId: identifier, key: crosswalkKey };
const instinctSender = z.email().transform(s => s.toLowerCase()).refine(s => s.endsWith('@mail.instinct.com'));

export class Service {
  readonly runs: RunManager;
  readonly crosswalk: CrosswalkJobs;
  readonly profiles: ProfileVerifier;
  readonly handoffs: Handoffs;
  readonly verifications:Verifications;
  readonly deliveries:Deliveries;
  readonly memory:TaskMemory;
  readonly repositories:Repositories;
  readonly github:GitHubLinks;
  readonly initializations:GitInitializations;
  private readonly usage: UsageOverview;
  constructor(readonly store: Store, notify: (event: unknown) => void = () => {}) {
    store.listener = notify;
    this.runs = new RunManager(store, notify);
    this.crosswalk = new CrosswalkJobs(store, this.runs);
    this.profiles = new ProfileVerifier(store,notify);
    this.verifications=new Verifications(store,notify);
    this.handoffs=new Handoffs(store,this.runs,this.verifications);
    this.deliveries=new Deliveries(store);
    this.memory=new TaskMemory(store,this.verifications);
    this.repositories=new Repositories(store);
    this.github=new GitHubLinks(store);
    this.initializations=new GitInitializations(store);
    this.usage = new UsageOverview(store);
  }
  static readonly budgetMutations = new Set(['budget/create', 'budget/link', 'budget/renew', 'budget/override']);
  private worktreeRoot(taskId:string,repositoryId:string){
    this.store.task(taskId);
    const row=this.store.db.prepare('SELECT path FROM task_repositories WHERE task_id=? AND repository_id=?').get(taskId,repositoryId) as {path:string}|undefined;
    if(!row)throw new AppError(403,'Repository esterno al task');return row.path;
  }
  async handle(request: Request): Promise<unknown> {
    const result = await this.dispatch(request);
    if (Service.budgetMutations.has(request.method)) this.store.publish('budget_changed', {});
    return result;
  }
  private async dispatch(request: Request): Promise<unknown> {
    const p = request.params;
    switch (request.method) {
      case 'initialize': {
        const input = z.object({ protocolVersion: z.literal(protocolVersion) }).strict().parse(p);
        return { protocolVersion: input.protocolVersion, version: APP_VERSION, platform: process.platform, arch: process.arch, sqlite: this.store.db.prepare('SELECT sqlite_version() AS version').get() };
      }
      case 'crosswalk/connection': return this.crosswalk.status();
      case 'crosswalk/connect': {
        const input = z.object({ id: identifier, sender: instinctSender, key: crosswalkKey }).strict().parse(p);
        return this.crosswalk.connect(input.id, input.sender, input.key);
      }
      case 'crosswalk/disconnect': {
        const { id } = z.object({ id: identifier }).strict().parse(p);
        return this.crosswalk.disconnect(id);
      }
      case 'crosswalk/sync': {
        const input = z.object(crosswalkCredential).strict().parse(p);
        return this.crosswalk.sync(input.connectionId, input.key);
      }
      case 'crosswalk/jobs': {
        const { taskId } = z.object({ taskId: identifier }).strict().parse(p);
        return this.crosswalk.list(taskId);
      }
      case 'crosswalk/arm': {
        const input = z.object({ id: identifier, taskId: identifier, profileId: identifier, prompt: z.string().trim().min(1).max(12000) }).strict().parse(p);
        return this.crosswalk.arm(input.id, input.taskId, input.profileId, input.prompt);
      }
      case 'crosswalk/cancel': {
        const { id } = z.object({ id: identifier }).strict().parse(p);
        return this.crosswalk.cancel(id);
      }
      case 'crosswalk/reply/preview': {
        const { id } = z.object({ id: identifier }).strict().parse(p);
        return this.crosswalk.preview(id);
      }
      case 'crosswalk/reply/send': {
        const input = z.object({ id: identifier, ...crosswalkCredential, hash: z.string().regex(/^[a-f0-9]{64}$/) }).strict().parse(p);
        return this.crosswalk.send(input.id, input.connectionId, input.key, input.hash);
      }
      case 'crosswalk/reply/reconcile': {
        const input = z.object({ id: identifier, ...crosswalkCredential }).strict().parse(p);
        return this.crosswalk.reconcile(input.id, input.connectionId, input.key);
      }
      case 'backup/create': {const {destination}=z.object({destination:z.string().min(1)}).strict().parse(p);return createBackup(this.store,destination);}
      case 'backup/restore': {const {source,destination}=z.object({source:z.string().min(1),destination:z.string().min(1)}).strict().parse(p);return restoreBackup(source,destination);}
      case 'delivery/preview': {const i=z.object({taskId:identifier,id:identifier,message:z.string().trim().min(1).max(2000),selections:z.array(z.object({repositoryId:identifier,paths:z.array(z.string().min(1)).min(1),remote:z.string().min(1).optional()}).strict()).min(1)}).strict().parse(p);return deliveryView(await this.deliveries.preview(i.taskId,i.id,i.message,i.selections));}
      case 'delivery/confirm': {const i=z.object({id:identifier,hash:z.string().length(64)}).strict().parse(p);return deliveryView(await this.deliveries.confirm(i.id,i.hash));}
      case 'delivery/list': {const {taskId}=z.object({taskId:identifier}).strict().parse(p);this.store.task(taskId);return (this.store.db.prepare("SELECT payload FROM external_actions WHERE task_id=? AND kind='delivery' ORDER BY created_at DESC").all(taskId) as {payload:string}[]).map(r=>deliveryView(JSON.parse(r.payload)));}
      case 'task/progress': {const {taskId}=z.object({taskId:identifier}).strict().parse(p);return this.memory.status(taskId);}
      case 'criterion/edit': {const i=z.object({taskId:identifier,content:z.string().trim().min(1).max(8000),reason:z.string().trim().min(1).max(2000),id:identifier.optional(),revision:z.number().int().positive().optional()}).strict().parse(p);return this.memory.edit(i.taskId,i.content,i.reason,i.id,i.revision);}
      case 'criterion/accept': {const i=z.object({taskId:identifier,id:identifier,revision:z.number().int().positive(),verificationId:identifier.optional(),overrideReason:z.string().trim().min(1).max(2000).optional()}).strict().parse(p);return this.memory.accept(i.taskId,i.id,i.revision,i.verificationId,i.overrideReason);}
      case 'decision/save': {const i=z.object({taskId:identifier,content:z.string().trim().min(1).max(8000),supersedes:identifier.optional()}).strict().parse(p);return this.memory.decision(i.taskId,i.content,i.supersedes);}
      case 'task/complete': {const {taskId}=z.object({taskId:identifier}).strict().parse(p);return this.memory.complete(taskId);}
      case 'health': return { ready: true, protocolVersion, version: '0.1.0' };
      case 'project/list': return this.store.db.prepare('SELECT * FROM projects WHERE archived=0 ORDER BY position,created_at,id').all();
      case 'project/create': {
        const { name } = z.object({ name: z.string().trim().min(1).max(120) }).strict().parse(p);
        const id = randomUUID(); this.store.db.prepare('INSERT INTO projects(id,name,created_at) VALUES(?,?,?)').run(id, name, now());
        return this.store.project(id);
      }
      case 'project/archive': {
        const { projectId } = z.object({ projectId: identifier }).strict().parse(p);
        this.store.project(projectId); this.store.db.prepare('UPDATE projects SET archived=1 WHERE id=?').run(projectId); return { archived: true };
      }
      case 'project/rename': {const {projectId,name}=z.object({projectId:identifier,name:z.string().trim().min(1).max(120)}).strict().parse(p);this.store.project(projectId);this.store.db.prepare('UPDATE projects SET name=? WHERE id=?').run(name,projectId);return this.store.project(projectId);}
      case 'project/restore': {const {projectId}=z.object({projectId:identifier}).strict().parse(p);this.store.project(projectId);this.store.db.prepare('UPDATE projects SET archived=0 WHERE id=?').run(projectId);return this.store.project(projectId);}
      case 'project/archived': return this.store.db.prepare('SELECT * FROM projects WHERE archived=1 ORDER BY position,created_at,id').all();
      case 'project/reorder': {const {ids}=z.object({ids:z.array(identifier)}).strict().parse(p);const actual=this.store.db.prepare('SELECT id FROM projects WHERE archived=0').all() as {id:string}[];
        if(new Set(ids).size!==ids.length||ids.length!==actual.length||actual.some(r=>!ids.includes(r.id)))throw new AppError(400,'Includi ogni progetto attivo una sola volta');
        this.store.db.transaction(()=>{ids.forEach((id,i)=>this.store.db.prepare('UPDATE projects SET position=? WHERE id=?').run(i,id));})();return{ordered:true};}
      case 'repository/list': {
        const { projectId } = z.object({ projectId: identifier }).strict().parse(p); this.store.project(projectId);
        return this.store.db.prepare('SELECT * FROM repositories WHERE project_id=? ORDER BY name').all(projectId);
      }
      case 'repository/add': {
        const { projectId, path } = z.object({ projectId: identifier, path: z.string().min(1) }).strict().parse(p);
        return addRepository(this.store, projectId, path);
      }
      case 'repository/inspect': {const i=z.object({projectId:identifier,repositoryId:identifier}).strict().parse(p);return this.repositories.inspect(i.projectId,i.repositoryId);}
      case 'repository/relink': {const i=z.object({projectId:identifier,repositoryId:identifier,path:z.string().min(1)}).strict().parse(p);return this.repositories.relink(i.projectId,i.repositoryId,i.path);}
      case 'repository/selectRemote': {const i=z.object({projectId:identifier,repositoryId:identifier,name:z.string().min(1)}).strict().parse(p);return this.repositories.selectRemote(i.projectId,i.repositoryId,i.name);}
      case 'repository/clone': {const i=z.object({projectId:identifier,id:identifier,source:z.string().min(1),destination:z.string().min(1)}).strict().parse(p);return this.repositories.startClone(i.projectId,i.id,i.source,i.destination);}
      case 'repository/clones': {const {projectId}=z.object({projectId:identifier}).strict().parse(p);return this.repositories.list(projectId);}
      case 'repository/cancelClone': {const {id}=z.object({id:identifier}).strict().parse(p);return this.repositories.cancelClone(id);}
      case 'github/account': return this.github.account();
      case 'github/preview': {const i=z.object({projectId:identifier,repositoryId:identifier,id:identifier,name:z.string().min(1),remoteName:z.string().min(1)}).strict().parse(p);return this.github.preview(i.projectId,i.repositoryId,i.id,i.name,i.remoteName);}
      case 'github/confirm': {const i=z.object({id:identifier,hash:z.string().length(64)}).strict().parse(p);return this.github.confirm(i.id,i.hash);}
      case 'github/list': {const i=z.object({projectId:identifier,repositoryId:identifier,verify:z.boolean().optional()}).strict().parse(p);this.repositories.get(i.projectId,i.repositoryId);return i.verify?this.github.listVerified(i.projectId,i.repositoryId):this.github.list(i.projectId,i.repositoryId);}
      case 'search/query': {const i=z.object({query:z.string().min(1).max(200),projectId:identifier.optional(),limit:z.number().int().min(1).max(200).optional()}).strict().parse(p);if(i.projectId)this.store.project(i.projectId);return searchArchive(this.store,i.query,{projectId:i.projectId,limit:i.limit});}
      case 'repository/initialize/scan': {const i=z.object({projectId:identifier,repositoryId:identifier,id:identifier}).strict().parse(p);return this.initializations.scan(i.projectId,i.repositoryId,i.id);}
      case 'repository/initialize/preview': {const i=z.object({id:identifier,paths:z.array(z.string().min(1)).min(1),message:z.string().trim().min(1).max(2000),authorName:z.string().trim().min(1).max(200),authorEmail:z.string().trim().min(1).max(254),branch:z.string().min(1).max(150)}).strict().parse(p);return this.initializations.preview(i.id,i.paths,i.message,i.authorName,i.authorEmail,i.branch);}
      case 'repository/initialize/confirm': {const i=z.object({id:identifier,hash:z.string().length(64)}).strict().parse(p);return this.initializations.confirm(i.id,i.hash);}
      case 'repository/initialize/list': {const i=z.object({projectId:identifier,repositoryId:identifier}).strict().parse(p);this.repositories.get(i.projectId,i.repositoryId);return(this.store.db.prepare("SELECT id FROM repository_operations WHERE project_id=? AND repository_id=? AND kind='initialize' ORDER BY created_at DESC").all(i.projectId,i.repositoryId) as {id:string}[]).map(row=>this.initializations.get(row.id));}
      case 'task/list': {
        const { projectId } = z.object({ projectId: identifier }).strict().parse(p); this.store.project(projectId);
        return this.store.db.prepare("SELECT t.*, EXISTS(SELECT 1 FROM runs r WHERE r.task_id=t.id AND r.state='waiting_permission') AS waiting, EXISTS(SELECT 1 FROM runs r WHERE r.task_id=t.id AND r.state IN ('starting','running','stopping','waiting_permission')) AS active, EXISTS(SELECT 1 FROM runs r WHERE r.task_id=t.id AND r.state='unknown') AS uncertain FROM tasks t WHERE t.project_id=? ORDER BY t.created_at,t.id").all(projectId);
      }
      case 'task/create': {
        const { projectId, title, objective } = z.object({ projectId: identifier, title: z.string().trim().min(1).max(200), objective: z.string().max(100000).default('') }).strict().parse(p);
        this.store.project(projectId); const id = randomUUID();
        this.store.db.prepare('INSERT INTO tasks(id,project_id,title,objective,created_at) VALUES(?,?,?,?,?)').run(id, projectId, title, objective, now());
        return this.store.task(id);
      }
      case 'repository/setup': {
        const i = z.object({ projectId: identifier, repositoryId: identifier, commands: z.array(z.object({ kind: z.enum(['install', 'build', 'test']), command: z.string().trim().min(1).max(4000) }).strict()).max(20) }).strict().parse(p);
        this.store.project(i.projectId);
        if (!this.store.db.prepare('UPDATE repositories SET setup=? WHERE id=? AND project_id=?').run(JSON.stringify(i.commands), i.repositoryId, i.projectId).changes) throw new AppError(404, 'Repository non trovato');
        return { saved: i.commands.length };
      }
      case 'task/prepare': {
        const { taskId, repositoryIds } = z.object({ taskId: identifier, repositoryIds: z.array(identifier).min(1) }).strict().parse(p);
        return prepareWorktrees(this.store, taskId, repositoryIds);
      }
      case 'task/events': {
        const { taskId, after } = z.object({ taskId: identifier, after: z.number().int().min(0).default(0) }).strict().parse(p); this.store.task(taskId);
        return this.store.events(taskId, after);
      }
      case 'task/snapshot': {
        const { taskId, before } = z.object({taskId:identifier,before:z.number().int().positive().optional()}).strict().parse(p);
        const task = this.store.task(taskId);
        return {task,...transcript(this.store.db,taskId,before),
          runs:this.store.db.prepare('SELECT r.*,p.name AS profile_name,p.provider FROM runs r JOIN profiles p ON p.id=r.profile_id WHERE task_id=? ORDER BY r.created_at').all(taskId),
          repositories:this.store.db.prepare('SELECT tr.*,r.name FROM task_repositories tr JOIN repositories r ON r.id=tr.repository_id WHERE task_id=?').all(taskId),
          queued:this.store.db.prepare("SELECT * FROM queued_messages WHERE task_id=? AND state='queued' ORDER BY created_at").all(taskId)};
      }
      case 'task/review': {const {taskId}=z.object({taskId:identifier}).strict().parse(p);return requestReview(this.store,this.memory,taskId);}
      case 'task/export/preview': {const {taskId}=z.object({taskId:identifier}).strict().parse(p);return exportPreview(this.store,taskId);}
      case 'task/export': {const i=z.object({taskId:identifier,destination:z.string().min(2).max(4096),hash:z.string().regex(/^[a-f0-9]{64}$/)}).strict().parse(p);return exportTask(this.store,i.taskId,i.destination,i.hash);}
      case 'task/import': {const i=z.object({projectId:identifier,source:z.string().min(2).max(4096)}).strict().parse(p);return importTask(this.store,i.projectId,i.source);}
      case 'storage/usage': return storageUsage(this.store);
      case 'storage/cleanup/preview': {const i=z.object({keepCheckpoints:z.number().int().min(1).max(100).optional(),keepDays:z.number().int().min(0).max(3650).optional()}).strict().parse(p);return cleanupPlan(this.store,i);}
      case 'storage/cleanup': {const i=z.object({hash:z.string().regex(/^[a-f0-9]{64}$/),keepCheckpoints:z.number().int().min(1).max(100).optional(),keepDays:z.number().int().min(0).max(3650).optional()}).strict().parse(p);return cleanupApply(this.store,i.hash,{keepCheckpoints:i.keepCheckpoints,keepDays:i.keepDays});}
      case 'task/files': {const i=z.object({taskId:identifier,repositoryId:identifier,path:z.string().max(4096).optional()}).strict().parse(p);return listDirectory(this.worktreeRoot(i.taskId,i.repositoryId),i.path);}
      case 'task/file': {const i=z.object({taskId:identifier,repositoryId:identifier,path:z.string().min(1).max(4096),maxBytes:z.number().int().min(1).max(2*1024*1024).optional()}).strict().parse(p);return readWorkspaceFile(this.worktreeRoot(i.taskId,i.repositoryId),i.path,i.maxBytes);}
      case 'task/file/diff': {const i=z.object({taskId:identifier,repositoryId:identifier,path:z.string().min(1).max(4096)}).strict().parse(p);const root=this.worktreeRoot(i.taskId,i.repositoryId);return fileDiff(root,i.path,args=>git(root,args));}
      case 'task/children': {const {taskId}=z.object({taskId:identifier}).strict().parse(p);this.store.task(taskId);return childrenReport(this.store.db,taskId);}
      case 'child/stop': {const i=z.object({runId:identifier,childId:z.string().min(1).max(200)}).strict().parse(p);const row=this.store.db.prepare('SELECT task_id FROM runs WHERE id=?').get(i.runId) as {task_id:string}|undefined;if(!row)throw new AppError(404,'Run non trovata');const outcome=stopChild();this.store.event(row.task_id,i.runId,'child_control',{childId:i.childId,outcome:'unsupported',message:outcome.reason});return outcome;}
      case 'checkpoint/changes': {const {taskId}=z.object({taskId:identifier}).strict().parse(p);return changesSince(this.store,taskId);}
      case 'context/meter': {const {taskId}=z.object({taskId:identifier}).strict().parse(p);return contextMeter(this.store,taskId);}
      case 'task/queue': {
        const {taskId,text,id} = z.object({taskId:identifier,text:z.string().trim().min(1).max(100000),id:identifier}).strict().parse(p);
        this.store.task(taskId);
        const old=this.store.db.prepare('SELECT * FROM queued_messages WHERE id=?').get(id) as {task_id:string;text:string}|undefined;
        if(old && (old.task_id!==taskId || old.text!==text))throw new AppError(409,'Richiesta riutilizzata con un altro messaggio');
        this.store.db.prepare('INSERT OR IGNORE INTO queued_messages(id,task_id,text,created_at) VALUES(?,?,?,?)').run(id,taskId,text,now());
        this.store.publish('queue_changed',{taskId});
        return {id,state:'queued'};
      }
      case 'task/queue/edit': {
        const {taskId,id,text}=z.object({taskId:identifier,id:identifier,text:z.string().trim().min(1).max(100000)}).strict().parse(p);this.store.task(taskId);
        const changed=this.store.db.prepare("UPDATE queued_messages SET text=? WHERE id=? AND task_id=? AND state='queued'").run(text,id,taskId).changes;
        if(!changed)throw new AppError(409,'Il messaggio non è più in coda: è stato inviato, eliminato o non esiste');
        this.store.publish('queue_changed',{taskId});return {edited:true};
      }
      case 'task/queue/remove': {
        const {taskId,id}=z.object({taskId:identifier,id:identifier}).strict().parse(p);this.store.task(taskId);
        this.store.db.prepare("UPDATE queued_messages SET state='cancelled' WHERE id=? AND task_id=? AND state='queued'").run(id,taskId);this.store.publish('queue_changed',{taskId});return {removed:true};
      }
      case 'task/diff': {
        const { taskId } = z.object({ taskId: identifier }).strict().parse(p); return diffs(this.store, taskId);
      }
      case 'verification/start': {const i=z.object({taskId:identifier,repositoryId:identifier,command:z.string().trim().min(1).max(4000)}).strict().parse(p);return this.verifications.start(i.taskId,i.repositoryId,i.command);}
      case 'verification/list': {const {taskId}=z.object({taskId:identifier}).strict().parse(p);return this.verifications.list(taskId);}
      case 'verification/stop': {const {taskId}=z.object({taskId:identifier}).strict().parse(p);await this.verifications.stopTask(taskId);return{stopped:true};}
      case 'verification/reconcile': {const {id}=z.object({id:identifier}).strict().parse(p);return this.verifications.reconcile(id);}
      case 'integration/list': return inventory();
      case 'integration/auth-status': {const i=z.object({provider:z.enum(['codex','claude','cursor'])}).strict().parse(p);return authStatus(i.provider);}
      case 'model/codex': return codexModels();
      case 'model/ollama': return localModels();
      case 'model/claude': return claudeModels();
      case 'model/cursor': return cursorModels();
      case 'profile/update': {
        const i=z.object({profileId:identifier,name:z.string().trim().min(1).max(120).optional(),model:z.string().trim().min(1).max(200).optional(),endpoint:z.string().url().max(2000).nullable().optional()}).strict().parse(p);
        const row=this.store.db.prepare('SELECT * FROM profiles WHERE id=?').get(i.profileId) as {model:string;endpoint:string|null}|undefined;if(!row)throw new AppError(404,'Profilo non trovato');
        if(this.store.db.prepare("SELECT 1 FROM runs WHERE profile_id=? AND state IN ('starting','running','stopping','waiting_permission','unknown')").get(i.profileId))throw new AppError(409,'Arresta la run prima di modificare il profilo');
        const endpointChanged=i.endpoint!==undefined&&(i.endpoint??null)!==(row.endpoint??null),modelChanged=i.model!==undefined&&i.model!==row.model;
        this.store.db.transaction(()=>{
          this.store.db.prepare('UPDATE profiles SET name=COALESCE(?,name),model=COALESCE(?,model),endpoint=? WHERE id=?').run(i.name??null,i.model??null,i.endpoint===undefined?row.endpoint:i.endpoint,i.profileId);
          // A different model or destination is a different combination: the old proof and the stored key no longer apply.
          if(endpointChanged||modelChanged)this.store.db.prepare('UPDATE profiles SET capabilities=? WHERE id=?').run(JSON.stringify({modes:[],efforts:[],verification:'unverified'}),i.profileId);
        })();
        this.store.publish('profiles_changed',{profileId:i.profileId});
        return {updated:true,reverify:endpointChanged||modelChanged,secretReset:endpointChanged};
      }
      case 'profile/logout': {
        const {profileId}=z.object({profileId:identifier}).strict().parse(p);
        if(!this.store.db.prepare('SELECT 1 FROM profiles WHERE id=?').get(profileId))throw new AppError(404,'Profilo non trovato');
        const active=this.store.db.prepare("SELECT id FROM runs WHERE profile_id=? AND state IN ('starting','running','waiting_permission')").all(profileId) as {id:string}[];
        let stopped=0;for(const run of active){await this.runs.stop(run.id);stopped++;}
        if(this.store.db.prepare("SELECT 1 FROM runs WHERE profile_id=? AND state IN ('stopping','unknown')").get(profileId))throw new AppError(409,'Una run non è stata arrestata con certezza: riconciliala prima di scollegare il profilo');
        this.store.db.prepare('UPDATE profiles SET capabilities=? WHERE id=?').run(JSON.stringify({modes:[],efforts:[],verification:'unverified'}),profileId);
        this.store.publish('profiles_changed',{profileId});
        return {loggedOut:true,stoppedRuns:stopped,secretReset:true};
      }
      case 'profile/states': return profileStates(this.store.db,new RunBudgets(this.store));
      case 'profile/list': return (this.store.db.prepare('SELECT * FROM profiles ORDER BY provider,name').all() as { capabilities: string }[]).map(row => ({ ...row, capabilities: JSON.parse(row.capabilities) }));
      case 'budget/pools': return this.store.db.prepare('SELECT * FROM budget_pools ORDER BY name').all();
      case 'budget/create': {
        const i=z.object({name:z.string().trim().min(1).max(120),residual:z.number().int().nonnegative().max(1e12),resetAt:z.iso.datetime()}).strict().parse(p);
        if(new Date(i.resetAt)<=new Date())throw new AppError(400,'La data di rinnovo deve essere futura');
        const id=randomUUID(),cycle=randomUUID(),reserve=Math.ceil(i.residual/10);
        this.store.db.transaction(()=>{
          this.store.db.prepare('INSERT INTO budget_pools(id,name,unit,residual,reserve,reset_at,cycle) VALUES(?,?,?,?,?,?,?)').run(id,i.name,'tokens',i.residual,reserve,i.resetAt,cycle);
          this.store.db.prepare('INSERT INTO budget_cycles VALUES(?,?,?,?,?,?)').run(cycle,id,i.residual,reserve,i.resetAt,now());
        })();return{id};
      }
      case 'usage/read': {const i=z.object({provider:z.enum(['codex','claude','cursor','qwen','kimi','ollama','openrouter'])}).strict().parse(p);return withFreshness(await readUsage(i.provider));}
      case 'usage/overview': {
        const { refresh } = z.object({ refresh: z.boolean().default(false) }).strict().parse(p);
        return this.usage.read(refresh);
      }
      case 'budget/summary': return new RunBudgets(this.store).summary();
      case 'budget/link': {
        const i=z.object({profileId:identifier,poolId:identifier,reservation:z.number().int().positive().max(1e9)}).strict().parse(p);
        if(this.store.db.prepare("SELECT 1 FROM runs WHERE profile_id=? AND state IN ('starting','running','stopping','waiting_permission','unknown')").get(i.profileId))throw new AppError(409,'Budget non modificabile durante una run');
        const source=this.store.db.prepare('SELECT provider FROM profiles WHERE id=?').get(i.profileId) as {provider:string}|undefined;
        if(!source)throw new AppError(404,'Profilo non trovato');
        if(this.store.db.prepare('SELECT 1 FROM profiles p JOIN profile_pools pp ON pp.profile_id=p.id WHERE pp.pool_id=? AND p.provider<>?').get(i.poolId,source.provider))throw new AppError(400,'Metriche di runtime diversi richiedono pool distinti');
        this.store.db.prepare('INSERT INTO profile_pools VALUES(?,?,?) ON CONFLICT(profile_id) DO UPDATE SET pool_id=excluded.pool_id,reservation=excluded.reservation').run(i.profileId,i.poolId,i.reservation);return{linked:true};
      }
      case 'budget/status': {const {profileId}=z.object({profileId:identifier}).strict().parse(p);return new RunBudgets(this.store).status(profileId);}
      case 'budget/renew': {const i=z.object({poolId:identifier,id:identifier,residual:z.number().int().nonnegative().max(1e12),resetAt:z.iso.datetime(),reason:z.string().trim().min(1).max(2000)}).strict().parse(p);return new RunBudgets(this.store).renew(i.poolId,i.id,i.residual,i.resetAt,i.reason);}
      case 'budget/override': {const i=z.object({profileId:identifier,id:identifier,assigned:z.number().int().nonnegative().max(1e12),reason:z.string().trim().min(1).max(2000)}).strict().parse(p);return new RunBudgets(this.store).overrideToday(i.profileId,i.id,i.assigned,i.reason);}
      case 'profile/verify': {
        const {profileId,secret}=z.object({profileId:identifier,secret:z.string().optional()}).strict().parse(p);return this.profiles.start(profileId,secret);
      }
      case 'profile/cancel': {const {profileId}=z.object({profileId:identifier}).strict().parse(p);return this.profiles.cancel(profileId);}
      case 'profile/checks': {
        const {profileId}=z.object({profileId:identifier}).strict().parse(p);
        return (this.store.db.prepare('SELECT * FROM profile_checks WHERE profile_id=? ORDER BY created_at DESC LIMIT 10').all(profileId) as {detail:string}[]).map(row=>({...row,detail:JSON.parse(row.detail)}));
      }
      case 'profile/create': {
        const input = z.object({ name: z.string().trim().min(1).max(120), provider: z.enum(['codex', 'claude', 'cursor', 'qwen', 'kimi', 'ollama', 'openrouter']), model: z.string().min(1).max(200), endpoint: z.string().url().optional(), executable: z.string().optional() }).strict().parse(p);
        const id = randomUUID();
        // Model existence and individual capabilities still require a probe. A manual name is not certification.
        this.store.db.prepare('INSERT INTO profiles(id,name,provider,model,endpoint,executable,capabilities) VALUES(?,?,?,?,?,?,?)')
          .run(id, input.name, input.provider, input.model, input.endpoint ?? null, input.executable ?? null, JSON.stringify({ modes: [], efforts: [], verification: 'unverified' }));
        this.store.publish('profiles_changed', { profileId: id });
        return { id, ...input };
      }
      case 'run/start': {
        const input = z.object({ taskId: identifier, profileId: identifier, prompt: z.string().trim().min(1).max(100000), requestId: identifier, mode: z.enum(['plan','agent']), secret: z.string().optional(), effort: z.string().optional(), queueId:identifier.optional() }).strict().parse(p);
        return this.runs.start(input.taskId, input.profileId, input.prompt, input.requestId, input.mode, input.secret, input.effort,undefined,undefined,input.queueId);
      }
      case 'handoff/prepare': {const {taskId,profileId,id}=z.object({taskId:identifier,profileId:identifier,id:identifier}).strict().parse(p);return this.handoffs.prepare(taskId,profileId,id);}
      case 'handoff/confirm': {const i=z.object({id:identifier,hash:z.string().length(64),prompt:z.string().trim().min(1).max(100000),mode:z.enum(['agent','plan']),secret:z.string().optional(),effort:z.string().optional(),queueId:identifier.optional()}).strict().parse(p);return this.handoffs.confirm(i.id,i.hash,i.prompt,i.mode,i.secret,i.effort,i.queueId);}
      case 'handoff/cancel': {const {id}=z.object({id:identifier}).strict().parse(p);return this.handoffs.cancel(id);}
      case 'handoff/list': {const {taskId}=z.object({taskId:identifier}).strict().parse(p);this.store.task(taskId);return this.store.db.prepare('SELECT * FROM handoffs WHERE task_id=? ORDER BY created_at DESC').all(taskId);}
      case 'run/stop': { const { runId } = z.object({ runId: identifier }).strict().parse(p); return this.runs.stop(runId); }
      case 'run/reconcile': {const {runId}=z.object({runId:identifier}).strict().parse(p);return this.runs.reconcile(runId);}
      case 'run/permission': {
        const { runId, permissionId, allow, optionId } = z.object({ runId: identifier, permissionId: identifier, allow: z.boolean().optional(), optionId: z.string().min(1).max(200).optional() }).strict().refine(value => (value.allow === undefined) !== (value.optionId === undefined), { message: 'Indica allow oppure optionId' }).parse(p);
        return this.runs.answer(runId, permissionId, allow, optionId);
      }
      case 'run/list': { const { taskId } = z.object({ taskId: identifier }).strict().parse(p); this.store.task(taskId); return this.store.db.prepare('SELECT * FROM runs WHERE task_id=? ORDER BY created_at').all(taskId); }
      case 'checkpoint/create': { const { taskId } = z.object({ taskId: identifier }).strict().parse(p); return createCheckpoint(this.store, taskId); }
      case 'checkpoint/list': { const { taskId } = z.object({ taskId: identifier }).strict().parse(p); this.store.task(taskId); return this.store.db.prepare('SELECT id,created_at FROM checkpoints WHERE task_id=? ORDER BY created_at DESC').all(taskId); }
      case 'context/preview': { const { taskId, maximumCharacters } = z.object({ taskId: identifier, maximumCharacters: z.number().int().min(1000).max(1000000).default(24000) }).strict().parse(p); return contextPack(this.store, taskId, maximumCharacters); }
      default: throw new AppError(-32601, 'Metodo non supportato');
    }
  }
}
