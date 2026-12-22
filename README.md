# anicoop — how to open it, put it online and install it as an app

## Open it on your PC right now (quick test)

Double-click `index.html`. It opens in your browser and you can log in and use everything.
Two things only work once it's online (step 2): installing it as an app, and some YouTube trailers.
YouTube needs a real website address to play trailers, so some won't play from a file on your PC.

**Want the full app on your PC without putting it online?** If you have VS Code:

1. Install the "Live Server" extension.
2. Open this folder in VS Code and click **Go Live** in the bottom-right corner.
3. It opens at `http://127.0.0.1:5500`, where trailers play and the Install button works.

anicoop is an installable web app (a PWA). You put this folder online once, and after that you and your friends open the link and tap Install. You get an app icon, it opens in its own window, it starts fast and it updates itself.

## 1\. Set up the database (skip this if you already did it)

Supabase → SQL Editor → paste all of `supabase\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\_setup.sql` → Run.

## 2\. Put it online for free (about 2 minutes)

The easiest way is Netlify Drop:

1. Go to https://app.netlify.com/drop and log in. It's free.
2. Drag this whole **anicoop** folder onto the page.
3. You get a link like `https://something.netlify.app`. You can rename the site in Site settings.

Other free hosts work too: GitHub Pages, Cloudflare Pages or Vercel. It has to be served over **https** or it can't be installed.

## 3\. Tell Supabase about the new link

Supabase → Authentication → URL Configuration:

* **Site URL**: your new link
* **Redirect URLs**: add your new link

Without this, the confirmation links in sign-up emails still point to the old address.

## 4\. Install it (each friend does this once)

After installing, anicoop gets its own icon in the Start menu, on the desktop and in the taskbar. It opens in its own window like any other program.

|Device|How|
|-|-|
|Windows / Mac (Chrome or Edge)|Open the link. Click the Install icon on the right side of the address bar, or use the "Install anicoop" pop-up in the app.|
|Android (Chrome)|Open the link, then tap ⋮ → **Install app** (or use the pop-up).|
|iPhone / iPad (Safari)|Open the link, then tap Share → **Add to Home Screen**.|

## Updating the app later

Change the files, then drag the folder onto Netlify again. In `sw.js`, change `VERSION` (for example to `anicoop-v2.0.1`). Everyone's app picks up the new version the next time they open it.

## Changing styles

`app.css` is pre-built from `src/input.css` with Tailwind. After editing classes, rebuild it:

```
npx tailwindcss@3 -c src/tailwind.config.js -i src/input.css -o app.css --minify
```

## Files

* `index.html` – page layout
* `app.js` – all the app logic
* `app.css` – compiled styles
* `sw.js` + `manifest.webmanifest` + `icons/` – what makes it an installable app
* `supabase\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\_setup.sql` – database setup


## Games section (IGDB / Twitch) — one-time setup

Game data comes from IGDB, which is run by Twitch. IGDB doesn't allow calls straight from a website, and your
Twitch **Client Secret must never go in `app.js`** (anyone can read that file). So the app talks to a small
Supabase Edge Function (`supabase/functions/igdb/index.ts`) that keeps the secret on the server.

**Option A: Supabase dashboard (no installs)**
1. Supabase → **Edge Functions** → **Deploy a new function** → **Via Editor**. Name it exactly `igdb`.
2. Paste in everything from `supabase/functions/igdb/index.ts` and deploy. Leave **Verify JWT** turned on.
3. Supabase → **Edge Functions** → **Secrets** → add two secrets:
   * `TWITCH_CLIENT_ID` = your Twitch Client ID
   * `TWITCH_CLIENT_SECRET` = your Twitch Client Secret

**Option B: Supabase CLI**
```
supabase login
supabase link --project-ref trbwiqkgrifeigntvhmh
supabase secrets set TWITCH_CLIENT_ID=your_id TWITCH_CLIENT_SECRET=your_secret
supabase functions deploy igdb
```

Also run the whole `supabase_setup.sql` again (v7.4). It lets the Manhwa, Games and Movies & TV rankings save.

If your Twitch secret was ever pasted anywhere public, make a new one in the Twitch developer console
(dev.twitch.tv → Your Console → Applications → Manage → New Secret) and update the secret in Supabase.

## Movies & TV

The section is wired up like the others (lists, squads, rankings, stats, privacy) but has no data source yet.
Browse shows a "not connected yet" panel. When you have an API (TMDB, for example), plug it in where `TV_NOT_READY`
is used in `app.js`. Movie/TV ids use their own number range (`MOVIE_BASE`), so they never clash with anime or game ids.

## v7.5 update checklist

1. Run the whole `supabase_setup.sql` again. It adds the Feedback board, the shared "story order" for game series,
   and the separate Movies / TV shows rankings.
2. Update the `igdb` Edge Function: paste the new `supabase/functions/igdb/index.ts` and deploy again (the secrets stay).
   The new version adds Steam data (price, reviews, Metacritic, players now), time to beat and game characters.
3. Re-upload the folder to your host.

Notes:
* "Top 100" ranks by a weighted score (rating and number of votes), not the raw rating.
* Price sorting in Games uses Steam prices for the games that are loaded (IGDB has no prices). Games not on Steam go last.
* Story order: IGDB has no chronological order, so anyone signed in can arrange a series (Arrange → drag). Everyone sees it.
* There is no IMDb rating for games. Game pages show IGDB user + critic ratings, Metacritic and Steam reviews instead.

## v7.6 update checklist

1. Update the `igdb` Edge Function again (paste the new `supabase/functions/igdb/index.ts`, deploy). It now also talks to
   MangaDex: latest chapter + status on manga posters and the chapter list on manga pages. No SQL changes this time.
2. Re-upload the folder.

Notes:
* Manga "Read" lists official sources (from AniList and MangaDex) and MangaDex's chapter list. Chapters open on the
  source's own website. Nothing is hosted or copied into anicoop.
* Anime "Watch" only links to legal services (the streaming sites AniList knows, official free YouTube channels,
  and JustWatch for your country). anicoop doesn't aggregate unofficial streaming sites.

## v7.7 — Extensions + in-app manga reader

1. Update the `igdb` Edge Function again (paste the new `supabase/functions/igdb/index.ts`, deploy). It adds the
   "pages" call the reader needs. No SQL changes.
2. Re-upload the folder.

