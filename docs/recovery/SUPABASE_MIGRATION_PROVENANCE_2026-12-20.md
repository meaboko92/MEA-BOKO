# Supabase Migration Provenance Reconciliation — 2026-12-20

## Purpose
Map live applied migration records to SQL artifacts discoverable in GitHub main and pull-request history. This is a provenance inventory only. Do not apply or replay any SQL from this report.

## Confirmed source artifacts in GitHub PR history
The following live migration names have exact or strong SQL provenance in PR file diffs:

| Live migration | GitHub source |
|---|---|
| super_ai_master_admin_control_center | PR #5 — `supabase/migrations/20261213030843_super_ai_master_admin_control_center.sql` |
| telegram_booster_ai_foundation | PR #30 — `supabase/migrations/20261216213000_telegram_booster_ai.sql` |
| marketplace_mini_apps_directory | PR #33 — `supabase/migrations/20261217185114_marketplace_mini_apps_directory.sql` |
| global_marketplace_connector | PR #41 — `supabase/migrations/20261219170000_global_marketplace_connector.sql` |
| global_trade_central_ai_queue | PR #41 — `supabase/migrations/20261219173000_global_trade_central_ai_queue.sql` |

The PR #41 description states that both global marketplace migrations were applied to the live Super App project, while PR #41 remains open. This means live database state and the current main branch are not necessarily aligned. Do not infer merge status from migration application.

## Additional provenance clues
- PR #4 contains Edge Function source for `mea-boko-photo-product` and `mea-boko-super-ai`.
- PR #6 contains the original translator Edge Function source.
- PR #5 contains the master-admin migration SQL.
- PR #30 contains the Telegram Booster migration SQL.
- PR #33 contains the mini-app directory migration SQL.
- PR #41 contains the two global marketplace / Central AI queue migrations.

These are historical PR artifacts; their presence does not prove that every current deployed function is byte-for-byte identical to those historical versions.

## Important correction to earlier audit wording
The prior report's "21 migration files missing" phrasing was too strong. The live migration list has 31 entries, and main has 10 migration files, but some applied SQL is recoverable from PR history and some current filenames do not directly match the live migration name. The correct finding is:
- Main branch's migration directory does not, by itself, provide a complete, one-to-one source archive for the 31 live migration records.
- Several additional exact SQL artifacts are present in PR history.
- Full reconciliation requires checking every migration version/name against PR file content and Git commit history, including PRs not yet merged.

## Safe next step
Continue provenance mapping for the remaining live migration records. For each one, capture the exact source PR/commit and file path, or mark it "source not yet located." Only after every source is identified should a separate recovery PR be considered. Never invent a migration body or rewrite applied history as a new migration.
