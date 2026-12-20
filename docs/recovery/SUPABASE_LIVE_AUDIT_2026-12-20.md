# MEA BOKO Supabase Recovery Audit — 2026-12-20

## Scope and safety
Read-only inspection of the live Supabase project and GitHub main branch. This report records findings only. No production schema, data, policies, functions, indexes, or deployments were changed.

## Migration inventory
- Live Supabase migration history: 31 applied entries.
- GitHub `main` branch: 10 SQL files under `supabase/migrations/`.
- Therefore, 21 live migration entries do not have a one-to-one migration file represented in the current main-branch directory.
- This is a source-control history gap, not proof that 21 SQL scripts are absent: some current files may combine multiple changes, and migration filenames/versions do not necessarily align.
- Do not replay, synthesize, or apply reconstructed migrations to production. Recover exact SQL from Git history, PRs, deployment artifacts, or verified backups first.

### Live migration names not represented as a direct filename match
- sell_rent_marketplace_foundation
- sell_rent_image_storage
- sell_rent_security_and_indexes
- create_super_ai_photo_product_intake
- social_media_control_center
- social_approval_webhook_dispatch
- social_approval_outbox_queue
- social_approval_dispatcher_guarded
- social_approval_outbox_status_rpc
- read_live_social_dispatch_feature_flag
- product_builder_ai_workspace
- product_builder_catalog_fields
- product_builder_inventory_and_cost_fields
- product_builder_stock_movement_ledger
- atomic_product_stock_movement_rpc
- product_sales_and_supplier_purchase_documents
- index_product_inventory_document_foreign_keys
- product_inventory_payment_ledger
- link_inventory_documents_to_business_parties
- provider_verification_private_documents
- provider_verification_review_history
- global_marketplace_connector
- global_trade_central_ai_queue

Note: the list above is the live migration-name inventory excluding entries with an obvious current filename counterpart. It is a reconciliation worklist, not a claim that every listed item is missing from all Git history.

## RLS and database security snapshot
- Public tables: 31.
- RLS enabled: 31/31.
- FORCE ROW LEVEL SECURITY: 0/31.
- Policies: 71.
- Triggers: 9.
- SECURITY DEFINER routines found in public/private: 5.
- Four reviewed inventory/admin routines require authenticated identity or use JWT app_metadata for admin role checks. Their anon EXECUTE grants are not, by themselves, proof of an access-control defect; verify every routine's behavior and grants before changing permissions.

## Foreign-key index review
A stricter catalog check identified 21 foreign-key constraints without an exact matching valid, non-partial index whose leading columns match the FK columns. This is a candidate list only. Some constraints may be low-traffic or have other useful indexes; review query plans and workload before adding indexes.

| Table | Foreign key | Column |
|---|---|---|
| agreement_audit_events | agreement_audit_events_actor_user_id_fkey | actor_user_id |
| agreement_audit_events | agreement_audit_events_agreement_id_fkey | agreement_id |
| agreements | agreements_created_by_fkey | created_by |
| global_marketplace_products | global_marketplace_products_created_by_fkey | created_by |
| global_marketplace_sync_runs | global_marketplace_sync_runs_connector_id_fkey | connector_id |
| global_trade_leads | global_trade_leads_buyer_user_id_fkey | buyer_user_id |
| global_trade_leads | global_trade_leads_connector_id_fkey | connector_id |
| marketplace_mini_apps | marketplace_mini_apps_created_by_fkey | created_by |
| product_business_party_activities | product_business_party_activities_party_id_fkey | party_id |
| product_inventory_documents | product_inventory_documents_party_id_fkey | party_id |
| product_payment_reminders | product_payment_reminders_approved_by_fkey | approved_by |
| product_payment_reminders | product_payment_reminders_document_id_fkey | document_id |
| product_payment_reminders | product_payment_reminders_party_id_fkey | party_id |
| provider_verification_reviews | provider_verification_reviews_reviewer_id_fkey | reviewer_id |
| social_posts | social_posts_approved_by_fkey | approved_by |
| super_ai_admin_activity | super_ai_admin_activity_actor_id_fkey | actor_id |
| super_ai_photo_intakes | super_ai_photo_intakes_reviewed_by_fkey | reviewed_by |
| super_ai_tasks | super_ai_tasks_assigned_to_fkey | assigned_to |
| super_ai_tasks | super_ai_tasks_created_by_fkey | created_by |
| telegram_automation_rules | telegram_automation_rules_asset_id_fkey | asset_id |
| telegram_campaigns | telegram_campaigns_asset_id_fkey | asset_id |

## Recommended next actions
1. Reconcile migration history using exact SQL from trusted source history; do not create placeholder migration files.
2. Review the 21 FK index candidates against table size, workload, existing composite indexes, and EXPLAIN plans.
3. Review all 71 RLS policies for ownership/admin semantics, including tables with a single broad ALL policy.
4. Review SECURITY DEFINER routines and their EXECUTE grants.
5. Prepare any changes as a separate, reviewed PR and test against a non-production Supabase branch before deployment.
