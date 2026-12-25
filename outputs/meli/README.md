# Restaurant Meli

Next.js App Router · Node 24 · PostgreSQL · Prisma 6

## Local setup

1. Run `npm ci`. Copy .env.example to .env. Do not commit credentials.
2. Create a Neon Postgres project. Set DATABASE_URL to its TLS connection string. Use a direct owner connection for migrations, with permission to install btree_gist. The deployed runtime can use the pooled URL for the same database. Use a separate database branch for preview deployments.
3. Run `npx prisma generate`, then `npx prisma migrate deploy`, then `npm run seed`. The seed only creates the initial Site record if absent. It will not reset edits. Use Node 24 for built-in TypeScript stripping.
4. Set ADMIN_PASSWORD temporarily in your shell using a password manager. Run `node password.mjs` and copy the generated ADMIN_HASH and SESSION_SECRET into .env. Clear ADMIN_PASSWORD from the shell. Store the original password privately. Rotate both values to invalidate existing sessions.
5. Set SITE_URL to the exact public origin without a trailing slash. Locally use http://localhost:3000 and open that exact hostname. Run `npm run dev`. Production checks are `npm test`, `npm run build` and `npm start`. Without DATABASE_URL the site previews the fictional menu with online reservations disabled.

## Before accepting guests

Sign in at /admin using the shared staff password. Under Cilësimet fill in address, phone, public email and social URLs. The map and directions use the address. Confirm the map pin. Verify every day of the sample 11:00–23:00 schedule, holiday dates, 120-minute stay, terrace and twelve sample tables. Clear a day's hours to close it. Use one same-day interval per day. Dates follow Europe/Belgrade. Slots run every 30 minutes from opening. One booking uses one table. Pending requests hold capacity until staff changes status. Closure edits affect new requests, so review existing bookings separately. Check the fictional menu, photos, ingredients and prices with the kitchen.

Configure RESEND_API_KEY and MAIL_FROM using a verified sending domain. RESTAURANT_EMAIL is the private recipient for staff alerts. Customers receive the reference and cancellation link when they supply email. Without email they should save the private link on the success page. Status changes also trigger emails. Delivery runs after commit. Monitor Resend events and deployment logs for failures. No retry queue is included.

Connect a public Vercel Blob store and set BLOB_READ_WRITE_TOKEN server-side. Upload images up to 4 MB. Save changes after uploading. Removing a photo from the site does not delete its stored object.

## Vercel

Import this directory as a Next.js project, choose Node 24 and add the environment variables above for the target deployment. Set SITE_URL to the canonical HTTPS origin and redirect alternate hosts to it. Run the migration and seed against the target database from a trusted shell before deployment. The build regenerates Prisma Client. Redeploy after credential changes. Use Vercel's trusted client IP header for throttling. Outside Vercel the local fallback shares one limit across callers, so configure a trusted proxy IP source before other hosting.

Test a future request, staff approval, notification delivery, cancellation, image upload and map directions on staging. Verify backups and define a guest-data retention policy before launch. The staff dashboard loads all reservations and should be paginated as records grow.


## Optional browser regression test

Use only an isolated, newly seeded local database with outgoing mail disabled. This test writes real records. Install Chrome and run `npm install --no-save playwright`. In a second terminal set SITE_URL to the local server origin, TEST_ADMIN_PASSWORD to its test password and DISPOSABLE_DATABASE to yes. Run `node smoke.cjs`. The script checks seven viewport widths, access control, booking validation, admin confirmation, private cancellation, replay and simultaneous submissions.

## Menu photography and QR codes

The menu uses the image assigned in the dashboard first. If none is set, the original Albanian product name selects an illustrative Commons photograph from lib/photos.json. The files in public/ushqime are licensed individually. Keep public/fotografite.html with them. Replace illustrative shots with verified restaurant photography as it becomes available. Renamed or new products need an uploaded photo.


The Kodi QR button and the PNG now target https://restaurant-meli-menyja.fernygull16.chatgpt.site/ over HTTPS. PUBLIC_MENU_URL is an optional override for this exact destination. Keep the same address when publishing future menu changes so printed codes continue to work.

Only the menu is public. It is a snapshot. Changes in the local admin dashboard do not sync automatically. To refresh the site, run node --env-file=.env export-menu.mjs publicmenu/dist from this directory with the current database connected, review the export and republish the publicmenu directory through Sites to the existing project. Keep public.css, menu.js and the hosting manifest. Check product names, prices, availability and illustrative photos before handing the code to customers. The browser and server tests use the local database and do not change the public snapshot.
