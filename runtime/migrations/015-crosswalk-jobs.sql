CREATE TABLE crosswalk_connection (
  singleton INTEGER PRIMARY KEY CHECK(singleton=1),
  id TEXT NOT NULL UNIQUE,
  account_id TEXT NOT NULL,
  mailbox TEXT NOT NULL,
  sender TEXT NOT NULL,
  key_hash TEXT NOT NULL
);

CREATE TABLE crosswalk_jobs (
  id TEXT PRIMARY KEY,
  task_id TEXT NOT NULL REFERENCES tasks(id),
  profile_id TEXT NOT NULL REFERENCES profiles(id),
  account_id TEXT NOT NULL,
  mailbox TEXT NOT NULL,
  sender TEXT NOT NULL,
  prompt TEXT NOT NULL,
  scope TEXT NOT NULL,
  created_at TEXT NOT NULL,
  cancelled INTEGER NOT NULL DEFAULT 0,
  mail_id TEXT,
  received_at TEXT,
  error TEXT,
  reply_state TEXT NOT NULL DEFAULT 'none' CHECK(reply_state IN ('none','sending','sent','uncertain','disabled')),
  reply_body TEXT,
  replied_at TEXT,
  UNIQUE(account_id,mail_id)
);
CREATE INDEX crosswalk_jobs_task ON crosswalk_jobs(task_id,created_at);