How it works (like Mihon): anicoop has no manga of its own. In the Manga section, open **Extensions** and install:
* **MangaDex**: read MangaDex chapters in the app (MangaDex's official API, which allows third-party readers).
  Chapters that MangaDex only links to (official releases) still open on the publisher's site.
* **Local files**: open CBZ / ZIP archives or images from your device. They're read in the browser and never uploaded.

The reader has Manga (right-to-left), Comic (left-to-right) and Webtoon (vertical) modes, remembered per title.
Finishing a chapter marks it read on your list (can be turned off in Extensions). There's also a "Mark read" button.

## v7.8 — Website sources (Mihon-style extensions)

1. Update the `igdb` Edge Function again (paste the new `supabase/functions/igdb/index.ts`, deploy). It adds the
   `fetch` call that website sources use. No SQL changes.
2. Re-upload the folder.

Manga → **Extensions** → **Website sources**:
* **Add a website**: paste the site's address and pick its template: *Madara* (WordPress manga sites) or
  *MangaThemesia* (MangaStream-style sites). Most manga sites use one of these. Press **Test**, then **Install**.
  *Custom* lets you enter your own CSS selectors as JSON.
* **Install from a repository**: paste a link to a JSON file with a list of sources:
  `{"name": "My repo", "sources": [{"name": "Site", "baseUrl": "https://…", "template": "madara", "lang": "en"}]}`

On a manga page, pick a source tab above the chapter list. anicoop finds the title on that site (or asks you which
result is right, then remembers it), lists its chapters, and opens them in the built-in reader, not on the site.
Extensions are settings only (no code), and pages are read without running the site's scripts, so no ads or trackers.
Sites behind Cloudflare's "checking your browser" page can't be read this way.

### Mihon / Tachiyomi repositories (v7.8.1)
Paste a repository's GitHub page (e.g. `https://github.com/keiyoushi/extensions`) or its `index.json` /
`index.min.json` file into **Install from a repository**. anicoop lists every site in it (search + language filter;
18+ sources only if the owner allowed 18+ for you). Mihon extensions are Android code that a website can't run, so
**Install** first checks the site:
* built on **Madara** or **MangaThemesia** → installed and readable in anicoop;
* behind **Cloudflare's bot check** → can't be read here (Mihon passes that check inside the phone's browser);
* custom-built site → needs its Android extension, can't be read here.
Roughly 1 in 6 sites in a big repository fall in the first group; most of the rest are behind Cloudflare.

### v7.8.4 — making Mihon repositories actually usable
* **Find readable sources** (in a repository's list) checks every source for you: it only marks a site ✓ readable if
  a test title's chapter really returns page images. Results are remembered for a week.
* A third template, **Generic (smart guess)**, reads many sites that aren't Madara/MangaThemesia by recognising title
  links, chapter links and the chapter's images. It also finds each site's own search address by itself.
* Sites that block their images on other websites are read through the proxy automatically.
* Tested on Keiyoushi's English list: 58 of 368 sources readable end to end (e.g. MangaPill, Asura Scans, MangaFox,
  MangaHere, Mangabat, MangaDNA, Galaxy Manga). Most others are behind Cloudflare or need their own Android code.

## v7.9 — Movies & TV (TMDB) + Songs (Spotify)

1. Supabase → **Edge Functions → Secrets** → add three secrets:
   * `TMDB_TOKEN` = your TMDB **API Read Access Token** (the long one starting with `eyJ…`)
   * `SPOTIFY_CLIENT_ID` = your Spotify Client ID
   * `SPOTIFY_CLIENT_SECRET` = your Spotify Client Secret
2. Update the `igdb` Edge Function (paste the new `supabase/functions/igdb/index.ts`, deploy).
3. Run the whole `supabase_setup.sql` again (it allows a Songs ranking).
4. Re-upload the folder.

Notes:
* Movies & TV: trending, search, filters (movies / TV shows, genre, year, status, sort), movie & show pages with trailers,
  cast (heart a character to favorite it), seasons, collections, IMDb link and **where to watch in your country**
  (streaming data by JustWatch through TMDB). Top 100 is weighted by votes.
* Songs: Spotify search (genre / year / hide explicit) and song pages with the Spotify player. New Spotify apps can't
  read Spotify's own charts, so "trending" and Top 100 are Apple Music's public most-played chart (pick a country),
  matched to Spotify tracks. Statuses: On Repeat, Want to Hear, Listened, On Hold, Skipped; progress counts plays.
* AniList has been returning empty lists for some manga requests; anicoop now works around it automatically.

### v7.9.1 — faster sections
* Each section's first Browse page is remembered: opening a section you've seen shows it instantly and refreshes it
  quietly in the background (the default view is kept in the browser, so it's instant after a restart too).
* A few seconds after the app opens, the other sections are prepared in the background.
* Requests for what you're looking at go ahead of background jobs (list checks, alerts, home posters).
* Games' default page is one request instead of two (needs the updated `igdb` Edge Function).
* AniList's trending sort for manga is currently broken (it can hang ~10 s and return nothing); anicoop switches to
  popularity after 2.5 s and remembers it.

## v8.0 — filters, looks & fixes

**To update:** re-upload the folder. Recommended: also redeploy the `igdb` Edge Function (paste the new
`supabase/functions/igdb/index.ts`, deploy). No SQL changes.

* **Songs fixed.** Spotify blocked the app for ~19 h: every chart load sent ~100 Spotify searches (one set per
  visitor's region). Browsing, search, genres, charts and Top 100 now come from Apple Music (free, no key, with 30-second
  previews). Spotify is only asked once per song, when you open it, for the player. Songs saved earlier still work.
  The new Edge Function also stops calling Spotify while Spotify says it's blocked, so a block can't drag on.
* **18+ manga fixed.** AniList no longer lists adult manga, so the "18+ only" list comes from MangaDex (by AniList id)
  with AniList details.
* **Filters:** pick several genres / tags (titles must have all of them); every active filter shows as a chip above the
  results with its own ×; the filter bar stays pinned under the header while you scroll. Movies & TV got Tags.
* **Movies & TV:** no anime (Japanese animation is in the Anime section); erotic titles only with "18+ only" on;
  click an actor to see their page (bio, details, known for, behind the camera, favorite them).
* **Look:** Geist font (the anicoop logo, ".studio" and the "// …" lines keep their fonts); secondary text and button
  borders follow your accent colour; livelier hover/click on buttons; bigger section switcher; clearer stats in light
  mode; back-to-top button; header icons reordered (settings · feedback | notifications · friends · chat), random
  button removed from the header (still in Browse).
* **Home:** the 4 posters stand along the line in 3D and can be saved straight to Plan / Watching / Completed.
* **Profile:** page background like Steam (Settings → Profile → Page background: themes, a banner from your list, a
  link or an upload, with a darken slider — friends see it); My rankings is full width.
* Squad rename is an in-app pop-up; "Squad talk" is now "Comments"; the Saved links section is gone; the ✓ next to a
  manga chapter (and the reader's button) marks it read **or** unread.
* Faster first loads: the server function is woken at start-up, other sections load sooner, and pointing at a
  section starts loading it before you click.

### v8.1 — polish
Re-upload the folder (no server or SQL changes).
* Dropdowns now open a menu in the site's own style (search inside long lists, ✓ to tick / untick several genres or tags).
* Select + Random pick live in the pinned filter bar, so they're always there while you scroll.
* The section switcher moved to the right side of the header; the tabs stay centred.
* Searching (e.g. Songs) from far down the page scrolls you up to the new results; Apple searches fall back to our
  server if your browser blocks them.
* Back-to-top button fixed (it wasn't being drawn at all) and it now shows after about one screen.
* Movies & TV: region tags (K-drama, C-drama, J-drama, Thai, Turkish, Bollywood, British, Nordic noir…) and ~40 more themes.
* Home: original grey text is back; the 4 posters sit centred between P1 and P2.
* Profile friends list buttons got the same hover / press effects; the poll winner is shown big and centred.

## v8.2 — roles, achievements, admin powers + Songs artists

**To update:** run the whole `supabase_setup.sql` again in Supabase → SQL Editor (it adds roles, role members,
achievements and the admin rules), then re-upload the folder. No Edge Function change.

* **Owner = full admin.** Settings → **Admin** (the old Owner tab):
  * **Roles:** make any role (name, colour, icon) and pick its powers — Full admin, Manage roles, Give achievements,
    Moderate, Manage feedback, Manage 18+. Order them with the arrows. Only the owner can make or hand out roles with
    "Full admin" / "Manage roles", so nobody can give themselves more power.
  * **People:** find anyone by username → give / take roles, give an achievement, remove their picture / banner / bio.
  * Roles (and "Owner") show under the name on everyone's profile.
* **Achievements** the owner (or a role with "Give achievements") hands out: title, description, icon, colour. They show
  on the person's profile with a shine; hover one to see what it's for and who gave it. Give them from someone's profile
  (Admin ▾ → Give achievement) or from Settings → Admin.
* **Moderation:** people with "Moderate" see delete buttons on everyone's posts, replies and comments (and can see every
  post); "Manage feedback" can change status / delete any feedback.
* **Songs:** searching an artist brings up their whole catalogue (up to 200 songs) plus a card to their **artist page**
  — photo, bio (Wikipedia), fans, albums / EPs / singles (open one to see its tracks) and every song, all inside anicoop.
  The Artist panel on a song page opens it too. 40+ more genres, and Tags: versions (acoustic, remix, live…),
  moods, anime / game / film songs and decades.
* Songs statuses: "Skipped" is now **Disliked**, and songs have no "On Hold".
* Home: section titles in your accent colour, the rest of the text white; the buttons on the 4 posters now line up with
  the mouse.

## v8.3 — rewatch counters, refresh keeps your page, MAL import fix, organised Songs

**Update:** just re-upload the folder. No database change this time (rewatch counters are saved inside each list entry).

* **Rewatching (anime):** a new **Repeating** status. Picking it on a finished anime starts rewatch #1, #2… (up to 5),
  each with its own episode counter; reaching the last episode finishes that rewatch and puts it back to Completed.
  "+1 EP" on a rewatch counts on the rewatch. Stats → *Episodes watched* counts every episode once; hover it to see
  the total with rewatches. Trying a 6th rewatch shows a pop-up and unlocks a secret badge. MAL / AniList imports
  bring their rewatch counts along, and a linked AniList account gets the rewatch count too.
* **Refresh keeps you where you were** (section, tab, title page, profile, artist page, open settings and scroll position).
* **MyAnimeList import:** titles AniList doesn't link to their MAL id are now looked up by name; batches no longer
  drop titles when AniList has two entries for one MAL id; titles already on your list are updated when the import is
  further along (e.g. Completed on MAL but Watching here). Anything still unmatched is listed by name after the import.
* **Songs:** results are a numbered track list (artist, album, year, length, your status) with *Group by*: Auto, Ranked,
  Artist, Album, Genre, Decade. Searching an artist shows Popular, then each of their releases in track order, then other matches.
  The covers grid is still one click away.
* **Artist pages:** Popular (their own songs first), then Discography split into Albums / EPs / Singles, newest first,
  with deluxe/clean editions merged and every release's songs in track order, then Features & other releases.

## v8.4 — Top 100 rework, playlists, song previews, game shelves, favourites

**Update:** run the whole `supabase_setup.sql` again (adds the `playlists` table), then re-upload the folder.

* **Top 100:** hiding a genre reloads the list right away (it used to go blank). Scores use the real number of people
  who rated each title and keep decimals (e.g. 9.06). Manga / Manhwa / Manhua and Movies / Series are separate lists.
  Songs show the 100 most streamed songs of all time (Spotify all-time list via Wikipedia), no explainer text.
* **Songs:** statuses are In Love / Liked / Disliked. Hover any song for a play button (30-second preview); a mini
  player follows you around the site and the volume is remembered. Artist pages have a Spotify-style discography
  (Popular releases / Albums / Singles and EPs): click a cover and its songs open right under it.
  **Playlists:** Songs → Solo list → New playlist, add songs from any song's edit window, reorder or remove them.
* **Games:** rows for New releases, Coming soon, Best of all time and Play together above the popular list.
  Platforms are just PC, PlayStation, Xbox and Mobile.
* **Favourites:** one section with Characters (anime / manga / games / movies & TV) and People (voice actors,
  actors, singers, staff). Artist pages have a "Favorite singer" button.
* **Fixes:** chat notifications stay read after a refresh; poll notifications open the right feed and scroll to the
  poll with the rest of the feed around it; the Browse side panel scrolls when zoomed in; the side panel lines up
  with the list in every section; the episodes-with-rewatches hover no longer flickers; "completed series" only
  counts a series when everything of it on your list is completed. Home's recommendation line is now a curve.

## v8.5 — organised sections, faster Top 100 & artist pages, global songs chart

**Update:** just re-upload the folder (no database change).

* **Anime, Manga, Movies & TV** now open with rows like Games: This season / Next season / Best of all time /
  Anime movies · Publishing now / Top manhwa / Best of all time / New & rising · In cinemas now / Popular series /
  Coming soon / Best of all time. Each section's rows load in one go and are kept for 2 hours.
* **Top 100:** pick **Rating + votes** (the weighted formula: a 9 from 100k people beats a 9.5 from 10) or
  **Rating only** (pure score; a tie goes to the one more people rated). Pages load in parallel (~1 s) and each list is
  kept for 6 hours, so it opens instantly the next time.
* **Songs:** "Top songs: Global" is the new default (the charts of 10 big countries combined); every country is still there.
* **Artist pages** show in under a second: the first 50 songs, then the full list, photo and bio fill in.
* **Removed** the watch / read links (streaming sites, reading sites, "Where to watch"). Episode and chapter lists stay.
* **Fix:** squad chips no longer hang off the bottom of a friend's profile card in the List view.

## v8.6 — Read / Watch window, anime & movie extensions, history, songs upgrades

**Update:** just re-upload the folder (no database change, no Edge Function change).

* **Read / Watch:** every manga, anime, movie and show has a big **Read** / **Watch** button (on the banner and in the
  button row). It opens one window with your sources and every chapter / episode, Netflix-style (number, picture, name,
  length, summary; TV shows have a season picker from TMDB). The old Extensions buttons are gone from the pages;
  Extensions now live inside this window.
* **Extensions for Anime and Movies & TV:** install Aniyomi repositories (e.g. `https://github.com/yuzono/anime-repo`)
  the same way as Mihon ones for manga. anicoop reads sites built on the **AnimeStream** and **DooPlay** WordPress themes
  and, otherwise, looks for the players on a site's episode pages. Episodes play in anicoop's own player: plain video
  files and HLS streams directly, site players inside a locked frame that can't open pop-ups or redirect you
  (a "pop-up blocker" switch is there in case a player refuses to load). Built in: **Internet Archive** (public-domain
  films & shows) for Movies & TV, and **Local video files** for Anime and Movies & TV.
* **Find sources with this title:** opened from a title, the check searches every source for *that* title — its own
  name, then its "Also known as" names, then the site's own "Alternative names" — and only marks sources that really
  have it and open here. It works again on the next title (it used to only work once).
* **18+ extensions** only show (and install) while the 18+ filter is on.
* **History** (button on every section's Browse page): chapters read, episodes watched, songs played and trailers
  watched, grouped by day. Remove one entry or clear a section. Kept on this device.
* **Songs:** Browse opens like the other sections (rows: Most streamed ever, USA, UK, Korea; covers view by default),
  "Show 100 more songs" on the chart and "Show 100 more" on Most streamed (beyond Wikipedia's 100, from kworb.net),
  a play button on each Most streamed row when you hover it, and the Artist / Album rows in a song's Info open the
  artist page / album.
* **Fixes:** the Home picks no longer flicker when you hover their edge; a friend's rankings are as wide as yours;
  the header fits on tablets and small or zoomed laptops (settings + feedback move into the section menu there), and
  the Feed's buttons wrap on phones. Nothing changes at 1100 px and wider.

## v8.7 — back button, album pages, one Top 100 ranking, fixes

**Update:** just re-upload the folder (no database change, no Edge Function change).

* **Back button works again** (v8.6's History list had taken the browser's `history` name, which broke Back and
  "stay on this page after a refresh").
* **Album pages:** the Album row in a song's Info (and "Album page" on an artist's release) opens the album's own page:
  cover, artist, release date, genre, label, length and every song.
* **Top 100:** one ranking — rating weighted by how many people rated it. Titles are compared on the score you see,
  so when two show the same score, the one more people rated is higher.
* **Read / Watch:** the button sits on the title's line (tablets and up); sources wrap onto a second line instead of
  running off the side; anime / movie sites never call episodes "chapters".
* **Anime sources:** installing one now checks that an episode really plays first; pages behind Cloudflare's check are
  recognised; titles on AnimeStream sites are read correctly (they used to include the latest episode's name).
  Sites like Anikoto / AniWave / AnimeKai / AnimeSogo / WCO lock their players behind code of their own, so they
  can't play here.
* **Songs:** Browse shows full rows only before "Show 100 more songs".
* **Smaller things:** posters no longer flicker when hovered at their edge; Home's top buttons use the theme colour;
  the Actors tab is gone from People in profiles; History is lighter (smaller entries, saved when the page is idle).

## v8.8 — full songs, a real song player, video sources

**Update:** re-upload the folder, then update the `igdb` Edge Function (paste the new
`supabase/functions/igdb/index.ts` and deploy). No database change. Songs and YouTube episodes already work before
the function update (slower, through the page reader); the update adds a direct YouTube search and the `{imdb}` blank.

* **Full songs:** each song is found on YouTube (the artist's own "Topic" upload first; covers, live and sped-up
  versions are skipped) and played in YouTube's own player, kept out of sight so you only hear it ("Video" shows it).
  Nothing is downloaded or converted to MP3. If YouTube has no match, or the owner blocks playing it outside YouTube,
  Apple's 30-second preview plays instead. The "Full / 0:30" button switches previews-only on and off.
* **Song player:** full-width bar with shuffle, previous, play/pause, next, repeat (list / one song), seek bar with
  times, queue (the album, chart or playlist you pressed play in), volume and lock-screen / media-key controls.
  It sits above every window, the manga reader and video player included, and the page and every window now end
  above it, so it never covers a button. A video or trailer pauses the song.
* **Video sources (anime, movies & TV):**
  * **YouTube** extension: plays free, official uploads of an episode or film (Muse Asia, Ani-One, TMS…).
  * **Player links:** add a player address with blanks anicoop fills in for the episode you pick:
    `{tmdb} {imdb} {anilist} {mal} {season} {episode} {title}` (Movies & TV can have a separate movie address).
    It plays in the pop-up-blocking frame. Only add players you're allowed to use.
* **Header:** the section switcher sits between the logo and the tabs.
* **Top 100:** a title can no longer appear twice (pages fetched together could overlap).
* **Home:** the top buttons really use the theme colour now (a white-text rule was winning).

## v8.9 — player fixes, Steam prices by region

**Update:** re-upload the folder. If you haven't yet, also deploy the v8.8 `igdb` Edge Function: full songs need it
to search YouTube reliably. No database change.

* **Songs that kept loading:** every step (finding the song, starting YouTube's player) now gives up after a few
  seconds and plays Apple's 30-second preview instead. If the browser blocks the sound until you tap, the bar says so;
  if a tap doesn't start it either, the preview plays. The player uses youtube.com (the no-cookie address could lose
  the player's "ready" signal). Pressing play on a song that's stuck starts it over.
* **Hide the player:** the bar's last button now hides it (the music keeps playing). A small round button in the
  bottom-left corner (the cover, with moving bars while it plays) brings it back.
* **Steam prices by region:** a game's Steam panel has "Prices in other regions": the store price in 22 regions,
  cheapest first, with a rough US-dollar value (exchange rates from open.er-api.com).
* **Poster quick menu** (the + on a card) is drawn on top of the page, so small cards (songs) no longer cut it off.
* **Header:** the small divider lines between the icons are gone.

## v9.0 — full songs from YouTube Music

**Update (both steps are needed for full songs):**
1. Re-upload the folder.
2. Supabase → Edge Functions → `igdb` → paste the new `supabase/functions/igdb/index.ts` → Deploy.
   Without this, songs play the 30-second preview and the player says why.

* **Songs are found on YouTube Music** ("Songs" search = the official audio tracks: no video intros, live or
  cover versions), then regular YouTube if needed. They play in YouTube's player, sound only. Nothing is downloaded
  or converted.
* **Blocked songs:** record labels often block their songs from playing outside YouTube. The player now tries the
  next few official uploads before falling back to the preview.
* **Fast previews when full songs can't work:** if the Edge Function is outdated or YouTube's player can't load,
  the preview starts within a few seconds, and for the next 10 minutes songs go straight to the preview.
* **The player tells you why:** "Finding it on YouTube Music…" while it looks; if the preview plays instead, the
  amber "0:30" badge explains why (hover it) and clicking it tries the full song again.

## v9.1 — add to playlist from anywhere, song fixes

**Update:** re-upload the folder (no database or Edge Function change).

* **Add to playlist from anywhere:** one small picker lists your playlists (a tick on the ones that already have the
  song) plus "New playlist". Open it from a song card's + menu ("Add to playlist…"), the ⊕ button on any song row
  (albums, artists, charts, playlists), the ⊕ in the player bar, or "Playlist" on a song's page.
* **Card menu no longer covers the card:** it opens beside the card (right, or left near the edge) after a short
  hover, so the card's play button stays clickable.
* **Songs:** the "+1 Play" row is gone from the card menu.
* **Random pick:** only uses titles (and genres) from the section you're in; on Browse it used to mix every section.

## v9.2 — continuous reading, music panel, random pick, emoji & GIFs

**Update:**
1. Re-upload the folder.
2. Supabase → Edge Functions → `igdb` → paste the new `supabase/functions/igdb/index.ts` → Deploy.
3. Supabase → Edge Functions → **Secrets** → add:
   * `EMOJI_API_KEY` = your emoji-api.com key (the full emoji list in chat)
   * `GIPHY_API_KEY` = a free GIPHY key (developers.giphy.com → Create an App → API). `TENOR_API_KEY` works too.
   Without them, chat shows a basic emoji set, and GIF uploads / links still work.

* **Continuous reading (manga & manhwa):** the next chapter's pages are fetched while you read. In Manga / Comic mode,
  turning past the last page opens the next chapter straight away; in Webtoon mode it's added under the one you're
  reading, with a small "Chapter N" divider. Every finished chapter is saved as read.
* **Music panel** (♪ in the header, the manga reader, the video player and the song bar): search songs, your
  playlists, liked and recent songs, and play them without leaving what you're doing. It opens on top of everything.
* **Random pick:** "Everything" (the whole catalogue) or "My lists". Everything has Browse's filters for the section
  you're in: genre (songs get all their genres), status (airing / publishing / finished / upcoming; games: released /
  upcoming / early access), format, and manga / manhwa / manhua.
* **Completed counts everything:** a manga without a final count uses MangaDex's latest chapter; a show listed without
  an episode count gets it from TMDB; a movie counts as 1.
* **Song search** also asks Spotify, so artists Apple's search misses (e.g. RILEY) show up; Apple's artist lookup
  checks 25 names instead of 5.
* **Chat:** emoji picker (search, categories, recent) and GIF search with trending GIFs.
* **Header:** a little space again between the feedback icon and notifications.

## v9.3 — Mihon server: AllManga, Bato, Webtoons, Tappytoon (and any other Mihon extension)

**Update:** re-upload the folder (no database or Edge Function change).

Some sites need their own extension code ("Not readable here: this site needs its own Android extension code"). A
**Mihon server** runs those real Mihon extensions on a computer, and anicoop reads through it.

### Set it up once (about 10 minutes)
1. Download **Suwayomi-Server** from https://github.com/Suwayomi/Suwayomi-Server/releases (latest release).
   On Windows take the Windows `.zip` (Java is included), unzip it, and run `Suwayomi Launcher`.
2. It opens its own page in your browser at **http://localhost:4567**.
3. There: **Settings → Browse → Extension repositories** (called **Extension stores** in newer versions) → add
   `https://raw.githubusercontent.com/keiyoushi/extensions/repo/index.min.json`
4. **Browse → Extensions** → install **AllManga**, **Bato.to**, **Webtoons.com** and **Tappytoon** (or any other).
   Tappytoon's paid chapters need you to log in to Tappytoon in that source's settings; free chapters work without.
5. In anicoop: a manga's **Read** window → **Extensions** → **Mihon server** → address `http://localhost:4567` →
   **Connect** → **Add** the sources you want. If Chrome asks to let the site "access other apps and services on this
   device", click **Allow**.

### Good to know
* The server has to be running while you read (it's on your computer). The address and login stay in your browser.
* To use it from your phone or from friends' devices, the server has to run on a computer that's always on
  (a home PC or a cheap / free cloud server) with a login set in its settings (Settings → Server → Basic
  authentication), reached over https. Enter that login in anicoop's Mihon server box.
* Sites behind Cloudflare's "checking your browser" page may still refuse the server.

## v9.4 — chapter banner, quick actions row, playlist adding, source check

**Update:** re-upload the folder (no database or Edge Function change).

* **Reading:** chapters still flow into each other; now a "Chapter N" banner shows when a new one starts, and in
  Webtoon mode the divider between chapters is a clear "Chapter N" label with "previous chapter saved as read".
* **Card quick actions:** hovering a card's + opens a compact row of round buttons just above it, inside the card
  (a caption names the one you're on). Its first button is Play, so the card's play button is never out of reach.
* **Playlists:** "Add songs" in an open playlist searches your songs and any song (Apple + Spotify); each row has
  Listen and one-click Add, and the panel stays open so you can add several.
* **Discography:** every release has a ▶ on its cover that plays it (the rest of its songs queued) without opening
  its track list.
* **On your sources:** opening a manga, anime or show checks your installed sources and shows which have it
  (✓ = click to read / watch there). Read / Watch starts on a source that has it.
* **Header:** a thin line between the feedback icon and the music icon.

## v9.5 — card menus, multi-select playlists, source badges

**Update:** re-upload the folder (no database or Edge Function change).

* **Card menus:** songs keep the row of round buttons (now always one line, above the +); every other section has
  the Solo list menu back, with "Play trailer" at the top so the card's play button is always one click away.
* **Select several songs → Add to playlist:** the Select bar (Songs) has "Add to playlist"; the picker shows how many
  of them each playlist already has and adds the rest.
* **Read / Watch window:** each source tab shows whether it has this title: ✓ green = has it, spinner = checking,
  faded ✗ = doesn't have it.

## v9.6 — Mihon sources without the 18+ switch, automatic play counts

**Update:** re-upload the folder (no database or Edge Function change).

* **Mihon server:** its sources show and can be added whatever the 18+ setting (the server is yours). Sources marked
  18+ there still carry the 18+ tag. Website sources and repositories keep the 18+ rule.
* **Plays count themselves:** a song counts as played after 30 seconds of listening (15 s for a 30-second preview).
  The count goes on the song's "Plays" in your list and shows on song rows (▶ 12) and next to songs in the Songs
  rankings on profiles (yours and friends'). Songs that aren't on your list keep their plays in this browser, and
  they're added when you add the song.

## v9.7 — Songs by permission, song stats, chapter order

**Update:** re-upload the folder, then run the SQL below once in Supabase → SQL Editor (it's also in
`supabase_setup.sql`, section 8d). No Edge Function change.

```sql
insert into public.app_config (key, value) values ('songs', '{"everyone": false, "users": []}') on conflict (key) do nothing;
drop policy if exists "admin: song settings" on public.app_config;
create policy "admin: song settings" on public.app_config for update to authenticated
  using (key = 'songs' and public.has_perm('manage_songs')) with check (key = 'songs' and public.has_perm('manage_songs'));
```

* **Songs are hidden until you're allowed**, like 18+: the Songs section, the music button, the player, song stats,
  the Songs ranking, artist and album pages all disappear. The owner picks who sees them in **Settings → Admin → Songs**
  ("Only people I pick" or "Everyone"). A role with **Manage songs** can do it too. Until the SQL is run only the
  owner sees Songs.
* **Song stats** say In Love / Liked / Disliked and show how many times each song was played (▶ 3), not "0/?".
* **On repeat** (Songs home): a play button instead of "+1 Play", and "Played 3 times".
* **Song page:** the play button is always there (also for songs from Spotify), and every song under
  "More from this album" has its own play button.
* **Volume:** dragging it all the way down mutes; un-muting from there brings the last volume back.
* **Read window:** a "Newest first / Oldest first" button above the chapters (remembered).
* **Home:** the 4 posters no longer go blurry for a moment when you hover them.

## v9.8 — phone layout, saved GIFs, faster songs, Squads inside Solo

**Update:** re-upload the folder (no database or Edge Function change).

* **Phones:** the bottom-bar icons were almost invisible (fixed); the Solo list's filters take two short rows instead of
  a whole screen; a title page shows the cover, title and Watch / Read first, then your list; smaller stat cards;
  tab rows scroll sideways; typing no longer zooms the page on iPhone; taps respond instantly.
* **Squads live inside Solo:** a Solo / Squads switch under the statuses (one less tab on the bottom bar).
* **Chat:** stickers removed (emojis replace them). **Saved GIFs** like Discord: tap the ☆ on any GIF (in the picker
  or in a chat) and it's in "Saved", on every device you sign in on.
* **Songs:** faster first play (YouTube's player loads in the background, a song played before starts without a
  new search, the next song in the queue is looked up early); music tries to keep playing when the phone locks or
  you leave the tab; artist names on song covers; better search order (exact titles first); search an artist's songs
  on their page; no more "2/?" anywhere for songs; the Songs ranking includes the songs people are In Love with; friends'
  Songs lists (for people allowed to see Songs).
* **Read window:** "Find chapter…" box (type 120 or a chapter name).
* **Friends:** pending requests (sent or received) open that person's profile.
* **Continue reading / watching cards** open the title with the Read / Watch window already up.
* **Compare** works per section (Anime, Manga, Games, Movies & TV, Songs) with that section's numbers, and opens on the
  section you're in.
* **Feed:** the tier list maker, poll / question pickers and hints follow the section you're in (games, movies & TV,
  songs… not only anime).

## v9.9 — sign in with Google / Discord, one feed for everything, Lists & Leaderboard, game characters, phone fixes

**Update:** merge the PR (GitHub Pages updates by itself), then **run the new SQL** below in Supabase → SQL Editor
(it's also section "8e" in `supabase_setup.sql`). No Edge Function change. To use the new sign-in buttons, switch the
providers on in Supabase (steps at the end of this section).

```sql
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  m jsonb := coalesce(new.raw_user_meta_data, '{}'::jsonb);
  base text;
  pick text;
  tries int := 0;
begin
  base := coalesce(nullif(trim(m->>'username'), ''), nullif(trim(m->>'user_name'), ''), nullif(trim(m->>'preferred_username'), ''),
                   nullif(trim(m->'custom_claims'->>'global_name'), ''), nullif(trim(m->>'full_name'), ''), nullif(trim(m->>'name'), ''),
                   nullif(split_part(coalesce(new.email, ''), '@', 1), ''), 'user');
  base := left(regexp_replace(base, '[^A-Za-z0-9_.]', '', 'g'), 20);
  if char_length(base) < 3 then base := 'user' || base; end if;
  pick := base;
  while exists (select 1 from public.profiles where lower(username) = lower(pick)) loop
    tries := tries + 1;
    pick := left(base, 16) || (1000 + floor(random() * 9000))::int::text;
    if tries > 25 then pick := 'user' || substr(md5(new.id::text), 1, 12); exit; end if;
  end loop;
  insert into public.profiles (id, username) values (new.id, pick) on conflict (id) do nothing;
  return new;
end;
$$;
```

1. **Sign in with Google, Discord, Facebook or Twitch** on the login page. A new account gets a username made from its
   name there (numbers are added if it's taken) and can change it in Settings → Account. Signing in with an account that
   has the same email as your anicoop account opens that same account.
2. **GIFs** scroll down instead of sideways.
3. **Solo → Lists** and **Top 100 → Leaderboard** (tabs and the phone's bottom bar).
4. **Game characters:** the tier list maker in Games can add a game's whole cast ("Characters from a game") or single
   characters ("Pick one by one" → Characters); polls in Games search game characters. Characters with no picture on
   IGDB now get one from the game's Fandom wiki (or Wikipedia) — on game pages, tier lists, polls and favourites.
   The few left show their initials instead of a blank.
5. **One feed for every section**, with filters on top: All, Anime, Manga, Manhwa, Games, Movies & TV (and Songs).
   Every post shows which section it's about (tap it to see only those). When you post, "About:" picks where it shows
   (it starts on the section you're in).
6. **Continue reading** opens the exact chapter and page you were on (or the next chapter, if you finished that one).
   Closing the reader shows the chapter list.
7. **Phones:** filters with a search box (Genre, Tag…) no longer open the keyboard by themselves, and the list stays
   open when the keyboard comes up.
8. **Phones:** every row of tab buttons (like Anime / Manga / Games / Movies & TV) scrolls sideways when it doesn't fit.
9. **Phone headers:** Home fits every button; in Browse (and the other tabs) Settings and Feedback are back in the
   header. The back arrow and small logo step aside on phones (the phone's back works; Home is in the section menu).
10. **Hide genres** is clearly on ("Genres hidden" + a count, filled) or off, and hidden genres are red and marked "hidden".
11. **Selecting several titles on a phone:** the bar at the bottom says what each button does (Watching, Planning,
    Completed…, Add to squad, Remove) in three short rows.
12. **The music button** (after you hide the player) can be dragged anywhere; it stays where you leave it.
13. **Search shows the most popular first** (anime, manga, games, movies & TV). Games search also finds the big ones
    it used to miss (e.g. "zelda" now starts with Breath of the Wild).
14. **Less memory:** long webtoon reads keep only 3 chapters loaded (the older ones above you are let go), the Leaderboard
    and feed skip drawing rows far off screen, and big lists use lighter data.
15. **Searching on a phone** shows the results first (the Top 5 boxes are hidden while you search).
16. **Leaderboard:** a **Select** button — tick titles and add them to your list in one go.
17. **Movies:** a **Franchise** list (e.g. every Harry Potter movie) in release order or a story order anyone can
    arrange, with each movie's length, the whole franchise's watch time and how many you've seen.
18. **Keyboard:** **Shift+N / Shift+P** (or **Ctrl+→ / Ctrl+←**) for next / previous song. On computers the keyboard's own
    ⏭ ⏮ keys now work with full songs too.

**Switching on Google / Discord / Facebook / Twitch sign-in** (do only the ones you want; a button that isn't switched
on says so when tapped — ask to have it removed from the page):

1. Supabase → **Authentication → URL Configuration**: set **Site URL** to your site's address
   (e.g. `https://dripslayer1.github.io/anicoop/`) and add the same address under **Redirect URLs**.
2. Supabase → **Authentication → Providers** → open the provider and turn it on. It shows a **Callback URL**
   (`https://trbwiqkgrifeigntvhmh.supabase.co/auth/v1/callback`) and asks for a **Client ID** and **Client Secret**,
   which you get from that site:
   * **Google:** console.cloud.google.com → APIs & Services → OAuth consent screen (fill it in), then Credentials →
     Create credentials → OAuth client ID → Web application → add the Callback URL under "Authorized redirect URIs".
   * **Discord:** discord.com/developers/applications → New Application → OAuth2 → add the Callback URL under Redirects,
     copy the Client ID and reset / copy the Client Secret.
   * **Facebook:** developers.facebook.com → My Apps → Create app (Authenticate with Facebook Login) → Facebook Login
     settings → add the Callback URL to "Valid OAuth Redirect URIs"; App ID and App Secret are in App settings → Basic.
     The app has to be switched to **Live** before other people can use it.
   * **Twitch:** dev.twitch.tv/console → Register Your Application (a new one, not the IGDB one) → OAuth Redirect URL =
     the Callback URL → copy the Client ID and a new Client Secret.
3. Paste the ID and secret into Supabase and **Save**. Keys stay in Supabase only — never put them in the repo.

> **v10:** the Google / Discord / Facebook / Twitch buttons were taken off the login page again (email sign-in only).
> If you switched any of them on in Supabase, you can switch them off there too (Authentication → Providers); accounts
> already made with them keep working either way.

## v10.0 — MyAnimeList sync, more GIFs, tier lists for every section, "Wanna Rewatch", 18+ kept private, header search

**Update:** merge the PR (GitHub Pages updates by itself), then:
1. **Run this SQL** in Supabase → SQL Editor (it's also section "8f" in `supabase_setup.sql`; needed for item 18):
   ```sql
   alter table public.account_links add column if not exists refresh_token text;
   ```
2. **Deploy the Edge Function again** (Supabase → Edge Functions → `igdb` → replace the code with
   `supabase/functions/igdb/index.ts` → Deploy). It adds more GIFs when scrolling (item 1) and MyAnimeList sync (item 18).
3. For MyAnimeList sync, do the one-time **MyAnimeList setup** at the end of this section.

1. **GIFs:** scrolling down in the GIF picker loads 30 more each time.
2. **Tier lists in every section:** a switch at the top picks what you rank: **Characters** (Artists for Songs) or the
   titles themselves (Anime, Manga, Games, Movies & TV, Songs). Characters come from a title's whole cast, one by one, by
   tag/genre (anime & manga) or **from your list** (the main characters of your best-rated titles). Movies & TV
   characters use the actor's photo; Songs ranks artists (with their Deezer photos).
3. **Music with the screen off:** full songs come from YouTube's player, and phone browsers stop it when the screen
   locks or you switch apps (YouTube keeps background play for its Premium app, so no website can switch that off).
   Now: the lock-screen play button always resumes it, the song carries on by itself when you come back, and the lock
   screen shows the song's progress. The 30-second previews keep playing in the background.
4. **Login:** the Google / Discord / Facebook / Twitch buttons are gone (email only).
5. **Home:** "P1" is now on the left of its dot.
6. **Scrollbar:** the page's scrollbar is wider and easier to grab, like YouTube's.
7. **Select several:** a **Hide** button shrinks the selection bar into a small "3 selected" pill (tap it to open it again).
8. **Select several:** the selection bar no longer shows on top of Settings, a title's page, a profile or any window.
9. **Search button** (🔍) next to Settings on every page: it opens Browse of the section you're in with the search box
   ready to type in.
10. **Random pick:** add the pick to your list right there (Plan / Watching / Completed / Wanna rewatch).
11. **Random pick:** the dice buttons **1 2 3 4** in the corner roll that many picks at once, each with its own add buttons.
12. **"Series" count** (seasons of the same show count once) is more accurate: seasons are now joined through the
    seasons in between even when those aren't on your list (e.g. season 1 + The Final Season = 1 series), a failed
    lookup is asked again instead of being remembered as "no seasons", and the saved data refreshes every 2 weeks.
13. **Recommendations, related titles and franchise lists** have the same add buttons (Plan / Watching / Completed /
    Wanna rewatch) on every title.
14. **Select several:** after adding the selected titles to a list, they're unselected (they stay on the page), ready for
    the next ones.
15. **18+ stays private:** someone without 18+ access no longer sees 18+ titles anywhere: not on the owner's or a
    friend's list, rankings, stats (numbers are counted without them), squad lists, the feed or profile activity. New
    saves remember that a title is 18+; older saves are checked with AniList once (the answer is kept in the browser).
16. **Profile decorations:** 8 new effects (Autumn leaves, Confetti, Bubbles, Fireflies, Music notes, Matrix code,
    Lightning, Butterflies) and 8 new name styles (Ocean, Sunset, Toxic, Chrome, Vaporwave, Galaxy, Pulse, Retro 3D).
17. **Wanna Rewatch** (anime, movies & TV): a button on a title's page (and in the add buttons above) puts it on its own
    **Wanna Rewatch** list (a filter in Lists, and its own row there). The title keeps its status (Completed…); a title
    that isn't on your list yet goes in as Completed. Starting a rewatch takes it off the list.
18. **MyAnimeList sync:** Settings → Linked accounts → **Connect MyAnimeList**. From then on, every change to your solo
    list (add, status, episodes / chapters, score, rewatches, remove) is copied to your MyAnimeList list too, like AniList
    sync. **Copy my whole list to MyAnimeList** sends everything once. Only anime and manga (MyAnimeList has no games,
    movies or songs), and scores are rounded to whole numbers there. Each friend connects their own MyAnimeList.

**MyAnimeList setup (once, by the owner).** MyAnimeList only lets registered apps change lists, so the site needs its own
free "API client":

1. Sign in on myanimelist.net and open **myanimelist.net/apiconfig** → **Create ID**.
2. Fill it in:
   * **App Type:** `web`
   * **App Redirect URL:** your site's address exactly, e.g. `https://dripslayer1.github.io/anicoop/` (with the `/` at
     the end)
   * **Homepage URL:** the same address
   * **Commercial / Non-Commercial:** Non-Commercial · **Purpose of Use:** hobbyist
   * the name / description / contact fields can be anything (e.g. "anicoop — a list tracker for friends")
3. Agree and **Submit**. Open the new app from the list: it shows a **Client ID** and a **Client Secret**.
4. Supabase → **Edge Functions → Secrets** (Manage secrets) → add two secrets:
   `MAL_CLIENT_ID` = the Client ID, `MAL_CLIENT_SECRET` = the Client Secret. (Keys stay in Supabase only — never in the
   repo.)
5. Done. The Connect MyAnimeList button now works for everyone (after the SQL and the Edge Function update above).

## v10.1 — countdown, header search box, more lists, fixes

**Update:** merge the PR (GitHub Pages updates by itself). **No SQL, no Edge Function change.**

1. **GIFs:** a **Show 30 more** button under the GIFs (scrolling down still loads more too — both need the v10 Edge
   Function).
2. **Tier lists on the Activity page** follow the filter at the top: Games → games or game characters, Manga / Manhwa →
   manga or manga characters, Movies & TV → movies & shows or their characters (with the actors' photos), Songs → songs
   or artists. The filters now sit **above** the post box.
3. (Music with the screen off: can't be done — YouTube only allows that in its Premium app.)
4. **Home:** P1's and P2's dots sit exactly on the ends of the line on every screen size (on wide screens they were off).
5. **Search button:** opens a small search box right in the header. Results from the section you're in appear as you
   type (most popular first, with your status if it's on your list); tap one to open it, **Enter** shows every result.
6. **New lists:** **Wanna Reread** (manga & manhwa) and **Wanna Replay** (games), like Wanna Rewatch.
7. **Rankings on your profile:** tap your score on any title to change it right there.
8. **Fixed:** a title's page showed "–" instead of your score and episodes / chapters. (That bug could also reset them to
   0 when you pressed Save on the title's page — it's gone.)
9. **New list for games: In Rotation** (the games you keep going back to). A game can be In Rotation and Playing / Beaten
   at the same time.
10. **Lists:** a **Genre** filter (the genres of what's on that list, with how many).
11. **Compare lists:** the "Select all / Add to my list" bar follows you down while you scroll.
12. **Compare lists:** tapping a row selects it; only the cover or the name opens the title's page.
13. **Trailers:** a **volume** slider (it remembers your level) and a **⚙ quality** button. YouTube doesn't let websites
    pick the quality anymore, so ⚙ switches to YouTube's own controls at the same moment, where its ⚙ → Quality works
    ("Simple controls" switches back).
14. **Removed** the "series" count (seasons of the same anime counted as one): anime and manga are counted title by title.
15. **Fixed the X buttons** in Settings and in "Squads & more" (and two other windows): they sat half outside the window's
    left edge; now they're in the top-right corner.
16. **Anime countdown:** Anime → **Countdown** (next to History). Trending anime, upcoming anime and every episode airing
    soon, each with a live timer (days / hours / minutes / seconds, in your time zone). **Only my list** shows the ones on
    your lists. On phones the three columns are three tabs.
17. **The + menu** (and the phone's list sheet) has every list of that section: On Hold and Dropped everywhere, plus Wanna
    Rewatch (anime, movies & TV), Wanna Reread (manga & manhwa), Wanna Replay and In Rotation (games).
18. **Settings → Profile decorations:** each one (avatar frame, profile theme, page background, effect, name style,
    badges) is a small row showing what you picked; tap it to open its options.

## v10.3 – v10.6 — my watch link (includes v10.2)

**No SQL, no Edge Function change.** Merge, hard-refresh (Ctrl+Shift+R), the footer says v10.6.

- **v10.2:** in Lists, the Genre filter sits right under "Sort by".
- **My watch link (anime and Movies & TV):** on a title's page, "Add where you watch it" saves any link (Crunchyroll,
  Netflix…) with that title on your list, so it's on every device. **Watch ep N** opens it in a new tab; back on
  anicoop a bar asks how many episodes you watched (1 by default, up to what's left). **Save** counts them like the +1
  button (a rewatch counts on its own counter, the last episode marks it Completed, AniList / MAL sync as usual);
  **Not yet** counts nothing. The question stays until you answer, even after a reload. Manga, games and songs don't
  have it (the owner's choice).
- **v10.4:** on anime and Movies & TV pages the big **Watch** button opens your saved link (and asks how many episodes
  afterwards). No link saved → a message, and the link box opens. The extra "Watch · continue" button is gone on
  computers (phones keep it, their banner button is hidden). Manga keeps Read as before. Anime pages list the
  **official sites** AniList has (Crunchyroll first, then Netflix, HIDIVE…): open one, or tap **Use** to save it as
  your watch link.
- **v10.5:** Browse → **Continue watching** (anime and Movies & TV): tapping a card opens your watch link straight
  away (and asks how many episodes afterwards) instead of the extensions window. The card shows where it opens
  ("▶ crunchyroll.com") or "no link saved"; with no link it opens the title's page with the link box ready.
- **v10.6:**
  - **Automatic links (anime):** no link of your own → Watch uses the official site AniList lists (Crunchyroll first),
    marked "AUTO". Settings → Lists → **Watch links** picks your service (or Off). Your own link always wins.
  - **{ep} links:** if a site's episode links end in the number, save …/episode-{ep} and Watch opens the right episode.
  - **The question remembers** how many you watched last time for that title,.
  - **Send:** in "My watch link", sends the link (on your episode) to a friend in chat.
- **v10.6.1:** an episode link can have the number itself in curly brackets (…/episode-{12}); it works like {ep}. Links
  saved that way before work too.
- **v10.7:** the "On your sources" row is gone from anime and Movies & TV pages (and those sources aren't checked in
  the background any more). Manga keeps it.
- **v10.7.1:** the "Back already? Nothing counted" rule is gone: the question always waits for your answer.

## v1.0 — renumbered (after v10.7.1)

The owner restarted the version numbers: the footer now says **v1.0** (it follows v10.7.1). **No SQL, no Edge Function
change.** Also in this update: the Extensions window only shows manga (anime / TV watch through your watch link).
- **v1.1:** watch links open in a **pop-up window** over anicoop on computers (one window, reused), not a new tab.
  Close it and the "how many episodes" bar lights up. Settings → Lists → **Open watch links in** switches back to a new
  tab. Phones always use a tab. (Crunchyroll, Netflix… refuse to be shown inside another site, so it can't be a
  window inside the page.)
- **v1.2:** the pop-up always opens in the middle of your screen (a window left open from last time is closed and
  reopened there) and first shows a short anicoop-style screen (cover, title, "Episode 5 · opening crunchyroll.com…")
  before the site loads. The site itself and the browser's window bar can't be restyled by another website.
- **v1.3:** the pop-up checks where it really opened and moves itself to the middle of the screen (Brave with anicoop
  installed as an app put it in the bottom-right corner on a 2560×1440 screen).
- **v1.4:** the manga reader opens in **Webtoon** (vertical scroll) for every title; a mode you pick for one title is
  still remembered for it.

## v1.0 — welcome tour (after v1.4; the footer says v1.0 again)

**No SQL, no Edge Function change.** Merge, hard-refresh (Ctrl+Shift+R), the footer says **v1.0**.

- **Welcome tour:** the first time each account opens anicoop after this update (after the sign-in animation), a tour
  walks through the important parts: sections, the main pages, search, Continue watching, adding with +, a title's
  list panel and watch link, Lists, the Feed, friends / chat / alerts, the profile and Settings. A spotlight slides to
  each feature and a card explains it; it opens the right pages by itself.
  - **Skip tour** (or Esc) ends it; ← / → keys or Back / Next move through it.
  - It's remembered with your account (Settings), so it doesn't show again on your other devices.
  - **Settings → Account → Take the tour** plays it again any time.
- **v1.0.1:** the tour is smooth now (the spotlight and card glide with GPU-friendly moves; no blur or glowing shadows
  redrawn every frame). New steps: **Random pick**, **Save where you watch it** (how to add a link, AUTO links,
  …/episode-{12}), **Watch, then count** (with a picture of the question), and three manga steps (**Reading manga**,
  **First time: add sources** with a Copy link button for https://github.com/keiyoushi/extensions, **Read & keep your
  place**). Songs aren't mentioned any more (only admins see them).
- **v1.0.2:** the tour's step 9 → 10 (a title's page → Lists) no longer stutters: while the tour runs, pages and
  posters appear without their fade-in, and the spotlight waits until the page has finished building.
- **v1.0.3:** the tour's manga sources part is hands-on: **copy** the repository link, then **paste it & load it**
  yourself in the highlighted box (the page behind the card works during that step; "Do it for me" pastes and loads it),
  then **install your sources** from the loaded list.

## v1.1 — card names, episode links without brackets, Play on Steam

**No SQL, no Edge Function change.** Merge, hard-refresh (Ctrl+Shift+R), the footer says **v1.1**.

- **Continue watching:** tapping a show's **name** opens its page; the rest of the card still opens your watch link.
- **Episode links just work:** paste an episode's link that ends in its number (…/episode-7, …-7/, …/7.html, ?ep=7) and
  Watch opens your next episode. No curly brackets needed (they still work). Links already saved work too. Numbers
  after "season" / "part" / "vol", and numbers bigger than the episode count (ids, years), are left alone.
- **Play on Steam:** a game on Steam has a **Play on Steam** button on its page. It opens Steam and starts the game
  (Steam offers to install it if you don't have it).

## v1.2 — Continue reading goes back to your spot · the episode question is back

**No SQL, no Edge Function change.** Merge, hard-refresh (Ctrl+Shift+R), the footer says **v1.2**.

- **Continue reading** (Browse) always opens the chapter and page where you stopped. If you had reached the last page
  of that chapter, it opens the next one. Your spot is saved with your list too, so it works on your other devices.
  (Only if you read or marked chapters somewhere else after that does it start from the first unread chapter.)
- **Fixed:** the "How many episodes did you watch?" question stopped showing after v1.0 (the tour's code hid it).

## v1.3 — link your Steam account

**No SQL. The Edge Function changed: deploy it again** (same as for MyAnimeList). Needs the secret `STEAM_API_KEY`
(Supabase → Edge Functions → Secrets), from steamcommunity.com/dev/apikey.

1. Merge, then deploy the `igdb` Edge Function again (Supabase → Edge Functions → igdb → paste the new
   `supabase/functions/igdb/index.ts` → Deploy, or `supabase functions deploy igdb`).
2. Hard-refresh (Ctrl+Shift+R): the footer says **v1.3**.
3. Settings → Import & sync → **Sign in through Steam**. You sign in on Steam's own page; anicoop only keeps your public
   Steam id, name and picture (with your settings). Users don't need to have spent anything on Steam.
4. If it says Steam didn't share your games: Steam → Profile → Edit Profile → Privacy Settings → **Game details: Public**.

What it does:
- **Import my Steam games** into Games: played in the last 2 weeks → Playing; played before → On Hold / Playing / Beaten
  / don't add (your pick); never played → Plan to Play / don't add. Hours come from Steam. Free-to-play games you've
  played count too. Games already on your list only get their hours updated. Run it again any time to refresh hours.
- **Game pages:** "Play on Steam" shows your hours for games you own; games you don't own say "Get it on Steam" (store page).

## v1.4 — Steam achievements, uncheck a status, fixes

**No SQL. The Edge Function changed again: deploy it** (Supabase → Edge Functions → igdb → paste the new
`supabase/functions/igdb/index.ts` → Deploy). Then hard-refresh: the footer says **v1.4**.

- **Steam achievements** (Steam linked in Settings → Import & sync): a game's page lists them like Steam does — icon,
  name, description (hidden ones stay hidden until you tap "show"), unlock date, and how many players have it (under 10%
  is marked rare). Filter All / Unlocked / Locked, sort by unlocked first, recently unlocked or rarest. Your **profile**
  shows the total over every Steam game you've played (unlocked / total, %, perfect games).
- **Play on Steam** opens an anicoop window (cover, hours, achievements) while Steam starts the game.
- **Uncheck a status:** in the + menu (and the phone's list sheet), tap the status it already has to take it off. If
  it's on In Rotation / Wanna … it stays only there ("No status"); otherwise it leaves your solo list (squads untouched).
  No-status titles are taken off AniList / MyAnimeList.
- **In Rotation** on a game that isn't on your list no longer makes it Playing.
- **"How many episodes did you watch?"** always starts at 1.
- **Fixed:** Continue reading sometimes jumped ahead (e.g. rereading chapter 1 with 8 read opened 8.5). Your spot is
  kept unless your chapter count went up after you left it.


## v1.5 — full check: fixes, security and speed, plus the add-ons you picked

**Run one small SQL (below) and deploy the Edge Function again** (Supabase → Edge Functions → igdb → paste the new
`supabase/functions/igdb/index.ts` → Deploy). Then hard-refresh: the footer says **v1.5**.

```sql
-- 8g. v1.5 — a role with "Manage 18+" can only change the 18+ setting
drop policy if exists "admin: 18+ settings" on public.app_config;
create policy "admin: 18+ settings" on public.app_config for update to authenticated
  using (key = 'adult' and public.has_perm('manage_18')) with check (key = 'adult' and public.has_perm('manage_18'));
```

**New (the add-ons you picked)**
- **"2 new"** on Continue watching cards: an airing anime with episodes out that you haven't counted yet.
- **Watch from your alerts:** a new-episode alert in the bell (for an anime you have a watch link for, yours or the
  automatic one) has a **Watch** button: it opens your link on your next episode and asks how many you watched.
- **Undo:** after removing a title (the + menu, the phone sheet, or Select → Remove) or unchecking a status, the message
  at the bottom has an **Undo** button for a few seconds. Everything comes back as it was (score, progress, rewatches,
  marks, watch link, reading spot, squad lists).
- **Steam hours, daily:** once a day when you open anicoop, the hours on the Steam games on your list follow Steam (only
  ever up; statuses and scores are left alone).
- **Achievements on your game posters:** e.g. 🏆 45/78 under the hours (games you've played on Steam).
- **Download my lists** (Settings → Import & sync): a backup file with everything (lists, squads, favourites, playlists)
  or a spreadsheet (one row per title) saved to your device.
- **What's new:** after each update a small window lists what changed (once, on each device). Settings → Account → "See
  what's new" opens it again. People who are new get the tour instead.

**Removed (you said yes):** the hidden anime / movies & TV "sources" (the in-site video player, player links, Internet
Archive, YouTube episodes), switched off since v10.7 — about 430 lines less to load. Manga reading is unchanged.

**Fixed**
- **AniList sync** also tried to send games, movies & TV and songs to AniList (which refused them and showed a "last sync
  problem"). Only anime and manga go there now.
- **Security:** a link inside someone's post or a chat episode card could be a disguised script (`javascript:`) that runs
  inside anicoop when clicked. Only real web links (http / https) are clickable now.
- **Security (the SQL above):** a role with the "Manage 18+" power could also change other app settings (who sees
  Songs, the AniList client id). Now it can only change the 18+ setting.
- **Steam achievements:** opening another game briefly showed (or, if Steam didn't answer, kept showing) the previous
  game's achievements.
- **Steam games:** the daily game check could remove the Steam link from games you imported from Steam, so "Play on
  Steam" and the achievements disappeared from them the next day.
- **Signing out** on a shared computer: the next new account made there got your linked Steam account, saved GIFs and
  "tour done", and could be asked your "how many episodes?" question. Now they stay with your account. The welcome
  tour is remembered per account.
- **Playlists:** "Add songs" didn't put the cursor in the search box (it caused an error instead).
- **Songs:** picking a genre while searching let every song with no genre through.
- **Games:** store links were in number order (Wiki before Steam); now Official site, Steam, Epic… as intended.
- **Tour:** says "Welcome to anicoop" (it still said 1.0).
- **Edge Function:** its memory could fill up during a big "Find readable sources" scan (thousands of sites) and make
  it fail for a while; its cache now has a size limit. It also refuses a few more local-network addresses.

**Faster**
- Every change on your list (each +1, each reading-spot save while you read) used to download your **whole list** again
  1.5 s later. Now only that title is updated, and changes from elsewhere (watch buddies, another device) arrive one by
  one. Saving in the big editor doesn't re-download your list either.
- **Profile pictures and banners** are now saved as files instead of as long text inside your profile, which every friends
  list, squad, chat and notification downloaded again and again. Yours moves over by itself the next time you open anicoop.
  Lists of people don't load banners at all any more (only a profile page shows them).
- Opening the app: your profile, settings, friends and lists load **at the same time** instead of one after another.
- **Lists** with hundreds of titles show them in steps (the first 60 of each status, more as you scroll), so the page opens
  quickly on phones too. Friends' lists too.
- The installed app keeps `app.js` / `app.css` for the version it's on, so opening it doesn't ask the server for them
  every time (an update still arrives straight away: each version has its own address).
- Vue and Supabase load from one CDN, at exact versions (cached for good, and never changed by a surprise update).
- "Find readable sources" no longer re-reads its whole results table after every single site it checks.
- Removed ~30 leftover functions nothing used any more, including one that asked the database for something on every
  title page you opened.

## v1.6 — watch together with friend tags, shared playlists, chat and tour fixes

**Run the database update once:** open [`supabase/v1.6.sql`](supabase/v1.6.sql), copy all of it, paste it in
Supabase → SQL Editor → New query → **Run**. (It's also section 8h of `supabase_setup.sql`.) No Edge Function change.
Then hard-refresh: the footer says **v1.6**. Until the SQL runs, titles from old squads don't show and invites don't work.

**Watch together (squads are gone)**
- Everything is on **one list**. On a title's page (the "Watching together" box), in the + menu ("Watch with
  friends…") or with **Select → Invite friends** (many titles at once), pick friends and send.
- Friends who say yes get the title on their list, and their **picture shows on the poster**. A **faded** picture is an
  invite nobody answered yet; a grey one is someone who dropped it.
- **Everyone keeps their own status.** The episode / chapter count moves together: when anyone counts one, the others
  move along (only forward, never back). If you finished it and your friend is new to it, it counts as a **rewatch** for
  you while it's "Watching" for them. If someone **drops** it, they stay in its history as Dropped and the rest carry on
  (picking it up again puts them back in).
- **Your usual groups:** the invite window shows the friends you watch with most (a trio, a pair…): one tap invites them.
- **Lists:** "Watching with" (pick friends, see only what you watch with all of them) and a **Strictly solo** switch at
  the top (hides everything you watch with friends). Invites waiting for you show at the top of Lists, and in the bell
  with Join / No.
- Your old squads moved over by themselves (the SQL): every squad title is now a shared title with the same people, and
  it's on each person's list (games and songs too, without pictures). Nothing was deleted.
- For anime, manga & manhwa and movies & TV (not games or songs).

**Also new**
- **Type filter** in Lists: TV, Movie, Special, OVA, ONA… (anime), TV show / Movie, Manga / Manhwa / Manhua / Light novel.
- **Shared playlists:** open one of your playlists → **Add people**. They can add, remove and reorder songs; only you
  change who's in it or delete it. A friend's shared playlist shows in yours with their picture (you can leave it).
- **Group chat pictures:** tap the group's picture at the top of the chat to change it (anyone in the group can).
- **Chats:** every friend is listed ("Friends · start a chat"), and typing part of a name finds friends and other people.
- **Rewatch movies & TV** like anime: each rewatch has its own counter.
- **Steam achievements** on a game's page are folded: tap the header to see the list.
- **The song circle** (the round button when the player is hidden): throw it and it bounces around the screen.
- **Tour:** the first page says in red that it's important to go through it once.

**Fixed**
- **"Unknown user"** in friends lists (profile and the friends icon), chats and squads: v1.5 asked the database for a
  profile field your database doesn't have, so the whole list of names failed. (It also falls back safely now.)
- **The tour flickering / lagging** between sections: while a step opened another page, the spotlight lost its target
  for a moment and the card jumped to the middle and back. It now waits in place. The dark cover is also much lighter
  for the graphics card (it was a shadow several screens big, redrawn on every frame, which flickered on some computers).

## v1.7 — seasons together, search in Compare, Compare remembers where you were

**No SQL, no Edge Function change.** Hard-refresh: the footer says **v1.7**.

- **Group seasons** (Lists, anime and movies & TV): a switch at the top. Every season, movie, OVA and special of the same
  show sits in one row, in release order, with how many are watching / completed. Titles with nothing else from their show
  are under **Single titles**. The filters still work inside it. The first time, anicoop asks AniList which titles belong
  together (a few seconds per 50 titles; a line shows how far it is), then it remembers. Movies are grouped by their film
  series on TMDB (like both Dune films).
- **Compare → Series:** each show with 2+ titles between you two, its seasons in order, your status and score next to
  theirs, and how many each of you finished. The + adds a season you don't have.
- **Search in Compare:** a box next to the groups finds titles in the group you're on (in Series: shows or any season).
- **Compare remembers:** open a title from Compare and go back, and you're on the same group, search and place (the
  profile isn't loaded again for 10 minutes).
- **Lists sidebar:** on big screens it was pinned and taller than the screen, so the bottom ("Watching with") couldn't be
  reached. It now scrolls on its own.

## v1.8 — the real latest chapter for manhwa

**Update:** redeploy the **igdb** Edge Function (Supabase → Edge Functions → igdb → paste the new
`supabase/functions/igdb/index.ts` → Deploy). No SQL, no new secret. Hard-refresh: the footer says **v1.8**.

- **Latest chapter fixed:** for a series that's still coming out, AniList has no chapter count, so anicoop took the
  latest chapter from MangaDex. MangaDex loses most chapters of a series once it's officially licensed (Webtoon, Tapas…),
  so many manhwa showed far too few (Return of the Blossoming Blade: 42 instead of 181). anicoop now also asks
  **MangaUpdates** (a site that tracks every chapter release) and shows whichever number is higher. Of the 25 most
  popular ongoing manhwa, 20 showed a lower number before.
- This also fixes **Completed** on those titles (it sets your chapters to the latest chapter out).
- Until the Edge Function is redeployed, you get the MangaDex number like before.

## v1.8.1 — Mihon server: say when the browser is blocking it

**No SQL, no Edge Function change.** Hard-refresh: the footer says **v1.8.1**.

- Chrome, Edge and Brave now ask before a website may reach programs on your computer ("local network access"). Once
  that is blocked, or its pop-up was closed, they stop asking and anicoop couldn't reach the Mihon server. The message now
  says so and where to allow it: the icon left of the address bar → Site settings → Local network access → Allow.

## v1.9 — Random keeps working

**No SQL, no Edge Function change.** Hard-refresh: the footer says **v1.9**.

- **Random stopped working after a while:** AniList now allows only 30 requests a minute, and Random (from all of
  AniList) asked once per title, so a few rolls of 4 used it all up. It now gets 25 random titles in one request and
  rolls from those: 12 rolls of 4 took 3 requests instead of about 48.
- **When AniList does need a break,** anicoop stops asking until AniList says the minute is over (asking again while
  blocked made it longer), waits by itself when it's only a few seconds, and otherwise says how many seconds to wait.
- **Stats showing 0 instead of a lock:** on someone's profile, the Movies & TV, Games and Songs boxes (and Hours played,
  Plays) are counted from their list. When you can't see that list (you're not friends, or they keep it private) they
  showed 0; now they show a lock. The stats with a privacy setting (anime, manga, episodes, days…) work like before:
  "Everyone" shows them to anyone. Tapping a lock says why ("Only X's friends can see this").
- **What's new:** when it pops up after an update, "Don't show again after updates" turns that off (saved with your
  settings, so on every device). Settings → Account has a switch for it, and "See what's new" there now also goes back
  through older updates.

**Moved from Netlify to GitHub Pages? Update these addresses** to `https://dripslayer1.github.io/anicoop/` (with the
`/` at the end), or linking accounts sends people to the old Netlify page:
- **AniList:** anilist.co/settings/developer → your anicoop client → **Redirect URL**.
- **MyAnimeList:** myanimelist.net/apiconfig → your app → **App Redirect URL**.
- **Supabase:** Authentication → URL Configuration → **Site URL**, and the same address under **Redirect URLs** (email
  links: confirming a new account or a changed email).

## v2.0 — AniList syncs both ways + security fixes

**Update (please do all three):**
1. Supabase → SQL Editor → New query → paste **`supabase/v2.0-security.sql`** → Run. (It's also inside
   `supabase_setup.sql` now, so running that whole file later keeps the fixes.)
2. Redeploy the **igdb** Edge Function (Supabase → Edge Functions → igdb → paste `supabase/functions/igdb/index.ts`
   → Deploy).
3. Hard-refresh: the footer says **v2.0**.

**Security fixes** (found by testing the database's rules one by one; all of these were tested before and after):
- **Someone could make themselves your friend without you accepting.** When you got a friend request, the database
  let the person asked rewrite who it was *from*. So with two accounts (one sends a request to the other), anyone could
  turn that request into "friends with <anyone>" and see that person's friends-only lists, stats and favorites, and
  message them. Now only the request's status (accepted) can change.
- **The same for watch buddies,** which was worse: a fake watch-buddy link copies the other person's Plan to watch
  (even a private one) and keeps both lists in sync, so titles could be added to or removed from their list.
- **Anyone, even without an account, could copy one person's Plan to watch into another person's list** by calling
  a database function directly with the site's public key. Signed-out visitors now can't call any database function
  (except "is this username taken?" for sign-up), and the internal ones can't be called from outside at all.
- **Every profile (username, bio, picture, last seen) could be read by anyone on the internet** without signing in
  (checked on the live site: 21 profiles). Now only signed-in people can see profiles.
- **The Edge Function answered anyone** who had the site's public key (it's in app.js, so: anyone). Its website fetcher
  could be used by strangers to fetch pages through your server. Now it only answers people signed in to anicoop,
  and the fetcher also refuses redirects or names that lead to private network addresses.
- **Descriptions** (titles, characters, people) are cleaned before they're shown: a friend could save a title with a
  "description" containing code that would run in your browser when you opened it from their list.
- **Uploads** are limited to pictures and videos (any file could be uploaded to the public storage before).

What wasn't changed (small, by design, or needs your dashboard):
- Signed-in people can still ask "are these two people friends?" for any two people through a database function (it
  doesn't show anyone's list). Tightening it would touch a lot of rules, so I left it.
- Supabase dashboard settings I can't see from here: in **Authentication → Providers → Email**, keep "Confirm email"
  on; in **Authentication → Attack Protection** turn on leaked-password protection; and open **Advisors → Security
  Advisor** once to see if it flags anything else on the live database.

**AniList**

- **What you change on AniList now comes to anicoop too** (for people who connected AniList in Settings → Import &
  sync). AniList can't tell other apps about a change, so anicoop asks: a few seconds after you open it, every 10 minutes
  while it's open, and when you come back to the tab. It asks only for what changed since last time (usually one
  request). "Check AniList now" in Settings asks right away.
- **Only changes:** removing a title on AniList doesn't remove it here.
- **If a title was changed in both places,** the newest change wins. What comes from AniList isn't sent back to AniList,
  but it does go on to MyAnimeList if that's connected, and to the friends you watch it with.
- **It starts from the moment it's first turned on:** older AniList changes can still be brought in with the AniList
  import in the same Settings page.
- **Your friends see one update** ("Updated 20 titles from AniList, including …") when several titles change at once.
  A single change shows as usual.
- **Auto-tracking:** with the **MAL-Sync** browser extension set to AniList, episodes you watch on streaming sites go
  to AniList and from there to anicoop. (It only works while anicoop is open somewhere, and within 10 minutes.)

## v2.1 — start over, message pop-ups, your own Continue order, reader fix

**No SQL, no Edge Function change.** Hard-refresh: the footer says **v2.1**.

- **Start over (rewatch something you never finished):** on a show you're Watching, Paused or Dropped part-way, the
  quick menu (and the status buttons on its page) now offer **Start over**. Your first watch keeps its count (say 7 of
  24) and the new watch counts from episode 1 on its own counter, like a rewatch. It isn't counted as Completed until
  the new watch reaches the last episode; then it's Completed (your first time finishing it, so it doesn't count as a
  rewatch). On AniList / MyAnimeList it shows as Watching at the new watch's episode. Before, picking Rewatch on an
  unfinished show set all episodes as watched.
- **Message pop-ups:** a new message (or a group message) shows as a card in the bottom-right corner with the person's
  picture and the message, plus a short chime. Click it to open the chat; a newer message in the same chat updates the
  card. The chime can be switched off in Settings → Notifications ("Sound for new messages", with a Test button).
  Browsers only play sound after you've clicked somewhere on the page once.
- **Drag to reorder Continue watching / reading:** drag a card sideways (on a phone: hold it for a moment, then drag).
  The order is saved with your settings, per section; titles you start later appear first. "Reset order" goes back to
  most-recently-updated first.
- **Reader fix:** in webtoon (scrolling) mode, after 4 chapters in a row the oldest one is let go to save memory. The
  scroll position was then corrected twice (Chrome / Firefox already do it themselves), which threw you back a chapter
  or more: the "teleport" when a chapter ended. Now the page you're looking at stays exactly where it was.
- **Bigger posters in the leaderboard** (Top 100): 64×96 (56×84 on phones), were 40×56.

## v2.2 — play together (games)

**No SQL, no Edge Function change.** Hard-refresh: the footer says **v2.2**.

- **Games work like anime for friends now:** "Play with friends…" in a game's quick menu, "Invite friends" on its page,
  and several games at once with Select → Invite. Friends' pictures show on the poster (faded while invited), the
  Games list has the same "Playing with" filter and "Strictly solo" switch, and invites show on the Lists page and in
  notifications ("wants to play … with you").
- **Hours played stay your own:** unlike episodes / chapters, nobody's hours move anyone else's. Joining a game adds
  it to your list as Plan to play (or keeps your status if it's already there). A finished game doesn't turn into a
  "rewatch" when you invite someone.

## v2.3 — watch buddies per section

**Update:** Supabase → SQL Editor → New query → paste **`supabase/v2.3-buddy-sections.sql`** → Run (it's also in
`supabase_setup.sql` now). No Edge Function change. Hard-refresh: the footer says **v2.3**.

- **A watch buddy is for one section now:** Anime, Manga, Movies & TV or Games. Only that section's Plan to watch (Plan
  to read / Plan to play) is copied when you accept and kept in sync after, and you can have a different buddy in each
  section (or the same friend in several).
- **On a friend's profile:** "Watch buddies" shows one chip per section: **+ Anime** asks, "Anime · sent" can be
  cancelled, "Games? Accept" when they asked you, and a filled chip with × when you're buddies (× stops syncing).
- **Buddies you had before** keep syncing every section: they show as **All sections**. To switch to specific
  sections, stop that one (×) and ask again for the sections you want.
- Requests and notifications say which section ("wants to be your Anime watch buddy").

## v2.4 — shared songs open, the right chat button, tap a status again for All

**No SQL, no Edge Function change.** Hard-refresh: the footer says **v2.4**.

- **"Couldn't find that song on Spotify" fixed:** a song has a short number id made from its Apple Music / Spotify id,
  and the way back from the number to the song was only kept in the browser that found the song. A friend opening it
  (from a chat, a post, their activity, a notification) had nothing to look it up with. Now anicoop finds it: the
  real id travels with new recommendations and posts; otherwise it's looked up on the friend's list; otherwise by the
  song's name, where only the exact track counts. Old recommendations in your chats work too.
- **The add button on a recommendation matches the section:** Plan to watch (anime, movies & TV), Plan to read
  (manga), Plan to play (games), and **Like** for a song (it's added with everything the player needs).
- **Lists → Status:** clicking the status you already picked again goes back to **All**.

## v2.5 — score it when you finish

**No SQL, no Edge Function change.** Hard-refresh: the footer says **v2.5**.

- When **+1** on the last episode (anime, movies & TV) or chapter (manga) puts a title on Completed by itself, a small
  window asks for your score (Save score / Skip). It also shows when "I watched N episodes" after your watch link
  reaches the last one, since that counts the same way as +1.
- It doesn't show when you set Completed yourself (menu, status buttons, editor), and not when a rewatch ends.

## v2.6 — shows you picked back up

**No SQL, no Edge Function change.** Hard-refresh: the footer says **v2.6**.

- **Went past where you'd stopped:** while you've started a show over, it keeps two counts (first watch, new watch).
  As soon as the new watch goes past the first one (watched 600, started over, now at 601), there's nothing left to
  keep apart: it goes back to **Watching** at that episode by itself, with a message. The episodes you saw twice (the
  first 600) still count in the profile's "Episodes watched — with rewatches".
- **Titles already past it get fixed when you open anicoop:** e.g. One Piece on Repeating with first watch 600 and the
  rewatch at 911 becomes Watching at 911.
- **Start over works without an episode count:** for airing shows like One Piece, anicoop now remembers that you
  started over, instead of working it out from the total (which it didn't have).
- **Posters on Repeating** show the rewatch's own count (911/?), not the first watch's.

## v2.7 — lower a Completed title

**No SQL, no Edge Function change.** Hard-refresh: the footer says **v2.7**.

- Setting a **Completed** title to fewer episodes (typing a number or the − button, on its page or in the editor) now
  moves it back to **Watching** at that episode (Plan to watch at 0). Before, saving put it straight back to every
  episode, so you couldn't lower it. Picking Completed for something you're watching still fills in every episode.

## v2.8 — rewatch fixes

**No SQL, no Edge Function change.** Hard-refresh: the footer says **v2.8**.

- **Titles showing your old count on Watching:** a show you'd started over and then moved off Repeating kept the new
  watch in its rewatch slots while the card showed the first watch (7/12 though you'd finished it). Once, the first
  time you open v2.8, those get the new watch back: if it reached the last episode the title becomes **Completed**,
  otherwise it goes to that episode. A message says how many were fixed.
- **Take out a rewatch:** every rewatch slot on a title's page (and in the editor) has an **×**. Taking out the one
  you're on ends the rewatch. Press Save afterwards.
- **No more empty rewatch:** switching a Repeating title to another status and back to Repeating carries on the same
  rewatch (v2.6 added a new one at 0 each time).
- **AniList can't move you backwards:** a change coming from AniList is ignored if it would put a finished title back
  on Watching or lower your episode count (an app writing old numbers to AniList could undo your progress).
- Going past where you stopped on the last episode now goes straight to Completed.

## v2.9 — TV seasons as their own titles

**No SQL, no Edge Function change.** Hard-refresh: the footer says **v2.9**.

- **Search shows the seasons:** searching Movies & TV for a show with 2+ seasons lists the show and then each season
  ("Breaking Bad: Season 1", "Season 2"…), like anime seasons.
- **Season pages:** the Seasons row on a show's page is clickable. Each season opens its own page with its own poster,
  description, year and episode count, and goes on your list as its own title (status, episodes, score, +1,
  watching together… all per season). On a season's page the row starts with **Whole show** to go back, the season
  you're on is marked, and seasons on your list show their status.
- **The whole show is still a title**, so everything already on your list stays as it is.
- Lists → Group seasons puts a show and its seasons in one row.

## v3.0 — adult streaming sites only with 18+ access

**No SQL, no Edge Function change.** Hard-refresh: the footer says **v3.0**.

- The official streaming sites listed on an anime's page (from AniList), and the site the **Watch** button picks by
  itself, no longer include sites for adult anime unless you have 18+ access: OceanVeil, FAKKU, Hanime, Nutaku, DLsite,
  Project-H, and any site with "hentai" in its name or address. People with 18+ access see them as before.

## v3.1 — like a song from the +

**No SQL, no Edge Function change.** Hard-refresh: the footer says **v3.1**.

- The **+** on a song (song lists, albums, charts) opens "Save to" with **Liked songs** at the top: tap it to like the
  song (it goes on your list as Liked), tap again to unlike it. With several songs selected it likes all of them.
  Your playlists are below it like before.

## v3.2 — invites get their own icon

**No SQL, no Edge Function change.** Hard-refresh: the footer says **v3.2**.

- A new **✉ Invites** button next to the bell, with its own (purple) count: friend requests, watch buddy requests and
  invites to watch / play something together. Accept, join or say no right in the panel; tap a name or a poster to
  open it. The button pulses for a moment when a new invite comes in.
- The bell no longer lists those invites (and doesn't count them), so they can't get buried under episode alerts and
  likes. If invites are waiting, the bell panel has a link to them. The Friends button no longer has the request count
  (it moved to ✉); the requests are still in the Friends panel too.

## v3.3 — search and filters on the anime countdown

**No SQL, no Edge Function change.** Hard-refresh: the footer says **v3.3**.

- **Search bar** on Anime countdown: any airing or upcoming anime by name (English, romaji or other names, it's an
  AniList search), with its countdown or start date. What's already on the page shows straight away.
- **Filters** under it: your list status (All anime, On my list, Watching, Plan to watch, On hold, Repeating,
  Completed, Dropped, Not on my list), genre and type (TV, movie, ONA…). They work on the columns and on search results.
  The old "Only my list" switch is now "On my list" in the status filter.

## v3.4 — movie numbers, full English names, MyAnimeList-only entries, In Love from the +

**No SQL. Redeploy the Edge Function** (`supabase/functions/igdb/index.ts`, same as before) for the MyAnimeList row;
it uses the MAL_CLIENT_ID secret you already added for the MyAnimeList link. Hard-refresh: the footer says **v3.4**.

- **Movie numbers**: AniList keeps "Detective Conan Movie 13" in a movie's other names, not its title. Movies with a
  number there show it on the poster ("MOVIE 13"), on the title page (Movie number) and on the Franchise row.
- **Full English names**: with English titles on, when AniList's English name is cut short and the full name is English
  words (in katakana in the Japanese title), the full name is used: "Yu-Gi-Oh!: Duel Monsters" instead of "Yu-Gi-Oh!".
  Japanese subtitles aren't added ("Suzume" stays "Suzume"). Checked on the 1,500 most popular anime: only Yu-Gi-Oh!
  and Hamatora change. Lists pick it up on the daily list check.
- **Only on MyAnimeList**: an anime's title page lists related entries (specials, OVAs, movies…) that MyAnimeList has
  and AniList doesn't, opening on MyAnimeList. They can't go on your list (anicoop's lists use AniList ids).
- **In Love from the +**: the song + has "In Love" (your favourites) under "Liked songs". Tap again to go back to Liked.

## v3.5 — Play next

**No SQL, no Edge Function change.** Hard-refresh: the footer says **v3.5**.

- **Play next** on any song: in the hover bar of a song card (next to ▶), in the phone menu of a song, and at the top
  of the song + menu (not for the song that's already playing): the song plays right after the one playing now. Pick more and they
  play in the order you picked them, before the rest of the queue (also on shuffle). With several songs selected, all
  of them go in. When nothing is playing it says **Play now**.
- The queue (the list button on the player) shows them under **Next up**: tap one to play it now, ✕ to take it out.
- It's only for now: nothing is saved, it's gone when you close the player or leave the page.

## v3.5.1 — movie numbers on titles already on your list

**No SQL, no Edge Function change.** Hard-refresh: the footer says **v3.5.1**.

- Titles saved on your list before v3.4 didn't have AniList's other names, so their movie number (and full English
  name) only came with the daily list check, the next day. Now that check runs once right away after the update
  (about 10 seconds after the page loads), then daily as before.

## v3.5.2 — movie numbers on a big list

**No SQL, no Edge Function change.** Hard-refresh: the footer says **v3.5.2**.

- v3.5.1 relied on the daily list check, which goes through your whole list in the background; on a big list it can
  take a long time or stop when AniList is busy, so the numbers didn't show. Now, 4 seconds after the page opens, only
  the movies without a number (and shows with a cut-short English name) are looked up, 50 per request, and saved.
  Titles that have no number (like the Conan vs. Kid compilations) are remembered and not asked again.

## v1.0.1 (after v3.5.2: numbering starts over) — Play next on song cards

**No SQL, no Edge Function change.** Hard-refresh: the footer says **v1.0.1**.

- The part of v3.5 that put **Play next** in the song card's hover bar (⏭ after ▶) and at the top of the phone menu
  didn't make it into the v3.5 merge; it's here now. The + menu opened on the song that's already playing no longer
  offers Play next.

## v1.0.2 — leave watching together any time

**No SQL, no Edge Function change.** Hard-refresh: the footer says **v1.0.2**.

- **Stop watching together** (games: playing) is in the **+** menu of the title's card when you're in a watch party on
  it, in the phone menu, and the title page's leave button now says **Leave**. The title stays on your list; the
  friends' pictures come off it. No more taking it off your list and adding it again.
- Leaving while your invite isn't answered yet (nobody else joined): the open invites are taken back too, so nobody can
  join a party that has no one in it.

## v1.1 — lyrics

**No SQL, no Edge Function change.** Hard-refresh: the footer says **v1.1**.

- A **microphone** button on the player opens the lyrics, from **LRCLIB** (lrclib.net, a free, open, community-made
  lyrics database; no key needed). While the full song plays, time-synced lyrics follow it like on Spotify: the line
  being sung lights up, the panel scrolls along (scroll yourself and it waits a few seconds), tap a line to jump there.
- 30-second previews start somewhere in the middle of the song, so they show the plain lyrics. Instrumentals say so;
  songs LRCLIB doesn't have say "No lyrics found".
- Lyrics are copyrighted by their writers/publishers; LRCLIB is community-sourced. Fine for a private friends' site,
  something to keep in mind if anicoop ever goes big or commercial.

## v1.1.1 — the right song plays

**No SQL, no Edge Function change.** Hard-refresh: the footer says **v1.1.1**.

- A song with a common name ("Bounce" by JabariOnTheBeat & Sewerperson) could play another artist's "Bounce": the
  full-song search scored the name and "official track" highly even when the artist didn't match. Now the YouTube
  upload must be by one of the song's artists (all of them count, not only the first) and an official track must be
  as long as the song (± 15 s; music videos ± 35 s). If nothing fits, the 30-second preview plays instead.
- The search also names all the artists, and the remembered picks from before are forgotten (they could be wrong ones).

## v1.2 — every song you play counts

**No SQL, no Edge Function change.** Hard-refresh: the footer says **v1.2**.

- Plays only counted for songs on your list; songs you just played (from search, charts…) kept their count in that
  browser, so profiles showed **0 songs / 0 plays**, for you and for friends. Now a song you listen to for 30 seconds
  goes on your list as **Played** with its plays (no status: it's not in In Love / Liked / Disliked and not on the
  activity feed). Your profile's Songs and Plays count them, and friends see them.
- Plays the browser kept from before are moved onto your list a few seconds after the page opens (on the browser you
  played them in; the song's details come from your History).
- **Lists → Songs → Played** shows them (not mixed into All). Liking a played song keeps its plays; un-liking a song
  you've played keeps it as Played instead of taking it off your list.

## v1.3 — Track 18+ manga (owner gives it)

**SQL: run `supabase/v1.3-track-18.sql` once** (one line, also in `supabase_setup.sql`). No Edge Function change.
Hard-refresh: the footer says **v1.3**. No What’s new pop-up for this one (on purpose).

- **Settings → Track 18+ manga** (only the owner sees it): pick people (or add by username). It's a small version of
  18+ access, for the Manga section only (manga, manhwa, manhua):
  - they can add 18+ titles to their lists, rate them, compare, see them on friends' lists and in the feed, share them…
  - but **not read** them: no Read button, no chapters / sources, the reader refuses ("Reading locked · track only");
  - **nothing 18+ in Browse**: Manga → **18+ only** says "Search for your manhwa"; once they search, it shows the title
    that matches the name exactly (any of its names), otherwise the 3 best matches.
- People with full 18+ access (and the owner) don't need it; anime 18+ stays off for track-only people.

## v1.3.1 — Track 18+ manga: one best match

**No SQL, no Edge Function change.** Hard-refresh: the footer says **v1.3.1**. No What's new pop-up (like v1.3).

- The search shows **one** title, the best match: every result is scored on all its names (AniList's English, romaji,
  native and other names, plus MangaDex's titles in every language). The same name wins, then a name that starts with
  what you typed, then the most words in common; MangaDex's relevance order breaks a tie.
- MangaDex is searched in both 18+ ratings ("erotica" too, not only "pornographic"): many 18+ manhwa are filed there.

## v1.4 — the 18+ list

**SQL: run `supabase/v1.4-adult-list.sql` once** (also in `supabase_setup.sql`). No Edge Function change.
Hard-refresh: the footer says **v1.4**. No What's new pop-up.

- 18+ manga, manhwa and manhua have **their own list, 18+**, instead of being mixed into Manga:
  - **Lists → Manga** has a **Manga | 18+** switch; on profiles the list has an **18+** button and Compare an **18+**
    tab; there's an **18+** stat tile and an **18+** ranking. All of it only for people with 18+ access or
    "Track 18+ manga", and only when there's something in it.
  - Manga numbers (count, chapters read, completed) no longer include 18+ titles.
- **The database hides them**: they're saved as type 'ADULT', and only their owner and friends with 18+ access /
  Track 18+ manga get those rows (list updates about them too). They follow the Manga list's privacy setting. Before,
  they were only hidden by the page. "Completed" and "Mean score" on a profile leave them out for everyone else.
- Watch buddies never copy 18+ titles into each other's Plan to read.
- What's already saved moves over: the SQL moves manga marked 18+, and the app finds older ones (asks AniList) and
  moves them a few seconds after the page opens, keeping their "last updated".

## v1.4.1 — 18+: anime too, small switches instead of a tile

**SQL: run `supabase/v1.4.1-adult-list.sql`** (safe if v1.4's already ran; also in `supabase_setup.sql`). No Edge
Function change. Hard-refresh: the footer says **v1.4.1**. No What's new pop-up.

- Clicking the 18+ tile on your profile showed everything (songs, games…): it's gone. Instead the **Anime** and **Manga**
  tiles have a small **🔥** in the corner (only with access, only when you have some): it flips that tile and the
  Episodes / Chapters tile under it to the 18+ numbers; clicking the tile then opens those 18+ titles. "Chapters read"
  is back where it was.
- **Lists → Anime** and **Lists → Manga** have a small **🔥 18+** switch that shows that section's 18+ titles.
- 18+ **anime** count too: saved as 'ADULT_ANIME', which only people with **full** 18+ access receive (Track 18+ manga
  stays manga only). They follow the Anime list's privacy.
- A friend's **18+** list (and Compare / ranking) holds 18+ anime + manga, with **All / Anime / Manga / Manhwa** filters.

## v1.4.2 — Track 18+ covers 18+ anime too

**SQL: run `supabase/v1.4.2-adult-list.sql`** (safe after v1.4 / v1.4.1; also in `supabase_setup.sql`). No Edge
Function change. Hard-refresh: the footer says **v1.4.2**. No What's new pop-up.

- "Track 18+ manga" is now **Track 18+**: the same people can add, rate, compare and see **18+ anime** too, but not
  watch them (no Watch button, watch link, episodes or streaming links on those titles; "Watching locked · track only").
- In Browse, **Anime → 18+ only** works like Manga: "Search for your anime", then the one best match.
- The database sends them 18+ anime rows ('ADULT_ANIME') too; profile Completed / Mean include them for them.

## v1.4.3 — friends' 18+ lists for Track 18+, an 18+ watch buddy

**SQL: run `supabase/v1.4.3-adult-buddy.sql`** (after v1.4.2; also in `supabase_setup.sql`). No Edge Function
change. Hard-refresh: the footer says **v1.4.3**. No What's new pop-up.

- **Fixes "Could not remove: column media_type does not exist"** (and the same error when adding to Plan to watch) on
  databases that never ran `supabase/v2.3-buddy-sections.sql`: the v1.4.3 file adds that part too.
- A friend's 18+ titles that the database keeps as 18+ now always show in their 18+ list (titles saved before v1.4
  were sometimes left in their normal Manga / Anime list, so the 18+ list looked empty or missing).
- A friend's profile opened before your Track 18+ access had loaded now shows their 18+ list once it loads.
- **18+ watch buddy:** on a friend's profile, next to Anime / Manga / Movies & TV / Games, an **🔥 18+** button when you
  both have 18+ access (full or Track 18+). It syncs only 18+ Plan to read / watch; other buddies still never get 18+.

## v1.5.0 — manga that aren't on AniList (MangaUpdates)

1. **SQL: run `supabase/v1.5-mangaupdates.sql`** (also in `supabase_setup.sql`).
2. **Edge Function: deploy the updated `igdb` function** (new `mu` endpoint; no new secrets, MangaUpdates' API is public).
3. Hard-refresh: the footer says **v1.5.0**.

- A manga / manhwa name search in Browse (page 1, no other filters) also asks MangaUpdates; close matches AniList didn't
  return come after AniList's results. They open on their own title page (info + a MangaUpdates link) and go on lists
  like any title. 18+ ones follow the usual 18+ rules (only in an 18+ search, only for people allowed).
- List id = 1100000000 + a number from the `mu_titles` table (same for everyone), so friends' lists and Compare match.
- AniList / MyAnimeList sync, the daily list check and episode alerts skip them (they aren't AniList titles).

## v1.6.0 — songs, games and Browse

No SQL and no Edge Function change. Hard-refresh: the footer says **v1.6.0**.

- **Songs:** In Love and Liked are one list, **Liked** (old In Love rows read as Liked; nothing to migrate). A heart in
  the player bar likes / unlikes the song that's playing; the + is only playlists (and Play next). A friend's Songs list
  has **Select songs** (Like / Add to playlist / Play). Random picks play right there. A **year** shows that year's most
  popular songs (Spotify `year:` search, sorted by popularity) instead of this week's chart filtered to that year.
- **Games:** **Popular** = several IGDB popularity lists merged (playing, visits, Steam 24 h peak, Twitch hours), also
  with filters on (it used to switch to "most rated ever" as soon as a filter was set). **Free to play** is a toggle
  like Co-op (not a tag). **Releasing soon** (the Countdown page, for games): coming out soonest, most anticipated, on
  my list. **Tell me when it's free** on a paid Steam game (an alert in `media_follows` with `data.free`, checked
  with the other alerts).
- **Browse side panel** (Quick stats, Top 5 trending, Top 5 among friends): its own column from the top, sticky. Each
  row has a + (songs: playlist; others: add / edit) and songs a Play on the cover (on hover).
- **Leaderboard:** a genre and a tag (anime, manga, games, movies & TV).
- **Friends list:** online first, then by last seen.

## v1.6.1 — Browse side panel level with the first row

No SQL / Edge Function. Continue watching is full width again; the side panel starts level with the first row under it
("This season" …). No What's new pop-up.

## v1.6.2 — side panel level with the posters

No SQL / Edge Function, no What's new. The Browse side panel starts level with the first row's posters (below its title).

## v1.6.3 — a slider under Browse rows

No SQL / Edge Function, no What's new. Browse rows (This season, …) show a thin slider on computers; the side panel sits 2px above the posters.

## v1.6.4 — free games, side panel drawer, friends list

No SQL and no Edge Function change. Hard-refresh: the footer says **v1.6.4**.

- **Games → Free now:** games free to keep right now (GamerPower's public API, read straight from the browser): store
  filter, worth, until when, "Get it". A new giveaway sends a notification (`media_changed` + GAME, text "Free on …";
  Settings → Notifications → `game_free`); the first check only remembers what's already free. The "Tell me when it's
  free" button on game pages is gone (alerts made with it still work).
- **Browse side panel:** closed by default; a tab on the right edge opens it as a drawer that stays in view (`PREFS.asideOpen`).
- **Friends panel:** no Online tab; friends are grouped Online now / Offline, most recently seen first.

## v1.6.5 — Games: a full "Best of all time" row

No SQL / Edge Function, no What's new. The row asked only for games with 1500+ ratings and 86+ (about 8 exist); now the best of 250+ ratings / 84+, ranked by score weighted by votes, 18 games.

## v1.6.6 — the side panel column comes back on a round button

No SQL / Edge Function, no What's new. The round button on the right edge of Browse shows / hides the side panel as it was (its own column, level with the posters, sticky); hidden by default.

## v1.6.7 — the side panel back where it started

No SQL / Edge Function, no What's new. No button on the right: Quick stats / Top 5s are back beside the big list under the rows (starting with Trending now), like before v1.6.0; they keep the + and Play buttons.

## v1.6.8 — delete all notifications

No SQL / Edge Function (the "own delete" policy already exists). The bell has **Delete all** (asks first); invites in ✉ (follow, buddy_request, party_invite) stay.

## v1.6.9 — the right song, and "Wrong song?"

**SQL:** run `supabase/v1.6.9-song-links.sql` once (also in `supabase_setup.sql`). No Edge Function change.

- **Matching:** "Paraboy (Extended Mix)" played another Leslie Parrish song: YouTube Music's Paraboy is the normal
  version (54 s shorter), so it was dropped for being the wrong length, and other songs by the artist at about the
  right length got in because a wrong title only cost points. Now the title has to match (in any script: 紅蓮華 and
  "Gurenge" both match 紅蓮華 - Gurenge), a YouTube Music track has to be credited to one of the song's artists, the
  artist's own upload of the title may be another length (another version of the song, a lower score), and karaoke /
  covers / instrumentals / nightcore… are left out unless the song is one. YouTube's videos are searched too unless
  YouTube Music had two at the right length. The remembered picks start over (`anicoop_yt_songs_v3`).
- **Wrong song?** (the link icon in the player, and the song's page; owner and roles with **Manage songs**): paste a
  YouTube / YouTube Music link; it goes in `song_links` (keyed like the remembered picks: title + first artist) and
  every player tries it first. **Back to automatic** removes it.

## v1.6.10 — every song an artist has, and the friends list

No SQL / Edge Function change.

- **Artist pages:** Apple Music doesn't have everything (Pan Piano: 15 songs on Apple, 17 releases on Spotify / Deezer).
  After Apple's list, the artist's Deezer releases that Apple doesn't have are added (only ones with a song Apple
  doesn't have), with their songs. A Deezer song is `dz:<id>`: its page, preview (asked fresh, the links expire)
  and full song (YouTube) work like the others. Apple's release list is read up to 200 (was 100).
- **Song keys** (`songKey`, used for remembered YouTube picks and "Wrong song?" links) keep every script: Japanese /
  Korean titles lost every letter, so all of an artist's songs in Japanese shared one key. Latin titles keep their key.
- **Friends list:** each heading (Online now / Offline) listed every friend, so everyone showed up twice.

## v1.6.11 — lists keep playing

No SQL / Edge Function change. A song started from a card on your list (Liked…, also "Group seasons" rows), a friend's
list or a Browse row gets that list as its queue (`playTrailer(anime, list)`), so the next song plays when it ends.
Before, only the Browse grid did; anywhere else the queue was just that one song.

## v1.6.12 — feedback comments, a +N badge and notifications

**SQL:** run `supabase/v1.6.12-feedback-comments.sql` once (also in `supabase_setup.sql`). No Edge Function change.

- **Comments** on every feedback post (`feedback_comments`: everyone reads, you post as you, delete your own; "Manage
  feedback" deletes any). Beside each commenter's name: whether they upvoted / downvoted the post.
- **+N badge** on the 💡 Feedback buttons: posts + comments by others since you last opened Feedback (`PREFS.fbSeen`,
  synced; never opened = the last 14 days). New posts / comments are marked "New"; opening Feedback clears it.
- **Notifications** (database triggers, so they always go out): new feedback → everyone; a comment → the post's author
  and everyone who commented on or voted on it. Pref `feedback` (Settings → Notifications). `notifications.feedback_id`.

## v1.6.13 — movies and TV shows, two lists

No SQL / Edge Function change. Movies & TV → Lists has a **Movies | TV shows** switch at the top (with counts); the
list, its status groups and counts show only that kind. Remembered in your settings (`PREFS.tvListKind`). The old
"type" dropdown is hidden there (the switch does it).

## v1.6.14 — the Movies | TV shows switch fits its buttons

No SQL / Edge Function, no What's new. The switch stretched to the width of the title above it (an empty gap on its right); it's as wide as its two buttons now (`w-fit`).

## v1.6.15 — movies show their year

No SQL / Edge Function change. Movie cards (Browse, Lists, rows, a friend's list) show the year under the name, and
the side panel's Top 5 rows after it (`movieYear`: a movie's `seasonYear`, already saved on list entries).

## v1.7.0 — the Gym

**SQL:** run `supabase/v1.7.0-gym.sql` once (also in `supabase_setup.sql`). No Edge Function change. New file
`gym.js` (loaded before `app.js`, cached by the service worker); its template is `#gym-template` at the end of
`index.html`.

A Gym page (Home tile, the section menu; the header switch says Gym), not a media section: `activeTab = 'gym'`.
Tabs: **Today** (today's routine, food and weight at a glance), **Workout** (log sets with last time's numbers and the
next step, rest timer, records when you finish, history), **Plan** (routines, the week, 5 ready plans), **Progress**
(estimated 1RM chart and records per exercise, volume per week, sets per muscle this week, 16-week calendar, streak),
**Food** (meals, search: built-in basics + Open Food Facts through our server, barcodes typed or scanned where the
browser can, quick add, recent, copy the day before, targets + a calculator, water), **Body** (weight with a 7-day
average, change over 4 weeks, goal) and **Tools** (1RM table, plates, warm-up sets). kg or lb (stored in kg).

- Tables (all private: `auth.uid() = user_id`): `gym_settings` (units, rest timer, week, targets, custom exercises),
  `gym_routines`, `gym_workouts` (exercises jsonb with their sets), `gym_foods`, `gym_days` (weight / body fat /
  water per day).
- Progressive overload ("double progression"): every set at the top of the rep range (8-12 → 12) → more weight
  (+2.5 kg; +5 kg for legs; +2 kg dumbbells; lb: +5 / +10), else the same weight and one more rep. No range: 12 reps.
- The workout you're doing is kept in this browser (`anicoop_gym_active:<you>`) until you finish or discard it.

## v1.7.1 — back to your chapter, the song menu on phones, full songs on phones

No SQL / Edge Function change.

- **Back to your chapter:** closing the reader in the middle of a chapter keeps your place (`rdResume`: the chapter,
  the page, the manga's chapter list); a round cover button (bottom-left, draggable, × to forget) reopens it at that page.
  The reader keeps its own chapter list (`rdList`), so next / previous follow the manga you read even after browsing others.
- **Song menu on phones:** the + sheet for a song is the song's own: Play now / Pause, Like, Add to playlist, Play next,
  Song page, Remove (it had the watching statuses: +1 Play, Saved, Liked twice, On Hold…).
- **Full songs on phones:** phones (iPhones above all) only start YouTube with sound from a tap on YouTube's own player.
  When it won't start by itself, the small video shows up and asks for one tap (`askVideoTap`); before, it asked for
  the app's play button (which phones don't count) and then played the 30-second preview.

## v1.7.2 — 18+ titles get their own Continue row

No SQL / Edge Function, no What's new (18+). Browse → Continue watching / reading only has your normal titles, whatever
the 18+ switch (Lists) says; while the 18+ switch is on, your 18+ titles in progress are in a second row ("18+") with
its own drag order (`contOrder['<section>:18']`). Before, the row followed the switch, so after turning it on in Lists
the normal Browse page showed 18+ titles.

## v1.7.3 — 18+ manga browse works again (MangaDex's bot check)

**Edge Function:** deploy the updated `igdb` function (Supabase → Edge Functions → igdb → paste
`supabase/functions/igdb/index.ts` → Deploy). No SQL, no What's new (18+).

MangaDex now sends requests that call themselves a browser to a bot challenge page ("if this isn't a browser, don't send
a browser UA"). 18+ manga browse / search gets its list from MangaDex through the server's `fetch`, which sent a browser
User-Agent, so the app got that HTML page: "Unexpected token '<', "<!doctype "… is not valid JSON". The server now asks
`*.mangadex.org` / `*.mangadex.network` as `anicoop/1.0` (like its own MangaDex endpoint already did), and the app
(`mdList`) says to update the function instead of showing a JSON error.

## v1.8.0 — everything in common

No SQL / Edge Function change. On someone's profile, **In common** (with the count) opens every title on both your
lists, all kinds at once (anime, manga, games, movies & TV, songs; 18+ only with 18+ access): "You both loved" (8+
from both) first, then filters by kind and by Everything / Both loved / Both finished / Both planning / In progress,
a search, both statuses + scores on every row; a row opens the title. Their side is only what they let you see.
Also: the section switcher in the header keeps your tab (Lists / Leaderboard / Feed / Profile → the same tab of the
new section; `openSection(id, { keepTab: true })`); Home tiles still open Browse.

## v1.8.2 — "In common" is now "Together"

No SQL / Edge Function change. The profile button shows what you watch / read / play **with** that person (your
watch-together parties where you're both in, or one of you is invited), not titles that are just on both lists: every
kind, the shared progress, both of your states (watching / reading / playing, invited, dropped), who else is in it,
filters Now / Invites / Finished / Dropped and by kind, search. (From `parties`, the same data as the together tags.)

## v1.8.3 — fewer "Could not reach AniList"

No SQL / Edge Function, no What's new (a fix). AniList allows **30 requests a minute** right now, and its "429 Too
Many Requests" answer has no `Access-Control-Allow-Origin` header, so in a browser it looks like a failed request:
the app said "Could not reach AniList", never paused, and kept asking (keeping the block going). Now `anilistRaw`
paces itself (`aniBudget`: at most 28 a minute from a tab, the rest wait), follows `X-RateLimit-Remaining` /
`X-RateLimit-Reset`, and a failed request while online counts as the block (`aniBlocked` 60 s): what you're looking
at waits it out and tries again (one "AniList is busy…" note), background jobs give up quietly.

## v1.8.4 — no trailer button on posters on phones

No SQL / Edge Function, no What's new. On touch screens the play-trailer button sat over every poster (Feedback: "I just wanna see the poster clearly"). It's hidden there now (`.trailer-btn:not(.is-song)`); the trailer is on the title's page, and song cards keep their play button. Computers: unchanged (it shows on hover).

## v1.8.5 — a check of the whole app: faster start, chats, catching up

No SQL. **Edge Function `igdb`: redeploy when it suits you** (adds a 25 s limit per request and refuses two more kinds
of private address; everything works without it).

**The files moved.** What you edit is in `src/` now: `src/app.js`, `src/gym.js`, `src/index.html`, `src/input.css`.
`index.html`, `app.js` and `app.css` next to this file are **built** from them, don't edit those:

    cd tools
    npm ci            (once)
    npm run check     (lint + every name the page uses exists)
    npm run build     (writes index.html, app.js, app.css, and the version in sw.js, from APP_VERSION)
    npm run dev       (test server: /dev.html = src/ as it is, / = the built site)

- **Start-up**: the page's template (760 KB) was sent as is and compiled by Vue on every phone at every start, with a
  blank screen meanwhile. The build does that once: the browser gets ready-made code, Vue without its compiler, and a
  splash that shows at once. The service worker keeps covers, fonts and Vue between releases.
- **Chats** loaded the oldest 300 messages, so a longer chat never showed its new ones. Newest 100 first now, older ones
  when you scroll up. Opening a chat from another page lands at the bottom, pictures and new messages don't move you while
  you read older ones, and a half-typed message stays with its own chat.
- **Catching up** (`catchUp`): live updates missed while the phone slept or was offline are fetched on return (list
  changes compared by `updated_at`, so only what differs is downloaded).
- **Settings** (`saveSettings`): only what you changed is written, on top of what's saved. A failed load used to let old
  settings from this browser overwrite yours, and so did a tab left open.
- **Friends' lists** load without the titles' details (most of the download when the app opens).
- **Alerts**: two open devices don't both report the same new episode. A failed refresh keeps what's on screen.
- **Gym**: a double tap on Finish saved the workout twice; switching kg / lb converts the workout you're doing.
- **Sign-in page**: ~25 requests that could only fail are gone (they run after signing in).

## v1.9.0 — a Home about you, a calmer phone header, Lists that start with your list

No SQL, no Edge Function change.

- **Home** (`homeBusy`): once you're watching, reading or playing something, the big logo makes room for *Continue* (every
  section in one row, new episodes first, +1 on the card), the sections, *New episodes* (the next 7 days of what you're
  watching, and what came out in the last day) and *Friends* (their latest list updates, at most 2 each; "hide my activity"
  counts). 18+ titles and songs never show there. With nothing on your lists it's the welcome page, as before.
- **Phones and small tablets**: friends, invites, feedback, music and settings are under a "More" button (`.hdr-more`,
  `moreOpen`); search, alerts and chat stay and are bigger. Home's icons no longer run off the screen on tablets.
- **Lists on phones**: sort, type, genre, friends and the switches are behind *Filters* (its number = how many are on).
- **Fixed**: +1 and "how many episodes did you watch" use the words of the title's own kind (they used the open section's).

## v1.9.1 — Your year

No SQL, no Edge Function change.

- **Your year** (`openRecap`, `buildRecap`): a story you tap through: what you got through, your genre, highest scores,
  biggest month, who you did it with, songs, gym, and a picture (1080 × 1920) to save or share. On Home in December and
  January (January shows last year), always on your own profile.
- Counted from what was logged on anicoop that year (`activities`, `user_activity`, `gym_workouts`). Imported lists and 18+
  titles never count. A show marked Completed in one go counts as finished but adds no episodes. With "log my activity"
  turned off in Settings there's nothing to count.
- The picture is drawn in the browser and isn't uploaded anywhere.

## v1.10.0 — Notifications when anicoop is closed

One-time setup:

1. Supabase → **SQL Editor** → paste `supabase/v1.10.0-push.sql` → **Run**.
2. Supabase → **Edge Functions** → **Deploy a new function** → **Via Editor**. Name it exactly `push`, paste
   `supabase/functions/push/index.ts` and deploy. Then turn **Verify JWT** *off* for this one function (the database calls it).
   No secrets: it makes its own keys the first time and keeps them in `push_state`, which nobody can read through the site.

- **Settings → Notifications → On this device** turns it on for one phone or browser, with "Send a test". On an iPhone or
  iPad it only works when anicoop was added to the Home Screen (Apple's rule).
- **Which ones** is a switch per kind (`PUSH_KINDS`). Only messages and friend requests / invites start on; the defaults are in
  `push_wanted()` too. The pop-ups while anicoop is open in the background follow the same switches now.
- **New episodes**: the database looks every 15 minutes (`pg_cron`) for followed anime whose next episode is due, only for people
  who switched that on, and moves the saved spot in `media_follows` along so the app doesn't tell you twice.
- Every notification is sent once, only while it's new and unread. Names of 18+ titles are left out.
- Signing out stops them on that device.

## v1.10.1 — Home opens right away

No SQL, no Edge Function change.

- **Home → Continue** waited for your whole list. Now it shows what this device had last time right away (`homeFirst`), then a
  small request brings only what you're in the middle of, and the whole list takes over when it's there. +1 and Continue wait
  for that list, so an older saved count is never written back.
- Lists over 1000 titles download in parallel blocks (`selectAll`).

## v1.10.2 — Home uses its width

No SQL, no Edge Function change.

- **Home → New episodes and Friends** are cards with the title's cover, in a row over the whole width (a list on phones), where
  they were a wide, mostly empty box. When only a few friends did something, up to 4 updates each are shown.

## v1.10.3 — Drag the rows

No SQL, no Edge Function change.

- With a mouse, hold any sideways row (Home, Continue, covers, chips) and drag it; let go while moving and it glides on. Touch
  screens already scrolled like that. The click after a drag doesn't open the card.
- **Continue watching / reading / playing**: a quick drag scrolls now. To reorder, hold a card for a moment and then drag it, the
  same as on a phone.

## v1.10.4 — One row under Home

No SQL, no Edge Function change.

- **Home**: New episodes and Friends share one row (`homeRow`), so a new episode no longer adds a mostly empty row and pushes the
  rest of the page up. On wide monitors the left side is wider.

## v1.10.5 — Home lines up

No SQL, no Edge Function change.

- **Home on a computer**: the cards under New episodes and Friends all have the same height (a tall cover used to stretch its card)
  and are a bit smaller, the sections are bigger, and the posters on the right start level with the Continue cards.

## v1.10.6 — Home on one grid, drag up and down

No SQL, no Edge Function change.

- **Home on a computer** is one grid: two equal halves, the Continue cards exactly above the cards of the bottom row, the same
  gaps everywhere. On wide screens the four posters are bigger, stand next to each other and fill the right half, from the top
  of the Continue cards to the bottom of the sections.
- **The New episodes / Friends row is there right away**: it starts with what this device showed last time (like Continue) and
  doesn't wait for the opening animation. The Continue row stops on whole cards; on smaller screens its end fades out.
- **Hold and drag works up and down too** (mouse): the leaderboard and every other page, lists that scroll by themselves and
  windows. Let go while moving and it glides on. Text can still be selected, and holding a Continue card still reorders it.

## v1.10.7 — Friends and New episodes scroll like Continue

No SQL, no Edge Function change.

- **Friends** and **New episodes** on Home are the same kind of row as Continue: same cards, same width, they scroll sideways
  (up to 12 updates from friends). On phones too.
- In all three rows a piece of the next card stays in sight and fades out, so you can see there's more. At the end nothing fades.
- The posters on the right are the zigzag from before v1.10.6 again, as tall as the left half, with the old opening animation.

## v1.10.8 — Arrows instead of scroll bars

No SQL, no Edge Function change.

- Home's rows have two small arrows next to their title instead of the grey scroll bar (with a mouse, and only when there's
  more than fits). Holding and dragging still works.
- The "LINKED • PLAYERS" box under the posters is gone.
