# GreenHaul Kickoff

This is the practical starting point for the `GreenHaul_v2_POC_First.docx` spec.

## What We Are Actually Building

GreenHaul is a truck-only marketplace for short-haul moves and deliveries.

The POC is intentionally narrow:

- One responsive web app
- One city at launch: Tempe
- One vehicle marketplace model: GreenHaul owns no trucks
- Rules-based matching, not AI
- Manual dispatch fallback through an admin console
- Paid trips only; success is measured on real completed transactions

## POC Success Bar

The spec defines a clear go/no-go threshold:

- 100 paid trips in the first 6 weeks
- At least 30 unique customers
- At least 15 unique drivers
- 4.2+ average rating on both sides
- Under 8% refund or dispute rate

Everything we build should support that outcome directly.

## The First Slice To Build

If we want momentum, we should build the shortest end-to-end loop first:

1. Customer creates a booking
2. Admin sees the booking
3. Admin assigns a driver manually
4. Driver accepts and updates trip status
5. Booking is marked delivered
6. Payment is captured

That is enough to run real trips before the automatic matcher is finished.

## Recommended Build Order

### Phase 0: Validation Rails

Build these first because they unblock live testing fast:

- Auth with 3 roles: customer, driver, admin
- Driver application flow with manual approval
- Booking form with pickup, dropoff, load size, stairs, loading help, time window
- Booking record + booking status timeline
- Admin dashboard with booking queue and manual assignment
- Driver mobile-web job view with accept and status updates
- Stripe payment authorization and completion capture
- SMS notifications for booking confirmed and driver assigned

### Phase 1: Replace Manual Ops With Product Logic

Once manual dispatch works:

- Rules-based matcher
- Driver availability windows
- Offer / accept / timeout flow
- Dispatch logs for future training data
- Pricing parameter editor in admin

### Phase 2: Only If POC Shows Demand

Not now:

- Native apps
- AI booking
- AI dispatch
- ESG dashboards
- Business subscriptions
- Long-horizon scheduling

## Recommended Tech Setup

The spec already points to a sensible stack:

- Frontend + backend: Next.js
- Database/auth/storage: Supabase
- Payments + payouts: Stripe + Stripe Connect
- Maps/autocomplete/distance: Mapbox
- SMS: Twilio or a comparable provider

## Week 1 Deliverables

By the end of week 1, we should aim to have:

- A finalized data model
- Wireframes for customer, driver, and admin flows
- A bootstrapped app with auth and role-gated routes
- Booking creation working against a real database
- Driver application upload flow working
- Admin approval flow working

If week 1 slips, the risk is not technical complexity. The risk is hidden scope creep.

## Decisions To Lock Immediately

These are the biggest items that still need a firm answer before implementation starts:

- Final city: keep Tempe unless there is a strong reason to change it
- SMS vendor
- Whether Google OAuth is in scope for the POC or deferred
- Whether cargo protection is included, optional, or deferred
- Which exact driver documents are required before approval
- Whether pricing is fully fixed at launch or editable only by admins

## Suggested Backlog For The First Build Sprint

- Set up app shell, auth, and role middleware
- Create core tables: users, drivers, bookings, booking_events, dispatch_offers
- Build customer booking form
- Build customer booking confirmation page
- Build driver onboarding form
- Build admin driver approval queue
- Build admin bookings list and manual assignment
- Build driver job screen with status buttons
- Add Stripe payment hold and capture
- Add basic SMS notifications

## My Recommendation

Do not start with the matcher.

Start with a manually-operated marketplace that can still complete real paid jobs. That gets us to live learning faster, keeps the build small, and matches the spirit of the spec.

## Best Next Artifact

The next thing worth creating is a lean product backlog with:

- User stories
- Database schema
- Screen list
- API routes
- A 2-week implementation sequence

That would turn this from a strong strategy doc into something we can directly build from.
