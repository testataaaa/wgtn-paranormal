# Wellington Paranormal Sightings: setup guide

A copy of the Wellington Whale & Dolphin Sightings site, changed for ghosts, ghouls, vampires, UFOs and anything else unexplained. It works the same way: a map, a sighting form, phone alerts through ntfy, and moderation through `?admin`.

Because you already run the whale site, setup is shorter: about 15-20 minutes.

## What's different from the whale site

- Categories: Ghosts (ghost, shadow figure, poltergeist), Creatures (ghoul, vampire, werewolf, unknown creature), UFOs (lights in the sky, craft, alien encounter) and Something unexplained.
- Form questions: "What happened?" (floated, vanished, cold spot, objects moved and so on), "Did anyone else see it?", "Which way did it go?" with a "Vanished" option, and "Was anyone hurt or in danger?", which points to 111.
- Sightings can be logged up to 30 days after the event (the whale site allows 3 days), and the list shows up to a year.
- The map opens on central Wellington, and pins can go anywhere in the region, not just on water.
- The confirm button reads "I've seen it too".
- Database tables are named `paranormal_sightings` and `paranormal_confirmations`, and photos go in a `paranormal-photos` bucket. Nothing clashes with the whale site.

## Step 1: Supabase (database)

Use your existing whale-site Supabase project. Supabase's free plan allows 2 active projects, and sharing one also means the whale site's daily keep-alive covers both.

1. Open your `wgtn-sightings` project in Supabase.
2. Open **SQL Editor**, click **New query**, paste in everything from `supabase/setup.sql`, and click **Run**. You should see "Success". This only adds new tables; it does not touch the whale sightings.
3. You will reuse the same **Project URL** and **secret key** that are already in the whale site's Netlify settings. You can copy them from there (Netlify, whale site, **Site configuration**, **Environment variables**).

If you prefer a separate Supabase project, follow Step 1 of the whale site's README instead, then run this `setup.sql`.

## Step 2: GitHub (site files)

1. On GitHub, click **+** (top right), then **New repository**. Name it `wgtn-paranormal` and click **Create repository**.
2. Click **uploading an existing file**.
3. Unzip the download. Open the `wgtn-paranormal` folder and drag **everything inside it** (the `site`, `netlify` and `supabase` folders plus `netlify.toml` and `README.md`) into the upload box. Use Chrome or Edge so the folders are kept.
4. Click **Commit changes**.

## Step 3: Netlify (website)

1. In Netlify click **Add new site**, then **Import an existing project**, then **GitHub**, and choose `wgtn-paranormal`.
2. Leave the build settings as they are and click **Deploy**.
3. Go to **Site configuration**, then **Environment variables**, and add:

| Key | Value |
|---|---|
| `SUPABASE_URL` | Same as the whale site |
| `SUPABASE_SECRET_KEY` | Same as the whale site |
| `NTFY_TOPIC` | A new topic name, different from the whale one (see Step 4) |
| `ADMIN_TOKEN` | A long password for moderation, at least 12 characters. Use a different one from the whale site. |

4. Go to **Deploys**, click **Trigger deploy**, then **Deploy site**.
5. Under **Site configuration**, then **Change site name**, pick something like `wgtn-paranormal` to get `wgtn-paranormal.netlify.app`.

## Step 4: Alerts (ntfy)

1. Choose a new, hard-to-guess topic name, for example `wgtn-spooky-x4m9`. Do not reuse the whale topic, or whale watchers will get ghost alerts.
2. Put it in `NTFY_TOPIC` in Netlify.
3. In the ntfy app, tap **+** and subscribe. The site's **Get alerts** button lists the topics:
   - `your-topic` for everything
   - `your-topic-ghosts`, `your-topic-creatures`, `your-topic-ufo`, `your-topic-other` for one category

## Step 5: Test it

1. Open the site, tap **Log a sighting**, place the pin, choose what you saw and tap **Log sighting**.
2. Check it appears on the map and your phone gets an alert.
3. Delete the test: open the site with `?admin` on the end, tap **Delete** and enter your `ADMIN_TOKEN`.

## Running the site

- **Moderation:** expect more joke and prank entries than on the whale site. Use `?admin` to hide or delete them. The limit of 3 sightings per person per 10 minutes and the hidden spam trap still apply.
- **Privacy:** delete any entry that names a private person or gives a private home address.
- **Changing things later:** edit files on GitHub (pencil icon, then commit). Netlify redeploys within a minute or two.
- **Keep-alive:** this site also runs a daily check, so either site keeps the shared Supabase project awake.

## Optional settings

| Key | Purpose |
|---|---|
| `SITE_URL` | Custom domain for alert links, if you add one. |
| `NTFY_SERVER` | Use a different ntfy server instead of ntfy.sh. |
| `NTFY_TOKEN` | Access token if you reserve your topic with an ntfy paid plan. |
| `IP_SALT` | Any random text. Used to anonymise visitor addresses for spam limits. |

## Files

- `site/index.html`: the website (map, list, sighting form, alerts and guide).
- `netlify/functions/`: server code. `submit` saves sightings and sends alerts, `sightings` lists them and exports CSV, `confirm` handles "I've seen it too", `admin` handles moderation, `keepalive` runs daily.
- `netlify/lib/kinds.mjs`: the list of sighting types and "What happened?" options.
- `supabase/setup.sql`: database setup.

To add or rename a sighting type, update the list in both `site/index.html` (near the top of the script, `KINDS`) and `netlify/lib/kinds.mjs`.
