# RoomSync

RoomSync is a responsive shared-living manager for roommates already living together. It provides room onboarding, member directory, work assignments and rotation, weekly schedule, shared expenses, announcements, shopping, maintenance, rules, and notifications. It uses React + Vite + TypeScript with Supabase Auth/Postgres/Realtime.

## Setup
1. Install Node.js 20+ (which includes npm), open a new terminal, and run `npm install` in this folder. If `npm` is not recognized, Node.js is not installed or is not on `PATH`.
2. Create a Supabase project and run `supabase/schema.sql` in its SQL Editor.
3. Copy `.env.example` to `.env.local`; set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` from Supabase Project Settings → API. Never use a service-role key in the browser.
4. In Supabase Auth, configure the site URL and redirect URLs for your local and deployed app. Enable email confirmation as desired.
5. Run `npm run dev`, then open the Vite URL shown in the terminal.

Without credentials, RoomSync intentionally presents a setup notice; it does not pretend to be connected. Create private Supabase Storage buckets named `avatars` and `room-photos` before using profile or room-photo uploads; the schema includes membership-scoped policies for those buckets. Receipt and maintenance-image uploads are not currently wired into the UI.

## Current implementation
Email/password sign-in, registration, recovery, room creation/joining by invitation code, profile and room-photo uploads, protected room-scoped data access, live dashboard metrics, work CRUD and rotation, weekly schedule, expense CRUD and split tracking, shopping, announcements/read receipts, maintenance, room rules, and in-app notification history are connected to Supabase. Database triggers create work, expense, announcement, and maintenance notifications. RLS is the security boundary; invite-code join and payment recording use scoped security-definer RPCs.

Before production, test policies in a separate Supabase project, configure email templates and storage policies, review privacy/retention, and deploy with correct redirect URLs. This project does not include credentials or hosted backend provisioning.
