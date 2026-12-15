# MEA RIDE AI — Implementation Plan and Launch Gates

## Product boundary

MEA RIDE is a mobility and logistics department inside MEA BOKO SUPER APP. It uses the existing application shell and Central AI direction; it is not a separate standalone AI product. The Coffee Ethiopia app, repository and database remain independent and unchanged.

## Included in this feature branch

- Responsive MEA RIDE department screen, linked from the Super App module catalog.
- Service selection for passenger car, Bajaj, motorcycle, bicycle, parcel delivery and business transport.
- Authenticated pilot request form using the existing Supabase browser client.
- Authenticated driver-interest form for basic contact and vehicle category details; no document uploads or automatic approval.
- New `ride_requests` migration with rider ownership, input constraints, indexes and row-level security.
- No client-side update/delete policy for trip state.

## Explicitly not live yet

This increment is a request-intake foundation, not a production ride-hailing system. It does not include:
- Formal driver registration, background checks, licence/insurance verification or driver app. The current form only records an expression of interest.
- Live GPS, maps, route calculation, driver matching, dispatch or trip tracking.
- Fare calculation, pricing guarantees, payment collection, refunds or wallet balances.
- Emergency response operations, call center, incident management or trip-sharing.
- Regulatory approval, transport operator licensing or commercial launch authorization.
- Make workflows or Central AI actions that dispatch vehicles or contact drivers.

The UI tells users that requests are pilot records only. Do not advertise driver availability or promise a ride.

## Data and security model

- Request rows belong to the authenticated rider via `rider_id`.
- RLS permits authenticated riders to insert and read only their own requests.
- No browser-side ability to change request status or delete records is granted.
- Future dispatch and status transitions must use a server-side function with explicit authorization, idempotency, audit events and rate limiting.
- Never expose Supabase service-role keys, maps secrets, payment credentials or AI keys in Vite/browser code.
- Do not collect continuous location in this initial phase. Pickup and destination are user-entered area descriptions.

## Recommended delivery stages

1. **Request intake pilot:** apply migration in a non-production Supabase environment, verify auth/RLS, test form validation and accessibility.
2. **Operations console:** add a restricted dispatcher role, request queue, audit history and cancellation workflow via server-side APIs. Do not expose an admin queue through browser queries until role authorization is established.
3. **Driver onboarding:** verified driver and vehicle records, document retention policy, review process and driver-facing application.
4. **Dispatch and maps:** select a licensed map provider, obtain consent for location, implement server-authorized matching, route estimates and trip state machine.
5. **Payments:** integrate an approved Ethiopian payment provider in sandbox mode; reconcile receipts, refunds and disputes.
6. **Safety and compliance:** validate local transport requirements, operator obligations, insurance, emergency procedures, privacy retention and support staffing.
7. **Controlled launch:** limited geographic pilot, monitoring, incident response, rollback plan and explicit management approval before production.

## Acceptance checks before merge

- [ ] Install dependencies and run `npm run build`.
- [ ] Apply migration only to a dedicated development/staging Supabase project first.
- [ ] Verify anonymous users cannot insert or read requests.
- [ ] Verify signed-in rider A cannot read rider B's requests.
- [ ] Verify client cannot update status or delete requests.
- [ ] Verify driver applicants cannot read other applicants' submissions or change review status.
- [ ] Verify driver-interest submission requires explicit contact consent.
- [ ] Verify service selection and required fields on mobile and desktop.
- [ ] Confirm no production secrets or external service credentials were added.
- [ ] Review Cloudflare/GitHub Actions output; do not deploy or merge without approval.

## Branding

Use the MEA BOKO master identity: deep navy, gold and white. The MEA RIDE department may use restrained transport-specific accents while remaining visually subordinate to the master brand.
