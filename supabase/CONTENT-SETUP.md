# Content setup

1. Have your database administrator provision the Supabase project using the supplied `schema.sql` and your existing authentication setup.
2. In the Supabase SQL Editor, run `content-extensions.sql` to add the new content fields to an existing database.
3. For a new catalogue, run `seed.sql`. Its conflict handling preserves existing values. It can restore missing seed entries, so review it before running against a curated catalogue.
4. Copy `.env.example` to `.env.local` in the project root. Fill in `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` with your project's URL and public key.
5. Run `npm install`, then `npm run dev`. Open `http://localhost:3000/admin` and use your existing administrator access.
6. For deployment, set the same two environment variables in Vercel and redeploy. Apply the SQL files to the database used by that deployment.

Use the admin dashboard to edit temples, linked pujas, online services, Pandits, banners, navigation, sections, settings and media. Homepage steps and festival entries are under Sections & Site Settings. Banner scheduling times are in IST.

Open the public site in a second browser and change a non-sensitive content field in the dashboard to check live updates. Updates also refresh when a public tab regains focus. If updates do not arrive, check your project's existing Realtime configuration with your database administrator.

Pandit profiles and homepage steps/festivals are stored as separate JSON entries in site settings. Simultaneous edits to the same catalogue can overwrite each other, so coordinate edits between administrators.
