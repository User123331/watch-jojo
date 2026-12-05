# Watch JoJo

Keep your place in **JoJo’s Bizarre Adventure**.
Track the episodes you watch and the chapters you read.
Find films, books, and characters in one web app.

This is an unofficial fan project. It does not provide videos, manga scans, or book files.

## New to JoJo?

JoJo’s Bizarre Adventure is a manga series by Hirohiko Araki.
Each part follows a different lead character and a new story.
The parts share family links, ideas, and characters.

Start with **Phantom Blood**, then follow this order:

| Part | Title                     | Main manga chapters in this app |
| ---- | ------------------------- | ------------------------------: |
| 1    | Phantom Blood             |                              44 |
| 2    | Battle Tendency           |                              69 |
| 3    | Stardust Crusaders        |                             152 |
| 4    | Diamond is Unbreakable    |                             174 |
| 5    | Golden Wind / Vento Aureo |                             155 |
| 6    | Stone Ocean               |                             158 |
| 7    | Steel Ball Run            |                              95 |
| 8    | JoJolion                  |                             110 |
| 9    | The JOJOLands             |                     42, ongoing |

Parts 7–9 use a different story world. Start at Part 1 if you want publication order.
The anime adapts the manga. A film or a novel is not a replacement for a whole part.

## What you can do

- Mark anime episodes as watched or not watched.
- Mark manga chapters as read or not read.
- Use **Through here** to mark earlier items in a part.
- Track films, novels, short stories, and other books.
- Search the library. Filter by part, type, or progress.
- Search the character book and save characters.
- Set a spoiler limit. Episode titles start hidden.
- Export or import a progress backup.

Bulk changes ask for confirmation. A toast gives you an **Undo** action.
Future episodes are visible, but you cannot mark them complete.

### Where your progress goes

Progress stays in this browser through `localStorage`.
There is no account and no automatic sync.
A different browser, device, or web address has a separate save.
Private browsing or cleared browser data can remove your progress.

Open **Your progress → Export backup** to save a JSON file.
On another device, select **Import backup**.
You can add the backup to the current progress, or replace the current progress.
The app checks the file before it changes any marks.

## Catalogue scope

The source review date is **6 December 2026**.
The app uses fixed data. It does not call a third-party API when you open it.

| Section        | Scope                                                                                                                                             |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| Anime          | 190 main episodes from Parts 1–6; 12 released Steel Ball Run episodes; 12 upcoming episodes; 13 original OVAs; 4 Rohan OVAs; 3 Golden Wind recaps |
| Manga          | All nine main parts; 999 main chapters; the sourced manga spin-offs; named Rohan stories                                                          |
| Films          | Phantom Blood; Diamond is Unbreakable — Chapter 1; Rohan au Louvre; At a Confessional                                                             |
| Literature     | The combined novel, short story, book, artbook, guidebook, and spin-off source lists; 6 JOJO magazine issues                                      |
| Character book | A source index for all nine parts; short notes for core characters; source links for full profiles                                                |

The literature list is not a small set of popular novels.
It includes all work entries from the reviewed source categories.
Manga spin-offs are in **Manga**. Other books are in **Literature**.
Related Araki works have a clear label.
The [source-coverage manifest](docs/source-coverage.json) lists the input entries and each excluded page.

### Data limits

- This is a sourced catalogue, not a promise that every edition exists here.
- New or uncategorised works can be missing. Use the source links to check.
- A translation shares the original work entry. Reprints do not get new marks.
- A collection and its individual stories have separate reading marks.
- Reading totals count entries, not unique stories or owned copies.
- Main manga uses chapter tracking. Most short spin-offs use one work entry.
- The JOJOLands stops at Chapter 42 in this review.
- The Rohan manga has 11 named stories across 14 published instalments. Related Louvre and Gucci works have separate entries.
- Rohan OVA story numbers are not a release count. Four released OVAs are listed.
- The character index includes creatures, groups, Stands, and cameos from its sources. Part lists show source appearances, not first appearances.
- Most character entries link to a full source profile. They do not have a copied wiki biography.
- The 2007 Phantom Blood film has no public home-video release.

See [research notes](docs/research.md) for the source links and review method.

## Run the app

Use Node.js **20.19 or later in the 20.x line**, or **22.12 or later**.

```sh
npm ci
npm run dev
```

Vite prints the local address. Open that address in your browser.

### Check and build

```sh
npm test
npm run check
npm run build
npm start
```

`npm start` serves the production files on port 4173.
Set `PORT` to use a different port.
The server binds to `0.0.0.0` so a host proxy can reach it.

The app has a web manifest and home-screen icons.
It does not use a service worker. Offline use is not promised.

## Project files

| Path                 | Purpose                                               |
| -------------------- | ----------------------------------------------------- |
| `src/catalogue.json` | Reviewed titles, chapters, episodes, and source links |
| `src/catalogue.ts`   | Data types and short character notes                  |
| `src/progress.ts`    | Save format and import checks                         |
| `src/Library.tsx`    | Watch and reading lists                               |
| `src/Characters.tsx` | Character index and spoiler controls                  |
| `src/app.css`        | JoJo colours and page layout                          |
| `tests/`             | Catalogue and progress checks                         |
| `server.mjs`         | Production static server                              |

### Update the catalogue

1. Check the official release source and the linked reference page.
2. Add or update the record in `src/catalogue.json`.
3. Keep existing IDs. A changed ID loses the link to old progress.
4. Keep future releases marked `released: false`.
5. Update the review date and the coverage notes.
6. Run the checks and build. Open a pull request.

The original review used Firecrawl. Its local output is not committed.
`scripts/build-catalogue.py` documents how that review was normalised.
It needs the local `.firecrawl/` source files. It is not part of a normal build.
Do not rerun it with old source files after a manual catalogue update.

## Design and credits

The interface follows [no-slop-ui](https://github.com/LeoStehlik/no-slop-ui).
It uses solid JoJo colours, a fixed desktop sidebar, small controls, and clear lists.
It uses React, TypeScript, Vite, Tailwind CSS, shadcn/ui, Radix, Sonner, and Lucide.
Geist is bundled with the app. No font service call is needed.

JoJo’s Bizarre Adventure belongs to Hirohiko Araki and its rights holders.
The app uses original shapes and letters, not copied character art.
JoJo Wiki is a community source. Check its pages for credits and corrections.
