# anicoop: handover

For the next agent/session taking over. Last updated at v1.6 (2026-09-26): squads replaced by "watch together" friend
tags (see §3, v1.6). v1.5 was the "full deep check" release.

> **v9.9 session (new account, working on the owner's own Windows PC):** the repo lives at
> `C:\Users\drips\Downloads\anicoop\anicoop`. Node.js LTS and GitHub CLI were installed there this session; `gh` is logged
> in as dripslayer1. New PowerShell windows may not see them on PATH yet: use `& "C:\Program Files\GitHub CLI\gh.exe"`
> and `C:\Program Files\nodejs\node.exe`, or reload PATH from the registry first. There is **no Python** on this PC.
> What v9.9, v10.0 and v10.1 changed is in §2; how testing works on this PC is in §5.

---

## 1. Project goal and current status

**anicoop** is a social tracker for a group of friends. It covers **anime, manga/manhwa, movies & TV, games and songs**. It has one list per person with friends tagged on shared titles (v1.6 "watch together"; squads before that), a feed, chat, profiles, rankings, tier lists, and an in-app manga reader and video player that use extensions/sources the user installs.

- **Repo:** `dripslayer1/anicoop`. Working branch: `claude/intelligent-johnson-gofau9`. The default branch is `main`.
- **Hosting:** now **GitHub Pages**, served from this public repo (the owner used Netlify Drop before). There is no build step. The repo must stay public for free GitHub Pages, so every file in it is publicly downloadable.
- **Backend:** **Supabase** (auth, Postgres with RLS, realtime, storage), plus one Edge Function, `supabase/functions/igdb/index.ts`, which the owner deploys by hand.
- **Owner workflow after each merged PR:**
  1. Merge the PR.
  2. GitHub Pages redeploys by itself after the merge.
  3. Deploy the Edge Function if it changed.
  4. Run any new SQL in Supabase → SQL Editor.
  5. Hard-refresh (Ctrl+Shift+R).
  6. Check that the footer shows the new version.

**Status**
- PRs #3–#16 (v8.8 → v10.0 + handovers) are **merged into `main`**. v10.0 needed SQL 8f (`account_links.refresh_token`),
  the Edge Function redeploy (GIF paging, `mal` endpoint) and the `MAL_CLIENT_ID` / `MAL_CLIENT_SECRET` secrets; the
  owner registered the MAL API client ("anicoop", published) — whether they finished the rest is unconfirmed.
- v10.1 (#17) and v10.3 (#18: v10.2 genre filter under Sort by + v10.3 "my watch link") and v10.4 (#19) are merged. **v10.5 is PR #20
  from `claude/v10-5-continue-link`** (Continue watching cards open your link + v10.6 auto links, {ep}, smarter question, Send). **No SQL, no Edge
  Function change.** Check whether it was merged before starting the next change.

**Versioning:** each release bumps three places:
- `sw.js`: `const REL = '1.10.8'` (since v1.5 VERSION is built from it and the service worker precaches `app.css?v=REL` /
  `app.js?v=REL` and serves them cache-first, so **REL must equal the `?v=` in index.html**; always use a tag never used
  before)
- `index.html`: both `?v=` cache-busters (app.css, app.js)
- `app.js`: `const APP_VERSION = '1.10.8'` (the footer shows it: `v{{ APP_VERSION }}`) and a `WHATS_NEW['<version>']` list of
  what changed (icon, title, one plain sentence each) — the "What's new" window shows it once per version per device
- `README.md`: a new `## v9.x — …` section at the bottom, written in plain language for the owner, with an **Update:** line saying whether SQL or an Edge Function redeploy is needed.

---

## 2. What was accomplished in this session (v8.8 → v9.8)

These are cumulative; the README has one section per version.

- **v8.8:**
  - Themed home nav, and the section switcher placed between the logo and Browse.
  - Removed duplicate Top 100 titles.
  - In-site video sources.
  - Full songs through the **YouTube IFrame API**, audio only.
  - A new player bar: shuffle, previous, play, next, repeat, and a queue. It sits above every popup and doesn't block buttons.
- **v8.9:**
  - Fixed small-card menu clipping.
  - The player's X now hides it, and a bottom-left "peek" button brings it back.
  - Songs no longer load forever: timeouts, plus a fallback to Apple's 30-second preview.
  - Steam prices by region.
  - Removed the header divider lines.
- **v9.0–9.1:**
  - Switched to YouTube Music search (the `ytm` endpoint).
  - Add to playlist from anywhere (a global `plPicker`).
  - Removed "+1 Play" for songs.
  - Fixed song genres in random pick.
- **v9.2:**
  - Continuous webtoon reading across chapters, with auto mark-read.
  - Random pick across the whole catalogue with status filters.
  - A music panel reachable from anywhere.
  - Emoji (emoji-api.com) and GIF (GIPHY or Tenor) APIs through the Edge Function.
  - "Completed" counts every chapter/episode.
  - Better artist search (the RILEY case).
- **v9.3:** **Mihon server (Suwayomi) integration** for AllManga, Bato, Webtoons.com and Tappytoon, over its GraphQL API.
- **v9.4:**
  - A banner when a new chapter starts.
  - A vertical divider between the feedback and music icons.
  - "Play" on discography releases.
  - Availability chips showing which installed sources have a title.
- **v9.5:**
  - The old Solo-list hover menu is back for non-songs (with a Play row).
  - A one-line song row menu.
  - Add to playlist for several selected songs.
  - Availability badges on the Read-window source tabs.
- **v9.6:**
  - Mihon-server sources ignore the 18+ switch.
  - **Automatic play counting:** a play counts after 30 s, or 15 s for previews.
- **v9.7 (needs SQL; the owner was told):**
  - **Songs hidden behind a permission**, like 18+. Stored in `app_config` key `songs`, managed in Settings → Admin → Songs, with a new role power `manage_songs`.
  - Song stats say In Love / Liked / Disliked with play counts.
  - "On repeat" cards have a play button.
  - Play buttons on the song page and under "More from this album".
  - Dragging the volume to 0 mutes.
  - Newest/oldest chapter sort.
  - Home hero posters no longer blur on hover.
- **v9.8 (PR #12, merged):**
  - Phone layout fixes.
  - Stickers removed; **saved GIFs** (`PREFS.savedGifs`, synced).
  - Faster first song play.
  - Background-play resume.
  - Artist names on song covers.
  - Song search ranking (`songRelevance`).
  - Search on artist pages.
  - "N/?" removed everywhere for songs.
  - The Songs ranking includes In Love songs.
  - Friends' Songs lists.
  - Chapter search box.
  - Pending friend requests are clickable.
  - Continue cards open the Read/Watch window.
  - Compare is section-aware.
  - The feed's tier list maker and pickers are section-aware.
  - **Squads moved inside the Solo tab** as a Solo/Squads switch.
- **v9.9 (needs SQL 8e):**
  - **OAuth sign-in** (`OAUTH_PROVIDERS`, `signInWith`: Google, Discord, Facebook, Twitch). `handle_new_user()` now
    makes a clean, unique username from the provider's name; `fetchProfile` does the same if the trigger didn't.
  - Tabs renamed: Solo → **Lists**, Top 100 → **Leaderboard** (ids are still `solo` / `top`).
  - **One feed for every section:** `fetchFeed` filters by `feedFilter.type` (`FEED_TYPES`). Manhwa posts are
    `media_type = 'MANGA'` with `extra.country = 'KR'`. The composer has `composer.type` ("About:"), and `composerType`
    drives the picker and wording. `actSection(a)` is the chip on each post.
  - **Game characters:** `gameApi.searchCharacters`. `wikiCharPics(chars, game, hints)` fills missing pictures from the
    game's **Fandom wiki** (the host is guessed from the game/franchise names by `fandomFor` and cached in
    `anicoop_fandom_v1`), then Wikipedia. Results are cached in `anicoop_charpics_v2`. `picOf(url, name, id)` gives the
    fallback (initials SVG) everywhere. `charPicFix` holds pictures found for already-saved favourites (they aren't
    written back: `favorite_characters` has no update policy). The tier maker for GAME has `tierChars`, a
    "Characters from a game" source, and characters in "Pick one by one". `openCharacter` ignores ids ≥ `GAME_BASE`.
  - **Resume reading:** `readPos` (localStorage `anicoop_readpos_v1`: manga id → chapter, source, page) is saved by a
    watcher on the reader. `continueItem` → `resumeReading(a)` waits (`until`) for the chapter list, then opens that
    chapter and page (`scrollStripTo` in webtoon mode; `rd.resume` makes the pages above load eagerly).
  - **Memory:** the webtoon strip keeps `STRIP_MAX = 3` chapters (`pruneStrip`, which corrects the scroll). Page keys are
    `rdPageKey(n)` (chapter id + page). `pageCache` is capped at 6. Leaderboard rows are `markRaw`. `.rank-row` and
    `.activity-card` use `content-visibility: auto`.
  - **Phones:** the Dropdowns search box isn't auto-focused on touch (`touchUI()`), and a resize that only changes the
    height (the keyboard) no longer closes the menu. Every `.seg` scrolls sideways under 768px. The header shows
    settings and feedback under 768px; under 640px it hides `.hdr-back` and `.hdr-logo`, and `SECTIONS[x].tiny` is the
    short section name. The home header hides the wordmark under 440px.
  - "Hide genres": `.hg-toggle` / `.hg-genre` styles, "Genres hidden" label. Batch bar: three rows on phones
    (`.batch-count`, `.batch-statuses`, `.batch-more`).
  - `v-drag-fab:music` on `.pbar-peek` (the `DragFab` directive; position in `anicoop_fab_music`).
  - **Search popularity:** AniList uses `[POPULARITY_DESC, SEARCH_MATCH]` (characters use `FAVOURITES_DESC`). Games use
    `gameApi.searchPopular` (`name ~ *"q"*` sorted by `total_rating_count`, then IGDB `search` fuzzy matches). TMDB
    uses `tmdbPopular` (by `vote_count`).
  - Leaderboard **Select** (`visibleAnime` covers `top`; rows toggle while `selectMode`).
  - **Movie franchise:** reuses `gameExtra` / `loadSeries` with `seriesOpts[0].movie = true` and key
    `tmdbc:<collectionId>` in `story_orders`. `movieSeries` fetches runtimes. `movieTotals`, `fmtMins`.
  - **Keys:** `skipSong`, Shift+N/P, Ctrl+←/→, `MediaTrackNext/Previous`. On desktop only, a looping silent WAV
    (`keysAnchor`) restarts after YouTube starts, so the OS media keys reach our `mediaSession` handlers instead of
    YouTube's iframe. This is **not verified with real hardware keys** — ask the owner.
- **v10.0** (17 items):
  - **Removed** the v9.9 OAuth buttons (`OAUTH_PROVIDERS` / `signInWith` are gone; SQL 8e `handle_new_user()` stays, it's
    harmless and still names accounts made with them).
  - **GIFs:** `gifMore` on the grid's scroll asks the Edge Function for `{ endpoint: 'gif', q, next }`; the function
    returns `next` (GIPHY offset / Tenor `pos`). An old function returns no `next` → no paging.
  - **Tier maker:** `tier.what` (CHARACTER / MEDIA) is a switch at the top for every section; `TIER_SOURCES` depends on
    it. TV characters = `tvApi.details(id).cast` (actor photo, `sub` = actor). Songs rank **artists** (`kind: 'ARTIST'`,
    `deezerArtists` via `siteFetch`; feed click → `openArtistByName`). `loadTierMine` with CHARACTER = main characters of
    your best-rated titles (AniList `id_in`, `gameApi.characters`, TMDB casts, or your most-played artists). Posted items
    keep `gameId`.
  - **Background music:** `bgPaused` (YouTube paused by the phone while hidden) → `resumeAfterPhone` on
    `visibilitychange`/`pageshow`; lock-screen `play`/`pause` are `playOnly`/`pauseOnly` (not a toggle); `seekto` +
    `setPositionState`. A one-time tip (`PREFS.bgTipSeen`). True background play of YouTube's iframe is impossible on
    phone browsers (see Dead ends).
  - **Header search:** `openSearch()` → Browse of the current section, focuses `#browse-search`. `.hdr-search` button
    in both headers; header icons shrink under 400px.
  - **Selection bar:** `batchShown` (only on browse / solo / coop / top, never over a title page, entity, profile or
    Settings), `batchMin` (the "N selected" pill, `.batch-pill`), and the selection is cleared after a batch status /
    squad add.
  - **Add buttons:** `quickAdd(m, st)`, `addStatuses(m)`, `addOn(m, st)`, `ADD_ICONS` (`.qadd` / `.qadd-btn`) on the random
    pick(s), "If you like this"/"Recommended", related titles (now a `div role=button`) and franchise rows.
  - **Random pick:** `randomCount` (1–4, in `PREFS.randomCount`), `randomMore`, `randomPicks`; `.rand-grid` cards.
  - **Wanna Rewatch** (ANIME, TV): not a status but a flag `rewish` on the solo entry, saved as `media_data.rw`
    (`entryData` / `listRow` / `withRepeats` keep it). `toggleRewish`, `isRewish`, `REWISH_TYPES`; pseudo-status
    `REWISH` in `STATUS_LABELS`/`STATUS_COLORS`, `listStatusOpts`, `filteredGroupedList` (its own group), starting a
    rewatch clears it.
  - **Series count:** `franchiseLinks` is now `anicoop_franchise_v2` (cleared every 14 days, `FR_AT_KEY`). After the
    list's own titles, `ensureFranchise` follows `frontier()` (unfetched neighbours of groups with your titles) up to 6
    steps / 1500 ids, and `franchiseGroups()` unions **every** known link, so seasons join through titles not on the
    list. Missing AniList answers are no longer stored as `[]`.
  - **18+ privacy:** `adultAllowed` moved up next to `secSolo` (TDZ). `isAdultMedia` = `isAdult`/`adult` flag (now kept by
    `slimAnime`), genre "Hentai", or `adultIds[id]` (AniList `isAdult: true` lookups via `checkAdultIds`, cached in
    `anicoop_adult_ids_v1`; popular 18+ anime are NOT tagged Hentai, so the lookup matters). Filtered: `secSolo`,
    `secCoop`, `uniqueItems`, `viewedUser.entries` (raw in `viewedUser.all`; stats are counted locally when something
    was hidden), `feedShown`, profile activity (`activityOk`; new list activities get `extra.adult`).
  - **P1** label left of its dot (container `left-[-16px]` so the dot stays at the end of the trail).
  - **Page scrollbar:** 14px track with a rounded thumb on `html` only (`scrollbar-width/color: auto` there, or Chrome
    ignores `::-webkit-scrollbar`).
  - **Decor:** 8 more `EFFECTS` (`FX_COUNT` sets particles per effect) and 8 more `NAME_STYLES` (CSS at the end of
    `input.css`).
  - **MyAnimeList sync** (mirrors the AniList sync): MAL has no CORS and its token exchange needs the client secret, so
    the Edge Function's `mal` endpoint does `config` / `token` / `refresh` / `api` (only `users/@me` and
    `anime|manga/<id>/my_list_status`, GET/PATCH/DELETE, whitelisted form fields). OAuth = authorization code + PKCE
    **plain** (`connectMal`, verifier + state in localStorage `anicoop_mal_pkce`; the `?code=&state=` return is read at
    setup and stripped; `loadMalLink` exchanges it). Tokens live in `account_links` (provider `mal`, new column
    `refresh_token`); `malApi` refreshes 2 days before expiry or after a 401. `malEnqueue` is called next to
    `alEnqueue` in `upsertSolo` / `deleteSolo` (imports are suppressed by `alSuppress`); `malIdsFor` maps AniList ids to
    `[idMal, type]` (localStorage `anicoop_malids_v1`); `malForm` maps statuses (REPEATING = completed + is_rewatching),
    progress, whole-number score, rewatch counts. Tested with a faked link (payloads, refresh, 404 on delete) and the
    Edge Function locally against the real MAL (it answers invalid_token / client auth failed as expected); **the real
    sign-in is untested** until the owner registers the MAL client.
- **v10.1** (18 items, #3 = no change: YouTube background play is Premium-only):
  - **Two old bugs found:** (1) `buildForm` had `score` / `progress` inside a `//` comment since the first upload, so a
    title's page showed "–" and Save on that page wrote 0 for both. (2) `.btn, .icon-btn … { position: relative }` came
    after Tailwind's `.absolute`, so every `absolute … icon-btn` (Settings X, the editor's X, …) fell back into the flow
    and `right-4` pushed it half outside the left edge. Now `:where(.btn, .icon-btn, .toggle, .clear-btn)`. Pop-ups also
    can't scroll sideways (`.modal-card:not(.overflow-y-auto) { overflow: clip }`).
  - **Feed tier lists:** `feedTierType` (composer.type when the composer is open, else `feedFilter.type`; MANHWA → MANGA)
    drives `tierType` on the feed; `openTierMaker` switches `section` to that type (so genres / labels match) and a
    Manhwa tier list gets `extra.country = 'KR'`. `.feed-types` moved above the composer.
  - **Header search:** `hs` + `toggleHeaderSearch` / `runHeaderSearch` / `pickHeaderResult` / `headerSearchAll`
    (`.hs-panel`, fixed under the header, one panel for both headers). `openSearch()` (v10) is what Enter uses.
  - **Marks:** `FLAG_OF = { REWISH: 'rewish', ROTATION: 'rotation' }`, `REWISH_TYPES` = ANIME, TV, MANGA, GAME (labels per
    section: Wanna Rewatch / Reread / Replay), `ROTATION_TYPES` = GAME ("In Rotation", `media_data.rot`, cyan).
    `toggleFlag(anime, key)`; `quickSolo` hands REWISH / ROTATION to it, so the + menu (`QuickAdd`: all 5 statuses + the
    marks, labelled by the title's own section via `labelOf`) and the phone sheet (`.sheet-chip`) just emit them.
    `extraLists` feeds `listStatusOpts` and `filteredGroupedList`.
  - **Rankings:** `rankScore` / `openRankScore` / `saveRankScore` (row wrapped in `<template v-for>` with a
    `.rank-score-edit` row under it; the drag code only counts `.rank-row`).
  - **Lists genre filter:** `listFilterGenre`, `listGenres` (in `baseListItems`, cleared by `clearListFilters`).
  - **Compare:** `.compare-bar` is sticky (top 72px); a row click toggles selection, cover / name buttons open the page.
  - **Trailer:** `ytVol` / `setYtVol` (localStorage `anicoop_trailer_vol`, sent once the player answers), `ytQuality` →
    `ytNative.on` reloads the embed with `controls=1&start=<t>` (YouTube ignores `setPlaybackQuality` since 2019).
  - **Series count removed** (owner's request): `withSeries` returns the cards unchanged; franchiseLinks / ensureFranchise
    are gone (their localStorage keys are deleted on load).
  - **Countdown:** `activeTab = 'countdown'` (not in `tabs`; Anime → Countdown button). `cd`, `loadCountdown` (one AniList
    query: trending RELEASING, NOT_YET_RELEASED by popularity, `airingSchedules(airingAt_greater: now)`),
    `loadCountdownMine` (`mediaId_in` your watching / planning / paused anime), `cdCols`, `cdParts` (ticks with `cdNow`
    every second only while the page is open).
  - **Home P1 / P2:** `.hero-orb` boxes placed at the path's ends in percent (40,40 and 496,568 of the 560×600 SVG, which
    stretches: `preserveAspectRatio="none"`), labels absolutely beside them.
  - **Decor settings:** each decoration block is `.decor-sec` with a `.decor-head` row (current choice in `.decor-now`)
    and `.decor-body` shown when `decorOpen` matches (one at a time).

---

## 3. Where we stopped / immediate next steps

**Stopped at:** the v10.6 PR (#20, v10.5 + v10.6) is open (no SQL, no Edge Function change). v10.1 is merged.

- **v10.3 my watch link** (anime + TV only, the owner's choice): `media_data.wl` (`entryData` / `listRow` / `withRepeats`
  keep it). `openMyLink` opens it and sets `watchAsk` (kept in localStorage `anicoop_watch_ask_v1`, so a reload on the
  phone still asks); `saveAsk` runs `soloNext(anime, 'EP')` n times (same rules as +1), then one upsert. `wlAtEnd`:
  finished titles just open the link. The owner wants to improve it later (ideas: auto-fill from AniList
  `externalLinks`, a "Continue watching" row on Home).
- **v10.4:** anime / TV banner Watch buttons call `watchMine` (your link, or a toast + the link editor); `openWatch`
  (the extensions window) is only reached from manga now, plus the "On your sources" chips. `.play-cta` is manga +
  phones only (on phones `.det-wrap > .banner-play` is hidden by CSS, so it is their only Watch button).
  `officialLinks` = AniList `externalLinks` type STREAMING (Crunchyroll first); **Use** saves one as the watch link.
- **v10.5:** `continueItem` (Browse → Continue watching) for anime / TV: `openMyLink` without leaving Browse, or the
  title page + `watchMine` when there is no link. Manga still opens the reader. Ideas the owner was given next:
  auto-fill links from AniList, a shared squad link, "new episode out" alerts that open the link, episode-numbered
  links ({ep}), resume-by-season for TV, a "Where I watch" default service.
- **v10.6** (owner: "implement all you think are good"): `PREFS.watchService` (any / a site / off) + `autoLinks`
  (localStorage `anicoop_autolinks_v1`, AniList `externalLinks` STREAMING, fetched 50 ids per call for anime on your
  list with no link; a title page fills it too). `linkInfo(a)` = own link, else the automatic one, with `{ep}` →
  next episode (`cleanLink` keeps `{ep}` through `new URL`). The question starts at the last count for that title
  (`anicoop_watch_n_v1`) (v10.7.1 removed the 60-second `quickBack` rule at the owner's request). `sendMyLink` reuses
  the chat "episode" card. Not done (told the owner why): squad-shared links, new-episode alerts with Watch, link
  health checks, TV seasons.
- **v10.6.1:** `cleanLink` / `fillEp` also take the number in braces (`{12}`, `{ e }`, `%7B12%7D`) as the episode slot.
- **v10.7:** `availRows` and the background `checkAvailability` are manga only (owner: anime / TV sources "not needed
  anymore"). The anime / TV sources window (`openWatch`) isn't reachable any more.
- **v10.7.1 / v1.0:** the 60-second quick-return rule is gone; `openExtensions` is forced to `'manga'`. **The owner renumbered
  the app to v1.0** (footer, `?v=1.0`, `sw.js` VERSION `anicoop-v1.0`): count on from there (v1.1, v1.2…), not v10.x.
- **v1.1:** `openWatchWindow` — `window.open(url, 'anicoop_watch', 'popup=yes,…')` centred, `win.opener = null`, polled
  every 0.7 s; when it closes, `watchClosed` pulses the question bar. `PREFS.watchOpen` popup | tab; phones (`touchUI`)
  and blocked pop-ups fall back to a tab. **Not an iframe:** streaming sites send X-Frame-Options / CSP frame-ancestors.
- **v1.2:** the pop-up opens as `about:blank` (same origin), gets `resizeTo` / `moveTo` to the centre of `screen.avail*`,
  shows `watchLaunchHtml` (anicoop colours from the CSS variables, cover / title / episode) for 0.9 s, then `opener = null`
  and `location.replace(url)`. A previous pop-up is closed first (it's cross-origin by then, so it can't be moved).
- **v1.3:** the owner's Brave (anicoop installed as an app, 2560×1440) put the pop-up at twice the asked position
  (bottom-right). `centerWin` reads `win.screenX/Y` while the pop-up is still our same-origin opening screen and
  re-aims with a secant step per axis (up to 6 tries, 130 ms apart, before the 0.9 s navigation). Simulated: doubling,
  shifting and correct browsers all end centred; a browser that ignores `moveTo` can't be fixed.
- **v1.4:** `defaultMode` = the title's saved mode, else `'vertical'` (Webtoon) for everything (was right-to-left for
  Japanese manga).
- **v1.0 again (after v1.4, owner: "bring back 1.0"):** footer v1.0; the cache-busting query is `?v=1.0-tour` and
  `sw.js` is `anicoop-v1.0-tour` (a plain `1.0` was used before, so browsers could have kept old files). Count on as
  v1.1, v1.2… (use a new query string each time). **Welcome tour:** `TOUR_STEPS` (go / sel / skipIfMissing / hero /
  last), `startTour` / `endTour` / `tourNext` / `tourBack`; the spotlight is `.tour-spot` with a 200vmax box-shadow,
  the card goes below / above / beside it (phones: docked at the bottom or top, the spot trimmed so they never overlap).
  `PREFS.tourDone` (+ localStorage `anicoop_tour_done_v1`); `maybeStartTour` runs after `fetchSettings` and waits for
  `introMode === 'done'`. Settings → Account → Take the tour. New pages / features: add a step to TOUR_STEPS.
- **v1.0.1 (tour "very laggy"):** removed the backdrop blur and the animated box-shadow ring; the spotlight moves with
  translate3d (size still width / height), the card sits in `.tour-pos` moved with translate3d, the progress bar uses
  scaleX; `placeTour` only writes `tour.rect` / `tour.card` when they changed (`same`), updates on scroll / resize via
  rAF plus a 600 ms check. Steps now 19: + Random pick, Save where you watch it, Watch then count (`demo: 'ask'`), and
  manga steps (`manga: true` → `tourScene` switches to Manga, others to Anime; the start section comes back in
  `endTour`), "add sources" opens Extensions and the repository box with `copy: MANGA_REPO` (keiyoushi). No Songs in
  the text (admins only).
- **v1.0.2 (step 9 → 10 still lagged):** Lists mounts hundreds of `.poster-in` cards, each with its own staggered
  fade-in. While the tour runs, `<html class="tour-on">` turns off `.poster-in` and the `view` page transition, and
  `tourSettle` (2 animation frames + requestIdleCallback, max 0.4 s) runs after each step's `go` before the spotlight moves.
- **v1.0.3:** manga sources in the tour are 3 steps: copy (`copy`), paste & load (`paste`, `interactive`: `.tour.interactive`
  lets clicks through to the page, only the card catches them; `tourRepoState` shows loading / done / error;
  `tourPasteRepo` = "Do it for me"), install (`interactive`, spotlight `.tour-repo-list`). Hooks: `.tour-repo-form`,
  `.tour-repo-list` in the Extensions window. Tested against the real keiyoushi repo (2338 sources loaded).
- **v1.1** (cache tag `?v=1.1b` / `anicoop-v1.1b`: `1.1` was used by the pop-up release): Continue watching name →
  `.cw-name` opens the page. `epSlotOf(url, a)` turns a trailing episode number (after - / _ = .; 1–4 digits; not after
  season / part / cour / vol / s; ≤ episode count + 1, else ≤ 3000) into `{ep}` when the link is used (`linkInfo`), so
  old links work too. Game pages: `steam://run/<steamId>` "Play on Steam". **Steam account linking not built:** it needs
  Steam OpenID sign-in checked by the Edge Function and a `STEAM_API_KEY` secret for GetOwnedGames (profile game details
  must be public) — offered to the owner.
- **v1.2** (cache tag `?v=1.2b` / `anicoop-v1.2b`): **Bug since v1.0:** a `<transition name="toast">` meant for the
  batch bar wrapped the header search panel, the tour and the episode question; a `<transition>` renders one child, so
  the tour's inner `<transition>` took the slot and `.wask` never showed. Each now has its own wrapper. **Don't put two
  elements inside one `<transition>`.** **Resume reading:** readPos records `n` (pages in the chapter) and is also
  saved to the row (`media_data.rp`, `readPos` in listRow / entryData / withRepeats) by `syncReadPos` — a plain
  `update` 5 s after the last page turn, or when the reader closes / the tab hides (no AniList / MAL push).
  `backToReading` takes the newest of local / account; last page reached → next chapter; only if progress passed it
  and the row was updated after it → `continueChapter`. Tested with MangaDex (Ki ni Natteru Hito ga Otoko ja Nakatta).
- **v1.3 Steam account** (Edge Function changed; secret `STEAM_API_KEY` added by the owner): endpoint `steamuser` —
  `verify` (OpenID 2.0 `check_authentication` against steamcommunity.com, claimed_id → 17-digit SteamID, then
  GetPlayerSummaries), `owned` (IPlayerService/GetOwnedGames, include_played_free_games, cached 5 min), `summary`.
  Client: `connectSteam` → steamcommunity.com/openid/login with return_to = this page; an IIFE moves the `openid.*`
  answer to sessionStorage and cleans the URL; `finishSteamSignIn` runs after `fetchSettings`. Stored in
  **`PREFS.steam`** (no SQL: account_links only allows anilist / mal). Library in `steamAcc.lib` (localStorage 30 min).
  `importSteam` matches appids on IGDB (`external_games.external_game_source = 1 & external_games.uid = (...)`, 100 per
  call) and saves through `saveImported` (no AniList / MAL echo). Game page: Play on Steam + hours / Get it on Steam.
  Verified: IGDB matching live (5/5), import statuses, UI; the Steam calls themselves only after the owner deploys.
  Note: a user could type any SteamID into their own settings (only shows that public library to themselves).
- **v1.4** (cache tag `?v=1.4b` / `anicoop-v1.4b`; Edge Function changed): **status `NONE`** ("No status", grey) = only on a
  mark list; list_entries.status has no check constraint, so no SQL. Grouping ignores it; `upsertSolo` sends AniList /
  MAL a delete for it. `quickSolo` → `uncheckStatus` when the status is tapped again; `dropFromSolo` removes the solo
  row only. `toggleFlag`: new ROTATION → NONE; removing the last mark from a NONE entry drops it. Title-page status
  buttons don't uncheck (they also save squads). Watch question: always n = 1 (lastN / keepN removed). **Resume
  reading:** readPos keeps `prog` (your count when saved); "moved on" = count went up since (the old date test misfired
  because saving the spot updates the row). **Steam achievements:** `steamuser` actions `achievements` (GetSchemaForGame +
  GetPlayerAchievements + global % v0002) and `achsummary` (40 apps per call, 8 at a time, cached 30 min). Client `ach` /
  `achView` / `achStats` on game pages, `achTotal` on your own profile (played games, ≤ 600, kept 6 h). `playOnSteam` shows
  `.steam-launch` and sets `location.href = steam://run/<id>` after 0.65 s.

- **v1.5 "full deep check"** (owner: find and fix every bug, optimize everything, ask before adding features). Needs
  SQL 8g (the "admin: 18+ settings" policy is limited to `key = 'adult'`) and an Edge Function redeploy.
  - Checks used (now in `tools/`): ESLint on app.js, `tplcheck.mjs` (every template name must be returned by setup; lists
    returned-but-unused names), `htmlcheck.mjs` (what the browser's parser does to the in-DOM template), and the Vue
    **dev build** (`scratchpad/serve.mjs` serves `/dev.html` = index.html with vue.global.js) for runtime warnings.
    All clean after v1.5.
  - **List sync:** `upsertSolo` / `deleteSolo` / `syncReadPos` mark `ownWrites` (media id → time) and `lastWrite`
    (sequence); after a successful upsert the local entry is rebuilt from the saved row (`listRow`), unless a newer save
    of that title started meanwhile (two quick +1s). `onListRealtime` skips echoes of our own writes (6 s) and applies
    other changes row by row (buddy sync, another device); unknown shapes fall back to `refreshSoloSoon`. `setSoloLocal`
    fills missing fields through `withRepeats`. `saveEntry` no longer calls `fetchSolo` (only `fetchSquadEntries` when
    squads were involved). **New code that writes list_entries directly must set `ownWrites` or update the list itself.**
  - **Profile pictures:** `saveProfileFields` → `uploadPics` turns `data:image/…` values into files in
    `anicoop-media/<uid>/avatar-…jpg` / `banner-…` (falls back to the old text if the upload fails) and `removeOwnPic`
    deletes the replaced file (own folder only). `movePicsToStorage` moves an old text picture once after sign-in. Lists of
    people use `PROFILE_COLS` (every profile column except `banner_url`): add a new column there if lists need it.
  - `loadUserData` runs profile / settings / friends / lists / favourites / squads in one `Promise.all`; `maybeStartTour`
    and `finishSteamSignIn` moved there (after it). Tour key is per account: `anicoop_tour_done_v1:<uid>`.
  - `signOut` clears `PREFS.steam`, `savedGifs`, `tourDone` and `watchAsk`; a brand-new account (no user_settings row)
    doesn't upload another account's Steam / GIFs / tour flag.
  - **Lists in steps:** `shownIn(key)` / `moreIn(key)` (`LIST_STEP` 60; keys = status, `'them' + status` for a friend's
    list) with a `v-infinite` sentinel under each group; reset when the tab / section / filters / viewed user change.
    The hidden Browser pane never fires IntersectionObservers: call the sentinel's `_fn()` in tests.
  - `safeHref(u)` (http/https only) on user-written links: feed link attachments and chat episode cards.
  - Service worker: not registered on localhost / 127.0.0.1 (`LOCAL_TEST`, existing ones are unregistered), so edits show
    up while testing. Vue + supabase-js are pinned on jsDelivr (supabase-js 2.117.2 `dist/umd/supabase.js`).
  - `repoState` is saved by `saveChecks()` (debounced, keeps each result's own date so checks really expire after a week).
  - Edge Function: `cachePut` (≤ ~20 M characters, ≤ 1 MB per answer, oldest out first) replaced `cache.set` +
    "over 800 → clear". `PRIVATE_HOST` also blocks `::ffff:` / `fe80:` addresses and `.local` / `.internal` / `.lan` names.
  - Dead code removed (moreWatch, readSources, MD_LINKS, media links + their per-page query, openAlbum/artistView,
    buddyList, favVAs, viewedTab, … see the v1.5 commits).
  - **Owner said yes → removed:** the anime / movies & TV source machinery (video templates animestream / dooplay /
    genericvideo, `guess.videos`, `epMeta` / `embedFrom` / `videoOf`, Internet Archive, `sourceApi.videos`, player links
    `PREFS.players`, YouTube episodes, the `vp` player, the TV episode guide `tvSeasons` / `wpRows`, their CSS). The Read
    window (`wp`) is manga-only; `readTabs` = MangaDex + manga sources; `templatesFor()` returns every template.
    Kept: `MEDIA_KIND` / `playKind` (the anime / TV Watch buttons use it), `isMovie`, `detailEpisodes` (anime page).
  - `alEnqueue` skips ids ≥ GAME_BASE (games / TV / songs were sent to AniList and failed).
  - **Add-ons (owner picked all):**
    - `showToast(msg, type, action)` with `{ label, run }` → a button on the message (`runToastAction`); Undo =
      `undoOf(snapshotOf(ids), msg)` → `restoreEntries` (upsertSolo + upsertSquadEntry) in removeEverywhere, batchRemove,
      dropFromSolo, uncheckStatus.
    - `newEps(item)` = aired (nextAiringEpisode, airingAt passed → that episode) − progress, anime RELEASING, not rewatches
      → `.cw-new` on Continue watching cards.
    - `alertWatch(n)` / `watchFromAlert(n)`: media_episode notifications of an ANIME with `linkInfo` → `.notif-watch`
      (the notification row is a `div role=button` now: no button inside a button).
    - `syncSteamHours`: once a day (`anicoop_steamsync:<uid>` = localDay) after `loadSteamLib`, progress = Steam hours
      when higher; one upsertSolo.
    - `achByApp` (module level, Steam appid → { done, total }) from `loadAchTotal` (cached with `apps` in
      `anicoop_steam_ach_v1`, loaded on the profile and in the Games section) and `loadAch`; PosterCard shows
      `.poster-ach` on your own game posters.
    - `exportLists('json' | 'csv')` + `downloadFile` (Settings → Import & sync → Download my lists).
    - What's new: `whatsNew` / `maybeWhatsNew` (after sign-in, waits for the intro; skipped + marked seen for someone who
      hasn't done the tour) / `openWhatsNew`, key `anicoop_seen_version`.

- **v1.6 "watch together"** (owner's spec: tags instead of fixed squads). Needs **SQL 8h** (also as the standalone
  `supabase/v1.6.sql`, which the owner runs); no Edge Function change. Tested: the SQL on PGlite (in-memory Postgres,
  `scratchpad/pg/run16.mjs`: squad move once, re-run adds nothing, invites / join / drop alerts, RLS, group picture,
  playlist guard) and the app against a fake Supabase in the Browser pane (`.claude/fakedb.js`, not in git).
  - **Data:** `watch_parties` (one per title per group: media_id, media_data, shared `progress`, `legacy_squad`) and
    `party_members` (state invited | joined | dropped | declined | left, invited_by, updated_at). Read-only for clients
    (RLS via `is_party_member`); all writes through RPCs `party_invite(p_items jsonb, p_members uuid[])` (reuses your
    joined/dropped party for the title, else makes one with you joined; friends only), `party_respond(pid, state)`,
    `party_progress(pid, n)` (joined members only), `party_cancel(pid, member)`. Trigger `notify_party` →
    notifications `party_invite` / `party_joined` / `party_dropped` (new column `notifications.party_id`, pref key
    `squad`). The squad move is a DO block guarded by `app_config` key `squads_moved`; it sets `anicoop.buddy_sync` so
    the watch-buddy trigger doesn't copy the titles. Squad tables are untouched (no longer read by the app).
  - **Client** (`// v1.6 watch together` in app.js, where the squads code was): `parties`, `partiesByMedia` (your joined
    or dropped parties per media id), `partyTags` / `tagsOf` / `posterTags` (friends per title: joined > dropped > invited),
    `partyInvites` / `sectionInvites` / `inviteFor` / `answerInvite` (join: Completed → a new rewatch at the party's count,
    else Watching/Planning at max(own, party)). Sync: `upsertSolo` → `partyAfterSave` (DROPPED → dropped, active again →
    joined, a real count change (from `savedState`, filled by fetchSolo / saves / realtime) → `party_progress`);
    `deleteSolo` → `partyAfterDelete` (left; Undo rejoins via `leftNow`). `pullParties` moves your entry **forward only**
    to the party's count, and only for party moves newer than your member row (`pullTarget`: party.updated_at >
    member.updated_at), so moved squads don't change anyone's own count. Realtime: `watch_parties` UPDATE →
    `onPartyRealtime`; `party_members` → `refreshPartiesSoon`.
  - UI: PosterCard prop `people` (`.party-tags`, `.pt.invited` faded, `.pt.dropped` grey); title page `.party-box`
    (`detailParty`: people with their own list status from friendEntries); `partyDraft` invite window with `recentSquads`
    (friend combos from your parties, by count then recency; one tap sends); Lists: `listWith` ("Watching with", all of
    them), `strictSolo` (`.solo-toggle`), `listFormat` / `formatKey` / `listFormats` (Type filter), invites strip;
    Select → Invite friends (`batchInvite`); + menu / phone sheet action `PARTY`; profile "Watching together" (your
    groups → `openGroupList`) and "N titles together" on a friend's profile (`sharedWith`). `PARTY_TYPES` = ANIME,
    MANGA, TV. The `coop` tab, squad modals, squad chips in the editors, random "squad" filter and batch "Add to squad"
    are gone; an old `activeTab = 'coop'` history entry becomes `solo`.
  - **Other v1.6:** `REPEAT_TYPES` (ANIME, TV: rewatch for movies & TV); shared playlists (`playlists.members`, guard
    trigger: only the owner changes members, a member can remove themselves; `notify_playlist_member`; client
    `plMine` / `plShared` / `plPeople` / `editSongs` re-reads songs before a change / `plInvite` / `leavePlaylist`);
    group chat pictures (`set_group_avatar(gid, url)` any member, https only; `changeGroupPic` → cropper target
    `group` → `saveGroupPic` uploads to `<uid>/group-…jpg`); chat search (`chatQ`, `chatFriendHits`, `chatOthers` =
    ilike `%q%` on profiles, `chatNewFriends` listed under the chats); Steam achievements folded (`ach.open`);
    `DragFab` throw physics (velocity from the last ~90 ms of the drag, bounces 0.78, drag 0.9988^ms, spin, catch it
    mid-flight; `is-flying` / `is-bump`).
  - **Tour:** `tourFrozen` while a step's `go` runs (the old spot lost its element for a moment → card to the middle
    and back = the flicker); the card is always placed by numbers (`tour.card.x/y`, `.unplaced` until measured); the
    dark cover is `tourDim` (4 black panels + 4 corner pieces inside one `opacity: .72` layer, transform-only) plus
    `.tour-ring` (was a 150vmax box-shadow redrawn every frame). Step 0 has `.tour-important` (red).
  - **"Unknown user" (v1.5 regression):** the owner's `profiles` table has **no `created_at` column** (made before it
    was in the schema), so `PROFILE_COLS` with it made every people list fail. Removed; `selectProfiles` retries with
    `*` on any error. Checked against the live API (`?select=created_at` → 400).

- **v1.7** (no SQL): **series** (`// v1.7 series` next to the list filters): `seriesInfo` (localStorage `anicoop_series_v1`:
  anime id → { r: related ids (PREQUEL / SEQUEL / PARENT / SIDE_STORY, anime only), d: start date }, 'm' + movie id →
  TMDB `belongs_to_collection` { c, n, d }), filled by `ensureSeries` (AniList id_in 50 per call, 0.9 s apart, waits 30 s
  on a rate limit; TMDB `movie/<id>` 4 at a time). `groupSeries(items)` = union-find over those links (through titles on
  nobody's list too), groups in the order the items came in, titles inside by date. Lists: `groupSeasons` switch
  (localStorage), `seriesOn`, `listSeries` { multi, single } from what the filters show. Compare: group id `series`
  (`compareSeries`, `compareCount`), `compareQ` search (`compareRows`; Compare rows now show in steps of 60).
  **Coming back to a profile:** `viewedCache` (10 min), `navRestoring` keeps viewedSection and the list steps on back,
  `compareFor` resets Compare only for a different person; navState carries `compare`. `.list-aside` (xl) and
  `.their-aside` (lg) scroll on their own (max-height 100dvh − 7rem). The list-steps reset watcher sits after the Compare
  refs (TDZ).
- **v1.8** (Edge Function only): **MangaUpdates** in `mangaDex` `kind: 'find'` (`muLatest` in `igdb/index.ts`): the
  MU series comes from MangaDex's `links.mu` (base-36 → `parseInt(x, 36)` = MU `series_id`), else an exact-title search
  (`muNorm`) of the right type (`country` KR → Manhwa, CN/TW → Manhua, JP → Manga; two exact hits = no match). Returns
  `mu`, `muLast` (`latest_chapter`), `muDone`, `mdLast`; `last` = the higher of MangaDex and MU. Any MU failure just
  leaves the MangaDex answer. The app sends `titles` (english, romaji, native) + `country`; the browser cache key went to
  `anicoop_mangadex_v2` (v1 removed once). Checked against the live APIs: 33 popular ongoing titles, all matched.
- **v1.8.1:** `mihonApi.gql` failing to fetch checks `lnaState()` (permission names local-network-access / loopback-network / local-network); "denied" → a message saying where to allow it. Chrome 142+ blocks https → localhost without that permission, and stops prompting once blocked or dismissed.
- **v1.9:** AniList is at **30 requests/min** (X-RateLimit-Limit: 30). A 429 sets `aniPausedUntil` from `X-RateLimit-Reset` (exposed to browsers; Retry-After is not); `anilist()` waits out a pause of 12 s or less, otherwise throws `aniBusyError()` (`.busy`, message contains "rate limit" so older retry checks still match). Random from all of AniList: `widePool` (25 per request, pages 1-200: AniList stops at 5000 entries deep) instead of 1 request per title. **Site moved Netlify → GitHub Pages:** AniList client Redirect URL, MAL App Redirect URL and Supabase Site URL must point to https://dripslayer1.github.io/anicoop/ (AniList implicit grant has no redirect_uri parameter; it always uses the registered one).
  **Stat locks:** `viewedStats` locks any card that isn't from `profile_stats` (`STAT_FROM_SERVER`) when you can't see its list (`STAT_LIST_TYPE`: friend + not in `v.hidden`), and every card when the server numbers didn't come; `why: 'friends' | 'list'` picks the toast. **What's new:** `PREFS.whatsNewOff` (synced setting) skips the pop-up; `whatsNew { auto, v }`, `whatsNewVersions` (WHATS_NEW keys, newest first), `whatsNewStep`, `whatsNewNever`.
- **v2.0** (no SQL): **AniList → anicoop** (`// v2.0 AniList → anicoop`, after `pushAllToAniList`). `pullAniList` pages `Page.mediaList(userId, sort: UPDATED_TIME_DESC)` (AniList has no updatedAt filter and no webhooks) with the linked token until an entry is not newer than `PREFS.alPull.at` (synced setting `{ id: AniList user id, at: AniList updatedAt }`; the first run only sets it). Skips entries changed here later (`updatedAt` vs AniList `updatedAt` × 1000) and entries equal through `alSaveOp` (our own pushes coming back). Applies with `upsertSolo` under `alPulling` (blocks `alEnqueue` only, so MAL and parties still get it). Removals aren't synced (owner's choice). 2+ changes → one `activities` row with `extra.batch { n, from }` (`activityVerb` handles it). Runs 4 s after `alLink` is set, every 10 min while visible, and on visibilitychange after 5 min.
  **v2.0 security** (`supabase/v2.0-security.sql` = setup section 9b; tested with PGlite `scratchpad/pg/attack.mjs`: every attack blocked after, normal flows still work): friendships / watch_buddies UPDATE only on (status) via column grants (the receiver could rewrite sender_id / requester and forge a friendship or buddy link); squads UPDATE revoked; profiles SELECT for authenticated only (+ `username_taken(name)` for sign-up, anon allowed); `revoke execute on all functions in schema public from public, anon` + grant to authenticated/service_role, and merge_buddy_planning / pref_on / mentioned_users revoked from authenticated too (only triggers use them); default privileges closed for new functions; bucket allowed_mime_types image/*, video/*. Edge Function: `signedIn(req)` (JWT role authenticated + `/auth/v1/user` check, cached 5 min) before any endpoint; `siteFetch` follows redirects manually and checks every hop + DNS (`privateByDns`). App: `safeHtml()` on both v-html descriptions; sign-up uses `username_taken` (falls back to the old query if the SQL isn't run). Left as is: `are_friends(a, b)` callable by signed-in users (pairwise probe only).
- **v2.1** (no SQL): **start over** = `isRestart(e)` (module level): REPEATING with a known episode count and progress < episodes. progress keeps the first watch, repeats[last] is the new watch. `setFormStatus` / `soloNext('REPEATING')` don't set progress = eps when the entry isn't Completed (refused with 0 watched); reaching the end → COMPLETED, progress = eps, and the run is popped from repeats (`finishedFirst`). Stats / badges / completed counts skip restarts; `alSaveOp` / `malForm` send them as Watching at the new counter; `alEntryOf` maps AniList's Watching N back onto the restart. **Message cards**: `showMsgPop` / `msgPops` (one per chat, 8 s, max 3) replace the toast for message / message_request / group_message notifications; `pingSound` = WebAudio two-note chime (`PREFS.msgSound`). **Continue order**: `PREFS.contOrder[section]` (synced), horizontal drag `cw*` (mouse: 6 px; touch: 380 ms hold, document touchmove prevented while dragging; `cwClick` ignores the click after a drag). **Reader**: `pruneStrip` restores the first visible kept page to the same offset (it used to do scrollTop -= removed height, which doubled Chrome's scroll anchoring → jumped a chapter back; tested with a synthetic scroller). Leaderboard: `.top-poster` / `.top-cover` sizes in input.css.
- **v2.2** (no SQL): `PARTY_TYPES` includes GAME. `PARTY_SYNC(a)` (false for games) keeps the count out of it: `partyAfterSave` doesn't push, `pullParties` doesn't pull, invites send progress 0, `answerInvite` adds a game as PLANNING (never REPEATING), `sendPartyInvites` / `partyDraftCompleted` skip the rewatch for non-REPEAT_TYPES. Wording: "Playing together / with you / Play with friends…", notifText party_invite / party_joined by media_type. The DB never limited parties by type.
- **v2.3** (SQL `supabase/v2.3-buddy-sections.sql`, also in setup after the on_list_buddy_sync trigger): `watch_buddies.media_type` (null = every section, links from before; check ANIME / MANGA / TV / GAME), unique index `watch_buddies_pair_type_idx` on (pair, coalesce(media_type, '*')) replaces `watch_buddies_pair_idx` (its old create line in setup is now a comment, or re-running setup would fail on pairs with 2 sections). New `merge_buddy_section(src, dst, mtype)` (the old 2-arg merge_buddy_planning is kept, still revoked); `on_buddy_change` passes media_type (also on the notifications); `sync_buddy_planning` only for buddies with media_type null or = the row's. 9b revokes merge_buddy_section from authenticated after its blanket grant (guarded with to_regprocedure). App: `buddySectionsFor`, `askBuddy(userId, type)`, `acceptBuddy(row)`, `endBuddy(row)`, `buddyState(userId)` = any section. Tested in PGlite (`scratchpad/pg/buddy23.mjs`: fresh setup twice + old setup upgraded).
- **v2.4** (no SQL): song ids are `songNum(extId)` (a hash) and `songIds` (number → extId) was only in the finder's localStorage. `findSongExt(id, hint)` (module level): hint.ext → any visible `list_entries.media_data.extId` → iTunes search by title where `songNum(APPLE_KEY(trackId)) === id` (exact). `fetchAnimeDetails` calls it for SONG ids without extId. Chat payloads come from `sharePayload` (songs add `ext`, `artists`); chat cards use `openShared` / `addShared` (songs → Like with full details); posts store `extra.ext`; feed / notifications open through `mediaNode()`. Lists status buttons toggle back to ALL.
- **v2.5** (no SQL): `rateBox` / `openRate` / `saveRate` (after `quickSolo`): opened after a successful save when action 'EP' took an ANIME / TV / MANGA entry to COMPLETED from a non-Completed status and it wasn't the end of a rewatch (`finishedRepeat`); same in `saveAsk` (the watch link's "watched N"). Uses the `score-input` component; saving only writes if the score changed.
- **v2.6** (no SQL): entries carry `startedOver` (media_data `so`, only kept while REPEATING) and `rewatchedEps` (`rx`). `isRestart` = REPEATING and (startedOver or progress < episodes). Starting over no longer needs a known total and always pushes a fresh 0. `passedFirstWatch` / `mergePassed` (module level): a restart whose new count passes the first watch → WATCHING at the new count, the run popped, first-watch count added to rewatchedEps (counted in statsFor's repeatEps). Applied in soloNext EP, saveEntry, movedTo, alEntryOf, and once per visit to the loaded list (legacy entries like One Piece). PosterCard `shownProgress` shows the rewatch counter. `formRestart(form)` drives the "Started over" labels.
- **v2.7** (no SQL): `saveEntry` only fills progress = episodes for COMPLETED when the saved entry wasn't already Completed; a Completed entry saved with fewer episodes becomes WATCHING (PLANNING at 0). `stepProgress` flips Completed → Watching when − goes below the total.
- **v2.8** (no SQL): `strandedRun` / `fixStranded` (module level): a WATCHING / PAUSED / DROPPED / PLANNING anime or TV entry with a repeats value above its progress → that run becomes the progress (COMPLETED if ≥ episodes), removed from repeats, first-watch count → rewatchedEps. Run once by `fixStrandedOnce()` after settings load (`PREFS.fixedRuns`). `setFormStatus` keeps the saved repeats when the entry was already REPEATING (no extra 0). `removeRun(form, n)` + `.rep-x` on each used slot. `mergePassed` completes at the last episode. AniList pull skips changes that would un-complete or lower the count.
- **v2.9** (no SQL): TV seasons are titles. `SEASON_BASE` = 1,450,000,000; id = SEASON_BASE + TMDB show id × 100 + season number (`seasonIdOf` / `seasonOf`; shows ≤ 499,999, seasons 1–99), between PERSON_BASE and SONG_BASE — `typeOfId` maps it to TV, `openStaff` / `personKind` now stop at SEASON_BASE. `normSeason(x, s)` (kind 'season', extId 'show:n', showId, seasonNumber, showTitle). `tvApi.details` for a season fetches `tv/{show}` + `tv/{show}/season/{n}` (already allowed by the Edge Function's TMDB_PATH). `tvApi.browse` search page 1: the first 4 shows bring their seasons (`withSeasons`). `fillTotal` counts a season's episodes. `groupSeries` nodeOf joins a show and its seasons. Title page: `openSeason(n)`, `seasonShowId(a)`, Whole show card.
- **v3.0** (no SQL): `ADULT_SITE` / `adultLink` / `linkOk` (next to `streamLinks`): `officialLinks` and `pickService` (the automatic Watch link, also for links saved in `autoLinks` before) skip adult streaming sites unless `adultAllowed`. Add a site to the ADULT_SITE pattern if another one turns up.
- **v3.1** (no SQL): the playlist picker (`plPicker`, the song +) starts with "Liked songs": `pickerLike` / `pickerLiked` — one song: COMPLETED via quickSolo, or `uncheckStatus` if it's already Liked / In love; several: soloNext('COMPLETED') for the ones not liked, one upsertSolo.
- **v3.2** (no SQL): invites panel (`invOpen`, `toggleInvites`, `invCount` = partyInvites + pendingRequests + buddyRequests, `invPulse`). `INVITE_KINDS` (follow, buddy_request, party_invite) are left out of the bell (`bellNotifs`, `unreadCount`) and marked read when the invites panel opens. Add a kind to INVITE_KINDS if a new kind of invite comes along.
- **v3.3** (no SQL): countdown search (`cd.q` → `cdQuery`, debounced `cdSearch`: AniList search, RELEASING + NOT_YET_RELEASED, merged with `cdLocal` matches; `cdCols` becomes one "search" column, `.cd-found` grid) and filters (`cd.status` / `cd.genre` / `cd.format`, `cdKeep`). `cd.onlyMine` is gone: status "MINE" or a status in `CD_MINE` makes Airing soon use `cd.mine`.
- **v3.4** (no SQL, Edge Function redeploy): `MEDIA_FIELDS` has `synonyms`. `movieNoOf` (MOVIE format, "Movie N" in synonyms → saved as `mn`, shown by `epBadge`) and `fullEnglishOf` (English title cut short → longer Latin name, saved as `title.full`; only when the native title has katakana and the extra words aren't Japanese, `JP_LITTLE`). `loadMalExtras` → Edge `mal` actions `related` / `info` (public MAL API with X-MAL-CLIENT-ID), minus what AniList has (`idMal_in`), cached 3 days (`anicoop_malx_v1`). Song picker: `pickerLove` / `pickerLoved` (WATCHING = In Love).
- **v3.5** (no SQL): `player.next` (session only) filled by `playNextSongs` (picker `pickerPlayNext`); `nextSong` plays `player.next[0]` first (`playNextNow`: spliced into the queue right after `qi`, backStack shifted), before `nextIndex`/shuffle; repeat-one still repeats. Cleared by `closePlayer`. `prefetchNextSong` looks at `player.next[0]` first.
- **v3.5.1** (no SQL): `checkListMedia` also runs (once per account per browser, `anicoop_names_v34:<id>`) when it already ran today, so lists saved before v3.4 get `mn` / `title.full` right away.
- **v3.5.2** (no SQL): `fillNames` (4 s after sign-in): list titles that are MOVIE without `mn`, or have a cut-short English name without `title.full`, get `id format synonyms title` from AniList (50 per request, normal lane) and only those rows are saved (keeping `updated_at`). Ids asked once are kept in `anicoop_namefill_v1:<id>`.
- **v1.0.1** (after v3.5.2; the owner restarted the numbering, the second time after v10.7.1 → v1.0) (no SQL): Play next in QuickAdd's song bar (`k: 'NEXT'` → module `songHooks.playNext`, set to `playNextSongs` in setup), the phone sheet (`sheetAction('NEXT')`), and `pickerCanNext` hides it in the picker for the song that's playing.
- **v1.0.2** (no SQL): module `partyHooks` (`inParty(id)`, `leave(anime)`, set in setup) so QuickAdd shows "Stop watching together" (`pick('LEAVE')`); phone sheet `sheetAction('LEAVE')`; title page button labelled Leave. `leaveParty` first cancels open invites (`cancelInvite(..., quiet)`) of parties where nobody else is joined (party_cancel needs you still in it), then `party_respond('left')`.
- **v1.1** (no SQL): lyrics (`lyr`, next to the player code): LRCLIB `/api/search` (track + artist, then q=), best by length (± 15 s of `durationMs` / YouTube length) → name → synced; `parseLrc` → `lyr.lines`; `lyrIdx` from `player.t` only in `yt` mode (previews show plain text); auto-scroll in `#lyr-box` pauses 4 s after you scroll; `lyrSeek` → `seekTo`. Cached per song id in memory (`lyrCache`).
- **v1.1.1** (no SQL): `rankSongVideos` rejects uploads by none of the song's artists (unless exact name + length ± 3 s) and official tracks off by > 15 s (videos > 35 s); YTM query uses up to 3 artists; `YT_SONGS_KEY` → `anicoop_yt_songs_v2` (old remembered picks dropped).
- **v1.2** (no SQL): songs with status `NONE` = "Played" (`LABEL_SETS.SONG`). `countPlay` creates one for a song not on your list (no activity logged); `movePendingPlays` (5 s after sign-in) moves old `anicoop_pending_plays` onto the list using History's saved media. Lists: songs get a "Played" filter (`NONE`), kept out of All and its count; `uncheckStatus` keeps a played song as NONE; TrackRow's ♥ still likes a Played song.
- **v1.3** (SQL: `supabase/v1.3-track-18.sql`): app_config `adult_track` {users}, owner-only (policy "config: owner"). `trackOnly` (not full 18+, on the list): `adultOk` / `activityOk` let 18+ MANGA through, title pages open them; `readLocked(m)` blocks reading (`playKind` null, `openChapter` guard); Browse Manga + 18+ → `trackSearch` (no search = nothing + "Search for your manhwa"; search = exact-name match or top 3 from `adultMangaBrowse`). NSFW reading sources still follow full 18+ (`adultOn`). No WHATS_NEW entry for 1.3 (owner asked); `openWhatsNew` falls back to the newest version that has one.
- **v1.3.1** (no SQL, no WHATS_NEW): `trackSearch` returns one title: MangaDex (erotica + pornographic, relevance) → AniList by id → `nameScore` over AniList + MangaDex names (exact 100, prefix 70–80, all words 55, some words less), MangaDex position as tie-break.
- **v1.4** (SQL: `supabase/v1.4-adult-list.sql`, no WHATS_NEW): 18+ manga rows are `media_type = 'ADULT'` in the DB (`dbTypeOf` on every list / activity write; `listRow` keeps `dbType`); in the page they stay `anime.type 'MANGA'` and `listType(i)` says 'ADULT' (stats, `secSolo` + `adultView` switch, friend lists, compare, drill, rankings 'ADULT'). `LABEL_SETS.ADULT` = MANGA's. Activities read back through `fixAdultRow`. RLS: `can_view_list` lets 'ADULT' through only for owner / `adult_allowed()` / `adult_track_allowed()`; profile_stats leaves 18+ out of completed / mean for others; buddy sync skips 'ADULT'. `moveAdultRows` (6.5 s after sign-in) moves old rows the SQL couldn't tell were 18+.
- **v1.4.1** (SQL: `supabase/v1.4.1-adult-list.sql`, no WHATS_NEW): 18+ anime = DB type 'ADULT_ANIME' (full 18+ only; Anime privacy); `isAdultTitle` / `listType` 'ADULT' covers anime + manga. No 18+ tile: `statAdult` + `.stat-18` corner flips the Anime / Manga tiles (cards with `adult`), drill and friend list follow `card.adult`; `statsFor` counts A_ANIME / A_MANGA. Lists: `adultView` switch in Anime and Manga. Friend's 18+ list: `theirList.sub` (`adultSubOk`), labels via `theirLabelType`.
- **v1.4.2** (SQL: `supabase/v1.4.2-adult-list.sql`, no WHATS_NEW): Track 18+ covers anime (`TRACK_TYPES`): `adultOk` / `activityOk` / title pages; `readLocked` also locks watching (playKind, `hasWatchLink`, episodes section, `officialLinks`, `watchMine`); Browse Anime + 18+ → `trackSearchAnime` (AniList isAdult search, `nameScore`, one title). SQL: 'ADULT_ANIME' readable with `adult_track_allowed()` too.
- **v1.4.3** (SQL: `supabase/v1.4.3-adult-buddy.sql`, no WHATS_NEW): the file includes v2.3 buddy sections (the live database had never run it, so the v1.4 buddy sync failed every Plan to watch add/remove with "column media_type does not exist"); `listRow` marks rows saved as 'ADULT' / 'ADULT_ANIME' `isAdult` (friends' older 18+ titles were only known as 18+ in the owner's browser); viewed-user re-filter also watches `trackOnly`. 18+ watch buddy: section 'ADULT' (`BUDDY_18`, `buddy18` via rpc `buddy18_ok`), SQL `adult_access_of(u)` (not callable from the site), buddy insert/accept policies require both to have 18+ access, `merge_buddy_section` / `sync_buddy_planning` sync 'ADULT' + 'ADULT_ANIME' only for 'ADULT' buddies.
- **v1.5.0** (SQL: `supabase/v1.5-mangaupdates.sql` + deploy `igdb`): MangaUpdates fallback for manga. Edge Function `mu` endpoint (`muCall`: search / series, trimmed, cached). App: `MU_BASE` = 1.1e9 (inside the games range IGDB never reaches, so every `>= GAME_BASE` "not AniList" check skips them; `typeOfId` → 'MU'), `muApi` (search → `withIds` via rpc `mu_ids`; details by `muId` or the `mu_titles` row), `normMu` (18+ = Adult/Hentai/Smut genres, chapters only once completed), `slimAnime` keeps `muId`/`muUrl`. Browse: `withMu` appends close matches (nameScore ≥ 50) not already in AniList's results; Track 18+ `trackWithMu` keeps one best title. `fetchAnimeDetails` kind 'MU'. AniList jobs (follows, fillNames, checkListMedia, push to MAL) filter `id < GAME_BASE`.
- **v1.6.0** (no SQL / Edge Function): songs: `listRow` reads a song's WATCHING (old "In Love") as COMPLETED (Liked); `LIKED`, `isLikedSong` / `toggleLikeSong` / `likeSongs`; player-bar `.pbar-like`; the + picker lost Liked / In Love; `addStatuses` for a song = ['COMPLETED'] with `addIcon` (heart); friend's song Select (`theirSongSelect`, `batchShown` / `visibleAnime` cover it, `playSelectedSongs`); Random Play (`.rand-play`); `songApi.browse` year → Spotify `year:` search. Games: `gameApi.popularPool` (POP_TYPES 3/1/5/34 merged by rank, 30 min) + `popularMatching(where)` for Popular with or without filters; `f.free` (keyword 2385) like `f.coop`; Countdown for games (`cdGame`, `gameApi.upcoming` / `searchUpcoming`, `cdGameMine`); free alerts (`toggleFreeAlert`, `checkFreeAlerts` from `checkFollowed`). Browse: `.browse-layout` grid = `.browse-main` + the sticky `.browse-aside`; top-5 rows are `.aside-row` with `.aside-play` / `.aside-add` (`asideAdd`). Leaderboard: `top.genre` / `top.tag`, `setTopFilter`, `topTagOpts`; `gameApi.top(page, o, f)`, `tvApi.top` genre / tag. Friends: `friendsSorted`.
- **v1.6.1** (no WHATS_NEW): `.browse-layout` starts after Continue watching (full width), so the side panel is level with the first shelf.
- **v1.6.2** (no WHATS_NEW): `.browse-aside.aside-shelf` (68px at xl) lines the panel up with the first shelf's posters; `.aside-align` (52px) when the results list comes first.
- **v1.6.3** (no WHATS_NEW): `.shelf-row` lost `no-scrollbar` and has a thin styled scrollbar (hidden on touch); `.aside-shelf` 66px.
- **v1.6.4**: free games (`freeG`, `fetchGiveaways` from https://www.gamerpower.com/api/giveaways?type=game — CORS open, no proxy; tab `activeTab === 'free'`, `openFreeGames`); `checkFreeGiveaways` (12 s after sign-in, hourly; seen ids in `anicoop_freeseen:<uid>`, other devices' notes checked by media_title) inserts `media_changed` GAME notes, `isFreeNote` (text "Free on …") for text / icon / click; notif pref `game_free`. Free-alert button removed (`checkFreeAlerts` still runs for old rows). Side panel = `.browse-drawer` (fixed) + `.aside-handle`, `PREFS.asideOpen`; `.browse-layout` is one column again. Friends panel: `friendGroups`, no Online tab.
- **v1.6.5** (no WHATS_NEW): `gameApi.shelves` best row = 60 games with 250+ ratings / 84+, weighted (m 600, C 78), top 18.
- **v1.6.6** (no WHATS_NEW): no drawer any more: `PREFS.asideOpen` adds the 280px column to `.browse-layout` and shows the v1.6.3 aside (sticky, `.aside-shelf`); `.aside-handle` is a round fixed button (angles icon).
- **v1.6.7** (no WHATS_NEW): layout back to before v1.6.0 (aside inside `#browse-results`, `.aside-align`, under Continue watching + the rows); `.browse-layout` / `.browse-main` / `.aside-handle` removed; `PREFS.asideOpen` unused.
- **v1.6.8**: `clearNotifications` deletes the bell's notifications (not `INVITE_KINDS`) after a confirm.
- **v1.6.9** (SQL `supabase/v1.6.9-song-links.sql`): `rankSongVideos` rewritten (`mNorm` any script, `songCore` strips "(Extended Mix)" / " - Remastered" / feat., `NOT_IT` karaoke / covers…, `OTHER_TAKE`): the title must match; an ATV must be credited to one of the artists; another length only for the artist's own upload of the title (`close: false`, no ATV bonus); `guess` = names in two scripts, dropped when anything is sure. `ytCandidatesRaw` adds YouTube unless 2 close YouTube Music hits, sorts by score. `YT_SONGS_KEY` v3. `song_links` (read: everyone; write: `has_perm('manage_songs')`): `songLinks` / `loadSongLinks` (5 min), tried first in `startSong` and the candidates; `openSongLink` / `saveSongLink` / `resetSongLink`; `player.ytId` = the upload playing.
- **v1.6.10**: Deezer fills in artists: `dzGet` / `normDeezer` (`dz:<id>`, `albumId 'dz…'`), `songApi.artist` returns `deezer` (after `more`): Deezer releases not on Apple (`relKey`, any script) with a song Apple lacks → `albums` (`dz: true`, complete) + `songs` / `tracks`; `details` + `previewUrlOf` handle `dz:`; `songPlayerId` skips `dz:`. `songKey` keeps every script. Friends panel loops `grp.list` (was `friendsFiltered`: everyone twice).
- **v1.6.11**: `playTrailer(anime, list)`: list cards (your status groups, series rows, a friend's list, Browse shelf rows) pass their list as the song queue.
- **v1.6.12** (SQL `supabase/v1.6.12-feedback-comments.sql`): `feedback_comments` + triggers `notify_feedback_post` (everyone, kind `feedback_new`) / `notify_feedback_comment` (author + commenters + voters, `feedback_comment`), pref `feedback`, `notifications.feedback_id`. Client: `fb.comments` / `fb.voters` (vote beside a commenter's name), `postFbComment` / `deleteFbComment`, `refreshFbBadge` / `fbBadge` (`PREFS.fbSeen`), `fbIsNew`, `openFeedbackPost` from a notification.
- **v1.6.13**: Movies & TV → Lists: `tvKindOn` / `PREFS.tvListKind` ('MOVIE' | 'SHOW') filters `baseListItems` by `formatKey`; switch `.tv-kind` under the title (`setTvKind`, `tvKindCounts`); `listFormats` empty there.
- **v1.6.14**: `.tv-kind` switch gets `w-fit` (it stretched to the title's width).
- **v1.6.15**: `movieYear(a)` (module level, also in PosterCard): the year under a movie's name on cards and after it in the side panel.
- **v1.7.0** (SQL `supabase/v1.7.0-gym.sql`): the Gym. `gym.js` = `GymSection` (props user / toast / confirm; uses app.js's `sb` + `siteFetch` at run time), template `#gym-template` (x-template at the end of index.html, outside #app), registered as `<gym-section>` in `activeTab === 'gym'` (`openGym`, `GYM_TILE`). Data: `gym_settings` / `gym_routines` / `gym_workouts` / `gym_foods` / `gym_days`, own rows only. Lifts kept in kg (`show` / `toKg`), body weight `showW`. `suggest()` = double progression; `sessionsOf` / `prs` / `chart()` (inline SVG). sw.js caches gym.js; bump its `?v=` with app.js.
- **v1.7.1**: `rdResume` / `backToReading` / `dropResume` + `.rd-peek` (closeReader keeps your place); `rdList` (the reader's own chapter list, `openChapter(…, { list })`). Song sheet: `sheetAction` PLAY / LIKE / PLAYLIST / OPEN. Phones: `askVideoTap` shows the YouTube video for one tap (`player.needTap`) instead of "tap play" → preview.
- **v1.7.2**: Continue rows: `contOf(adult)` (from `soloList`, not `secSolo`), `continueWatching` (never 18+) + `continueAdult` (only with `adultView`), `contRows`; drag order per row (`contKey`, `cw.adult`).
- **v1.7.3** (Edge Function): `siteFetch` in the function uses `anicoop/1.0` for `*.mangadex.org|network` (MangaDex bot-checks browser UAs); app `mdList` for the 18+ MangaDex lists, with a clear error on an HTML answer.
- **v1.8.0**: In common: `inCommon` (viewedUser.entries ∩ uniqueItems, every `listType`), `ic` state, `icRows` filters, modal `.ic-card`; button `.ic-btn` in the profile header.
- **v1.8.2** (1.8.1 skipped: an old What's new key): `inCommon` now = your `parties` with that person in them (both members, joined / invited / dropped), status now / invite / done / dropped, `icState` / `icProg`; button "Together".
- **v1.8.3**: AniList 30/min + its 429 has no CORS header (looks like a network error): `aniBudget` (28/min), `aniBlocked` (Remaining/Reset headers, failed fetch while online = 60 s block), foreground `anilist()` waits the block out and retries; `aniHooks.busy` → one toast per 2 min.
- **v1.8.4**: phones (hover: none) hide the poster trailer button except on songs (`.is-song`).
- **v1.8.5**: sources moved to `src/` (app.js, gym.js, index.html); root `index.html` / `app.js` / `app.css` + sw.js REL are written by `tools/build.mjs` (`cd tools && npm ci && npm run check && npm run build`, commit both). Only APP_VERSION is bumped by hand. Component templates can't contain `${}`. Chat paging (`chatPage`, `loadOlderMessages`, `chatStick`), `catchUp` / `syncSolo`, settings merge (`baseSettings`), `friendsTop` + `friendMedia`, `warmUp` after sign-in. Older notes in this file that say app.js / index.html mean the ones in src/.
- **v1.9.0**: Home shows your things (`homeBusy`, `homeCont`, `homeAiring`, `homeFriends`, CSS `.hm-*`; the old hero is the `v-else` for empty accounts), phone "More" menu (`moreOpen`, `.hdr-more` = hidden under 1100 px, `.hdr-dots`), Lists `Filters` button on phones (`listMore`, `.la-more`, `.la-tools`), `unitOf(anime)` for words that must follow the title, not the section.
- **v1.9.1**: "Your year" (`recap`, `buildRecap`, `recapImage`; CSS `.rc-*`, always dark). Slides are left out when they have no data (`d.slides`). Cover images are loaded with `?recap=1` + CORS because the service worker's saved copies can't go on a canvas.
- **v1.10.0**: phone notifications. `notifications` insert/update trigger `push_notification` → `push_call` (pg_net) → Edge Function `push` (Verify JWT off) → `push_claim(id)` (once per notification + time, `push_log`) → Web Push, own VAPID keys in `push_state`. App: `PUSH_KINDS` (defaults must match `push_wanted()`; a new kind must also go in `push_kind()` and `wording()`), `push`, `checkPush`, `openPushed` (`?n=<id>` or a message from sw.js). Episodes: pg_cron job `anicoop-push-episodes` → `push_episodes_due` / `push_episode_out`. (SQL run and function deployed on Dec 22, 2026; Verify JWT must stay off after a redeploy.)
- **v1.10.1**: Home's Continue uses `homeFirst` (localStorage `anicoop_home_first:<uid>`, then a small query) until `soloReady`; card actions go through `homeDo`, which waits for the real list. `selectAll` loads blocks 2+ four at a time.
- **v1.10.2**: Home's New episodes + Friends are `.hm-tile` cards in `.hm-tiles` rows (the old `.hm-line` list is gone).
- **v1.10.3**: mouse drag on every horizontally scrolling element (one `pointerdown` listener near the end of `src/app.js`, no classes needed; it skips inputs and `draggable="true"`). `rowDrag.held` = a Continue card is being reordered (hold 380 ms, mouse and touch).
- **v1.10.4**: Home's New episodes + Friends in one row: `homeRow` splits the columns (`--all`, `--n`).
- **v1.10.5**: Home sizes on computers are at the end of `src/input.css`; `.hm-stage`'s top margin = the height of the greeting + name + "Continue" above the first card, so change it along with those.
- **v1.10.6**: Home grid: `homeRow.half` → `--half` (columns in the left half; Continue cards use it for their width), `heroWide`/`heroLine` = the posters' layout (4 in a row from 1600 px, else the zigzag). Drag with the mouse (end of `src/app.js`) also scrolls up/down: nearest list that scrolls, else the page; stops at `position: fixed` windows. `anicoop_home_acts:<uid>` = friends' activity (+ their profiles) the next open starts with, removed on sign-out. Something with its own drag must `preventDefault()` its pointerdown.
- **v1.10.7**: Home's three rows are all `.hm-row` + `.hm-card`, width `--w` (one block at the end of `src/input.css`, which replaces the Home styles of v1.10.2–v1.10.6; `homeRow`, `heroWide`, `heroLine`, `.hm-tile` are gone). `v-fade` sets `--l`/`--r` for the fading ends. `homeAirN` = cards of room for New episodes next to Friends.
- **v1.10.8**: `<row-arrows>` in a row's `h2` (its section must hold the `v-fade` row directly: that sets `data-more` and `--l`/`--r` on the section).

**Next steps**
0. **When the owner reports back on v10.0,** check: MyAnimeList connect + a change showing up on MAL (the "Last sync
   problem" line in Settings → Linked accounts shows MAL's answer); GIF paging after the function redeploy; the lock-screen play button
   / coming back resumes full songs on their phone; the new decorations look right; and the media keys ⏭ ⏮ (v9.9, still
   unconfirmed).
   A friend's question (answered, no code change): MAL shows 304 completed, anicoop fewer/more — 5 recap TV specials
   aren't on AniList at all, and the profile "Completed" box counts every section (anime + manga + games + TV), while
   its click opens only the completed anime. Offered to make it anime-only or relabel it; the owner hasn't decided.
1. **Older checks from v9.8:**
   - Phone layout. `src/input.css` has the new `@media (max-width: 767px)` blocks at the end, marked with `v9.8` comments. The title-page reorder uses `display: contents` on `.det-left` and `.det-main` (classes in `index.html` around lines 506–600).
   - Background music on a locked phone: `app.js`, the `onStateChange` handler inside `ytPlayer()`, which uses `userPausedAt`. Some mobile browsers still force-pause YouTube, and that can't be fully fixed from a web page.
2. **Unresolved since v8.8:** the owner said *full songs never play* and only the 30-second preview works. The real cause is unknown because YouTube is unreachable from our sandbox. v8.9 added a diagnostic: the amber `0:30` badge on the player explains why (`player.why`). **Ask the owner what that badge says.** The code is in `app.js`: search for `startSong`, `ytCandidates`, `ytTry`, `whyFull`, `fullDown`.
3. **Before every PR:**
   - If the previous PR was merged, sync first: `git fetch origin main && git merge --ff-only origin/main`. If fast-forward fails, use `git merge --no-edit origin/main`.
   - Bump the version (see §1).
   - Rebuild the CSS.
   - Run `node --check app.js`.
   - Run the Playwright tests.
   - Write a README section.
   - Commit, push, and open the PR with `mcp__github__create_pull_request` (cloud sessions) or
     `& "C:\Program Files\GitHub CLI\gh.exe" pr create` (on the owner's PC).
4. **Security (done):** `session-history.jsonl` (which held API keys) was deleted from `main`, and the owner generated new Twitch, TMDB and emoji keys, which live only in Supabase Edge Function secrets. The old keys remain in git history but no longer work. **Never commit keys or secrets:** the repo is public because GitHub Pages hosts the site.

---

## 4. Architecture, decisions, gotchas and dead ends

### Architecture
- **There's no bundler.** The app is:
  - `index.html`: about 4.7k lines of Vue in-DOM templates. The whole UI lives in this one file.
  - `app.js`: about 9k lines, all in one Vue 3 (global build) `setup()` that ends with one huge `return { … }`.
  - `app.css`: compiled Tailwind.
  - `sw.js`: the service worker.
  - `manifest.webmanifest`.
- **Components** defined in `app.js`: `PosterCard`, `QuickAdd`, `TrackRow` (song rows), `UserAvatar`, and others.
- **Anything a template uses must be added to the `return {}` at the end of `setup()`** in `app.js`. Forgetting this is the most common bug; the render silently gets `undefined`.
- **The CSS build:** `npx tailwindcss@3 -c src/tailwind.config.js -i src/input.css -o app.css --minify`. Edit `src/input.css`, never `app.css`. New style blocks are appended at the end with a `/* v9.x … */` comment.
- **Data sources:**
  - **AniList:** anime and manga.
  - **IGDB (Twitch):** games.
  - **TMDB:** movies & TV.
  - **Songs:** Apple iTunes Search/Lookup and charts, plus Spotify through the Edge Function, Deezer for artist photos, and Wikipedia for bios. Full audio comes from the YouTube IFrame API; the video id is found through the Edge Function's `ytm` and `yt` searches.
- **Synthetic numeric ids:** `GAME_BASE=1e9`, `MOVIE_BASE=1.2e9`, `SHOW_BASE=1.3e9`, `PERSON_BASE=1.4e9`, `SONG_BASE=1.5e9`. `typeOfId(id)` maps an id back to its type.
- **The Edge Function `igdb`** handles these `kind`s: igdb, tmdb, spotify, steam, mangadex (+ MangaUpdates for the latest chapter), fetch (a CORS proxy for sources), yt, ytm, emoji, gif. Its secrets: Twitch, TMDB, Spotify, `EMOJI_API_KEY`, `GIPHY_API_KEY` or `TENOR_API_KEY`.
- **User preferences:**
  - `PREFS` (reactive; defaults in `defaultPrefs()` near the top of `app.js`) is saved to localStorage **and synced to Supabase `user_settings`**. New synced settings go there, as `savedGifs` did.
  - Anything sensitive or device-specific must NOT go in `PREFS`. For example, the Mihon server login lives in localStorage key `anicoop_mihon_v1`.
- **Permissions:**
  - Owner, roles and powers: the `ROLE_PERMS` array and `can(perm)`.
  - 18+ access: the `adult_allowed()` RPC and `app_config` key `adult`.
  - Song access: the `songsOn` computed and `songsCfg` (`app_config` key `songs`). `songBlocked()` guards song entry points, and the last answer is cached in localStorage `anicoop_songs_ok` to avoid flashing songs in or out while loading. Until the v9.7 SQL is run, only the owner sees Songs.
- **Database:** `supabase_setup.sql` is the full cumulative schema. New SQL goes in as a new numbered section, like "8d. v9.7", placed before "10. Tell the Supabase API…". The README also shows the new SQL in its version section.
- **Song player:**
  - Engine 1: an `<audio>` element for Apple's previews.
  - Engine 2: a YouTube IFrame player in `#song-yt-box`, which lives outside Vue.
  - `startSong` works through candidate video ids with `ytTry`: it tries the next id on error 150/101 and falls back to the preview.
  - `ytSongs` (localStorage) remembers the working video id per song. `candCache` caches searches in memory. `warmSongs()` preloads the player. `prefetchNextSong()` looks up the next song in the queue.
- **Mihon / Suwayomi:** the user runs Suwayomi-Server locally, and the app talks to its GraphQL API (`sources`, `fetchSourceManga` with a LongString source id, `fetchChapters`, `fetchChapterPages`). These sources have `template: 'mihon'`.

### Gotchas (things that bit us)
- **Never use `text-base` for font size.** The Tailwind config defines a **colour** called `base` (the background), so `text-base` also sets the text colour to the background colour and makes it invisible. This caused the invisible phone bottom-bar icons in v9.8. Use `text-[16px]`. The same trap applies to any class named after a theme colour (base, surface, raised, overlay, line, line2, ink, sub, mute, lilac, volt, pink, onaccent, onvolt, inv).
- **Tailwind circular-dependency error:** don't write selectors like `.x .text-ink { @apply … }` in `input.css`. Use custom class names instead (`pbar-q-t`, `mu-t`, …).
- **Temporal dead zone (TDZ) in `setup()`:** `const`s declared later in `setup()` can't be read by code that runs immediately (for example `watch(..., { immediate: true })` getters, or computeds read during setup). Lazy uses inside computeds, callbacks and functions are fine. Example: `songsOn` reads `isOwner`, which is declared thousands of lines later; this only works because `songsCfg.ready` is false during setup.
- **Duplicate identifiers:** `setup()` is one enormous scope, so run `node --check app.js` after edits. Names that already existed and collided with new ones: `chNum`, `prefetchNext`.
- **In-DOM templates:** don't put `&amp;` inside `{{ }}` expressions. Use `<template v-if>` alternatives instead (see the home tagline).
- **The detail page crashes in tests** if `selectedAnime` lacks fields real data always has. Use a TV-shaped test object (with `seasons`) or real normalized data.
- **Status labels depend on the section:** `STATUS_LABELS` follows the current section, so a Songs list viewed while in the Anime section shows "Watching" instead of "In Love". Use `statusLabelFor(type, status)` whenever the item's type may differ from the section.
- **The phone breakpoint is `md` (768px).** The bottom tab bar is `.mnav`. Inputs are forced to 16px on phones so iOS doesn't zoom.
- **MangaDex chapters** arrive **newest first**, 100 at a time. Oldest-first sorting and chapter search call `loadAllChapters()`.

### Dead ends / refusals (don't retry)
- **Watching anime inside anicoop from pirate sites** (v10.2 talk): refused adding 9anime-type sites, getting past a
  site's protected player or Cloudflare's bot check, and playing Crunchyroll (DRM) inside the site. The owner took the
  "my watch link" idea instead (v10.3).
- **No MP3 ripping or downloading YouTube audio;** YouTube playback goes only through the official IFrame player. SoundCloud was discussed: it only helps with independent music, not mainstream songs.
- **No Cloudflare bypasses,** no picking or recommending pirate sites, and no breaking site protections. "Not readable here: needs its own Android extension" sources can't run in a browser; the solution was the Suwayomi server.
- **A website can't auto-start Suwayomi.** Advice given: add it to Windows startup (`shell:startup`), or host it on an always-on device. Installing anicoop as a web app doesn't change that; only a real desktop app (Electron/Tauri) could.
- A **real Suwayomi can't be run in the sandbox,** because GitHub release downloads return 403. A fake GraphQL server (`scratchpad/fakesuwa.mjs`) plus a sparse clone of the Suwayomi source was used to check the schema.
- **YouTube, cdnjs and most external APIs are unreachable from the sandbox.** Full-song playback can't be verified here.
- **Full songs with the phone locked:** phone browsers pause the video inside YouTube's iframe when the page is hidden
  (a programmatic `playVideo()` stays paused until a real media-control tap). Getting the audio any other way means
  extracting / proxying YouTube streams (against YouTube's terms) or unofficial decrypted catalogues — don't. v10 does
  what's allowed: lock-screen play resumes, coming back resumes, previews play in the background.

---

## 5. Context for continuing efficiently

- **The owner isn't a developer.** Reply in plain language:
  - What changed, grouped by their numbered items.
  - Whether SQL or an Edge Function deploy is needed.
  - The exact update steps.
  - The PR link.

  They send numbered wish lists with screenshots, and sometimes pure questions ("just a question, don't do anything"); answer those without coding.
- **Git:** develop only on `claude/intelligent-johnson-gofau9`. Once a PR is merged, start the next change from the latest `main` (sync as in §3). Commit messages end with the `Co-Authored-By` and `Claude-Session` lines from the session instructions. Only open PRs when the work is done (that has been the pattern: one PR per version).
- **Testing on the owner's Windows PC (v9.9):** there's no Python and no Playwright. Serve the repo with a tiny Node
  static server (a scratchpad `serve.mjs`: `node serve.mjs <repo> 5577`, started from `.claude/launch.json`; `.claude/`
  is in `.git/info/exclude`), then use the Claude **Browser pane** (`preview_start`, `javascript_tool`). The real
  internet works there (AniList, IGDB/TMDB through the Edge Function, MangaDex, Fandom, Wikipedia). Fake a login the same
  way as below (`sb.from = () => <Proxy>`, set `currentUser` / `currentProfile` on `setupState`). **If the pane is
  hidden, `requestAnimationFrame` never fires, so Vue's page transitions freeze.** Run
  `window.requestAnimationFrame = cb => setTimeout(() => cb(performance.now()), 16)` and inject
  `*{transition-duration:0s!important;animation-duration:0s!important}` right after each reload. Screenshots of a hidden
  pane are unreliable: read the DOM text instead.
- **Local testing (headless Chromium, cloud sandbox):**
  - Serve the repo with `python3 -m http.server 5577` from the repo root, run in the background.
  - Playwright uses `executablePath: '/opt/pw-browsers/chromium'`. Harnesses from this session lived in the scratchpad, which won't carry over; recreate them as needed:
    - `h.mjs <w> <h> <out.png|-> "<js>"` runs JS with `st = document.getElementById('app')._vnode.component.setupState`.
    - `shot.mjs` is the same, plus a full or element screenshot at 2× scale and mobile emulation.
    - `audit.mjs` checks many views and viewport sizes for horizontal overflow.
  - **Pattern:**
    - Route everything except localhost to abort.
    - Serve Vue and supabase-js from local `node_modules` (`npm i vue @supabase/supabase-js`).
    - Serve Font Awesome from `npm i @fortawesome/fontawesome-free@6`, matching the URL pattern `font-awesome/<ver>/…`. Without it, icons don't render and screenshots mislead.
    - Fake a login with `st.authReady = true; st.currentUser = { id: 'preview' }`.
    - Stub the database with `sb.from = () => <Proxy chain resolving { data: [], error: null }>`.
    - Set `localStorage.anicoop_intro_at` to skip the intro.
    - Set `st.songsCfg.ready = true; st.songsCfg.users = ['preview']` to see Songs.
- **Useful `app.js` landmarks** (search for these names):
  - Songs: `songApi` (browse, findArtist, artist), `songRelevance`/`bySongRelevance`, `startSong`, `playPreview`, `countPlay`.
  - Profiles: `statsFor`, `statCards`, `statColumns`, `buildRankings`, `comparison`/`compareGroups`, `drill*`.
  - Feed: `submitComposer`, `openPicker`/`runPicker`, `TIER_SOURCES`/`tierType`, `openTierMaker`.
  - Reader: `loadChapters`, `sortedChapters`, `filteredChapters`, `chQ`, `openWatch`, `continueItem`, `readTabs`, `availRows`.
  - Mihon: `mihon*`.
  - Owner and permissions: `loadOwnerState`, `loadSongsCfg`, `ROLE_PERMS`, `can`.
  - Chat and GIFs: `gifState`, `gifTab`, `toggleSaveGif`.
  - Settings sync: `defaultPrefs`, `saveSettings`.
- **`index.html` landmarks:**
  - Home/intro (top).
  - Tracker header (around line 230).
  - Mobile nav `.mnav` (around line 280).
  - Entity pages for artist/album/character (around lines 290–500).
  - Title detail page (starts at `<!-- ===== ANIME / MANGA DETAILS ===== -->`).
  - Browse, Feed, Solo/Coop (`activeTab === 'coop' || 'solo'`), Profile, Chat.
  - Modals: settings, drill, edit, watch/read window `wp`, tier maker, player bar `.pbar`, music panel.
