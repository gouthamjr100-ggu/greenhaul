# GreenHaul Plan

This repository contains the initial execution plan for the GreenHaul POC-first rebuild.

## Included

- `GreenHaul_kickoff.md`: practical kickoff plan derived from the product requirements document

## Current Focus

The recommended first build slice is a manually-operated marketplace loop:

1. Customer creates a booking
2. Admin reviews and assigns a driver
3. Driver accepts and updates trip status
4. Booking is completed
5. Payment is captured

This keeps the POC narrow and gets real market learning before investing in automation or AI.

## Supabase Enablement

The app now supports two booking storage modes:

- Local fallback: writes to `data/bookings.json`
- Supabase: used automatically when `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` are present

Setup:

1. Copy `.env.example` to `.env.local`
2. Create a Supabase project
3. Run `supabase/schema.sql` in the SQL editor
4. Fill in the server-side environment variables

If those variables are absent, the app keeps using local JSON storage so development stays unblocked.

## Auth And Roles

The app now has role-aware route protection:

- `/book`: customer only
- `/driver`: driver only
- `/admin`: admin only

Login currently uses local demo sessions by default, with demo users sourced from `data/dev-users.json`. When Supabase is configured, the login page can also read role profiles from the `profiles` table created by `supabase/schema.sql`.
