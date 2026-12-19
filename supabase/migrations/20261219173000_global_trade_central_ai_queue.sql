-- Route each new global trade inquiry into the existing MEA BOKO Central AI task queue.
-- SECURITY DEFINER is limited to this insert-only trigger; caller data is copied as task context.
create or replace function public.enqueue_global_trade_for_central_ai()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.super_ai_tasks (
    title,
    description,
    department_key,
    priority,
    status,
    created_by
  ) values (
    left(
      case when new.direction = 'import' then 'Global import inquiry: ' else 'Ethiopian export inquiry: ' end
      || new.product_name,
      180
    ),
    left(
      'Global trade lead ID: ' || new.id::text || E'\n'
      || 'Direction: ' || new.direction || E'\n'
      || 'Platform preference: ' || coalesce((select display_name from public.global_marketplace_connectors where id = new.connector_id), 'Not specified') || E'\n'
      || 'Quantity / volume: ' || coalesce(new.quantity, 'Not specified') || E'\n'
      || 'Destination / target market: ' || coalesce(new.destination_country, 'Not specified') || E'\n'
      || 'Buyer message: ' || coalesce(new.message, ''),
      4000
    ),
    'global_trade',
    'normal',
    'open',
    new.buyer_user_id
  );
  return new;
end;
$$;

drop trigger if exists trg_enqueue_global_trade_for_central_ai on public.global_trade_leads;
create trigger trg_enqueue_global_trade_for_central_ai
after insert on public.global_trade_leads
for each row execute function public.enqueue_global_trade_for_central_ai();

revoke all on function public.enqueue_global_trade_for_central_ai() from public, anon, authenticated;
