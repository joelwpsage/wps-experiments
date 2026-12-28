# Experiments site

A static site for the things Joel and Dave are building outside the main WPS
product line: the browser game **Lowveld Drive**, the AI-made conservation
films, and the Warden explainers.

It is deliberately **not** presented as a Wildlife Protection Solutions
property. The meeting notes say this work is to be published independently of
WPS, so the page carries a standing banner saying so, and `index.html` has
`<meta name="robots" content="noindex, nofollow">` until someone decides
otherwise.

---

## What is here

```
index.html          the whole page, and THE FILM LIST near the bottom of it
assets/styles.css   the design system — tokens at the top, one comment per block
assets/app.js       nav, reveal-on-scroll, parallax, lightbox, drag-scroll, film player
tools/audit_fits.js does the page fit? eight viewports x the browser's own font size, with a
                    control. Run it before publishing a layout change -- it caught five grids
                    whose tracks could not shrink below their own 300px minimum
assets/img/         hero and card art (see "Where the pictures come from")
media/films/        the film files themselves, and a poster frame for each (~110 MB)
play/index.html     Lowveld Drive, a single self-contained HTML file (~1.9 MB)
play/media/         the game's audio and video (~43 MB)
```

The page is one document with seven parts: hero, statement, showcase cards,
**Watch**, Screens, **Method**, **Log**, and the plain-English "What this is"
section, which deliberately switches to the WPS palette and serif.

No build step, no package manager, no framework. Three Google Fonts
(Bebas Neue, Inter, Newsreader) load from `fonts.googleapis.com` with system
fallbacks, so the page is still readable if that is blocked.

## Opening it

**Double-click `index.html`.** The site works, and both films play. A banner at
the top says the one thing that does not work this way: the game, which fetches
its own media and so needs to be served.

To drive as well, serve the folder:

```bash
python3 -m http.server 8791 --bind 127.0.0.1
```

Then open <http://127.0.0.1:8791/>.

⚠ **One catch, and it is worth knowing before you review a cut this way.**
Python's `http.server` ignores HTTP Range requests — measured: it answers a
range with `200` and the whole file. A browser needs Range to seek, so **served
that way you cannot scrub a film**, only play it from the start. Double-clicking
`index.html` has no such problem, because the browser reads the file directly,
and neither does any real web host. Use the double-click for watching; use the
server for the game.

`index.html` loads the CSS and JS with a `?v=` query. **Bump that number whenever you
edit either file**, or a browser that has already visited will keep serving its
cached copy.

## Adding or changing a film

Edit the `<script type="application/json" id="filmsData">` block near the
bottom of `index.html`. The Watch section is built from it at load, and the
comment directly above it documents every field.

It lives inside the page rather than in a separate `.json` for one reason: a
browser will not let a `file://` page fetch a sibling file, but it will happily
read a block that is already in the document. That is what makes double-clicking
work. (The code still falls back to fetching `data/films.json` if the inline
block is ever removed, so the list can be split back out on a real server.)

A film can come from either place:

- **A local file.** Put the MP4 and a 16:9 poster JPG in `media/films/`, then
  set `src` and `poster`. Encode it for the web, not as a master — around
  2–3 Mbps, and with `-movflags +faststart` so it starts playing before it has
  finished downloading:

  ```bash
  /Users/sagecinema/autoimages/node_modules/ffmpeg-static/ffmpeg -i MASTER.mp4 -c:v libx264 -preset slow -crf 23 -maxrate 2600k -bufsize 5200k -pix_fmt yuv420p -c:a aac -b:a 160k -ar 48000 -movflags +faststart media/films/NAME.mp4
  ```

- **YouTube.** Put the 11-character video id in `youtube` and leave `src` as it
  is. The id wins, and the player embeds `youtube-nocookie.com` instead of
  loading the local file. This is the one-field change that switches the site
  over once the experimental channel exists.

Every film gets a deep link: `#watch=<id>` scrolls to the shelf and opens that
film. The Warden card on the front page uses one.

## Notes on a cut

Open a film and press **N** — or the button under the player. The timecode is
captured, the film pauses, and you type. Click a timecode to jump back to it.
**Copy all** gives you a plain-text block:

```
Warden  (2026-12-10)
----------------------
1:42  the radio shot runs long
3:05  this is the line Dave wanted rewritten
```

