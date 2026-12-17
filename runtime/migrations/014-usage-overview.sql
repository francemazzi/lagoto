-- Reuse Claude Code's existing turn readings without scanning the journal on every refresh.
CREATE INDEX events_provider_quota ON events(seq DESC)
  WHERE kind='raw' AND json_extract(payload,'$.payload.type')='rate_limit_event';