Notes are kept in whoever's browser made them — nothing is uploaded, and there
is no server to upload to. Two people reviewing the same film each keep their
own, and send them as text.

## Publishing it

The live copy is on **GitHub Pages**, built from the repository this folder is
pushed to. Pages serves a **public** site, so what is in the repository is what
the world can read.

**The films are not in the repository.** `.gitignore` excludes
`media/films/*.mp4`, and each film's record in the film list has `"src": null`
with a `"held"` sentence. The Watch cards therefore render as "Not on this
site" — dimmed poster, no play circle, not clickable — instead of as broken
players. The two posters *are* committed: they are single frames, and without
them the Watch section has nothing to show.

To put a film on the live site later, in order of preference:

1. **Give it a YouTube id.** Set `"youtube": "<11-char id>"` in the film list
   and delete its `"held"` line. The file still never enters the repository,
   and an unlisted YouTube video is no more exposed than a Pages URL.
2. **Commit the file.** Delete the matching line from `.gitignore`, set `"src"`
   back to the path, drop `"held"`, and push. This makes the cut readable by
   anyone with the URL. Decide that deliberately, film by film.

Other things that are true wherever it is hosted:

- **`play/media/` must be present.** If it is missing the game does **not**
  error — it silently falls back to a poster frame, so it looks like it works.
- **A 404 on `play/media/films/films.json` is expected.** That file is an
  optional override the game fetches at startup to list films in its in-game
  cinema; there are no films in there yet, so the game falls back to its
  built-in list and says so on screen. See `play/media/films/README.md`.
- **The `robots` meta tag keeps the page out of search. It does nothing else.**
  A Pages URL is guessable and a public repository shows on the owner's
  profile. `noindex` is not privacy.
- **`.nojekyll`** stops GitHub running the page through Jekyll. Nothing here
  needs it, and Jekyll silently drops files and folders whose names begin with
  an underscore.
- **Bump `?v=` on the CSS and JS links** in `index.html` whenever you edit
  either, or returning visitors keep the old copy.

## Where the pictures come from

Everything is a screenshot of Lowveld Drive actually running — no concept art,
no AI stills.

The hero and the card backgrounds are **cropped** to remove the game's HUD: the
top status bar, the tracker's message toasts, the bottom bar and the minimap.
The source screenshots are 1280×800 and the chrome sits in fixed bands, so the
crops take a strip from the middle:

| File | Source | Crop |
|---|---|---|
| `hero-river.jpg` | `mg-river.png` | 1280×550 at y=90 |
| `card-road.jpg` | `arr-driving.png` | 1280×310 at y=330 |
| `card-zebra.jpg` | `mg-loop-n.png` | 1280×340 at y=300 |
| `card-camp.jpg` | `cam-2-animal.png` | 1280×340 at y=300 |
| `card-aerial.jpg` | `ao-id.png` | 640×440 at y=250 |
| `card-score.jpg` | `gal-summary.png` | 700×440 at (60,270), darkened |

The `.png` files kept alongside them are the **uncropped** originals. Six of
them (`mg-river`, `arr-driving`, `cam-2-animal`, `hunt-cheetah-photo`,
`mg-title`, `mg-map`) are used in the "Screens" gallery on purpose — that section says it is showing the game as
it runs, so the HUD belongs there.

Regenerate a crop with the bundled ffmpeg:

```bash
/Users/sagecinema/autoimages/node_modules/ffmpeg-static/ffmpeg -i SOURCE.png -vf "crop=1280:340:0:300" -q:v 3 OUT.jpg
```

## Things left for a human to decide

- **The name.** `EXPERIMENTS` is a placeholder. It appears in four places in
  `index.html`: the `<title>`, the `.brand` link in the header, the `.brand`
  link in the footer, and the placeholder note above the footer (which should
  be deleted once a real name is chosen). `grep -n EXPERI index.html` finds
  them all.
- **Which films belong here.** Two are on the site: Warden cut 16 and the
  Lowveld Drive reel. Both are marked `unreleased`. Dave's other Warden
  explainers are not here — that is his call to make, not an oversight.
- **The YouTube channel.** The meeting notes call for an experimental channel.
  There isn't one. The player already supports it; see "Adding or changing a
  film".
- **The Log** is written by hand in `index.html`. If it is worth keeping it
  should probably move to `data/` alongside the films, but four entries did not
  justify that yet.
- **Scores / leaderboard** is described as planned. It is not built.
