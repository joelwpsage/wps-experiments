# The bush cinema: films

Where Wildlife Protection Solutions films go so they can be watched inside the
game, at the screen in the camp (`src/95-cinema.js`).

**There are no films here yet.** The cinema is built, the chairs are out and the
screen says so in plain words rather than showing an empty list. Dropping files
in here and listing them is all that is left to do.

## Adding a film

1. Encode the MP4 and a poster frame into this folder (see **Encoding** below).
2. List it, by either route:
   - **In the build** — add a record to `CIN.FILMS` in `src/95-cinema.js` and
     rebuild. This is the right route for a film that ships with the game.
   - **Without rebuilding** — write `films.json` here, holding an array of the
     same records. The game fetches it at startup and it replaces the built-in
     list. Use this to add a title to a copy already on a server.

A record:

```json
{
  "id": "kingfisher",
  "title": "The Kingfisher and the Bullet Train",
  "blurb": "One sentence, in the reserve's voice, about what the film is about.",
  "minutes": 3,
  "mp4": "kingfisher.mp4",
  "poster": "kingfisher.jpg"
}
```

`id` and `title` are required, and so is one of `mp4` or `youtube`; a record
missing them is dropped rather than shown broken. `mp4` and `poster` are
relative to this folder.

## A film that lives on the channel instead

Rather than `mp4` and `poster`, give the YouTube video id — the part after
`watch?v=`:

```json
{
  "id": "rhino-move",
  "title": "Moving a Rhino",
  "blurb": "One sentence, in the reserve's voice.",
  "minutes": 6,
  "youtube": "dQw4w9WgXcQ"
}
```

**It plays only where the game is served.** Measured in a real browser, on the
same video and the same page: over `http://` the player reported a duration of
635 s and read its title back; opened from `file://` it loaded and then failed
with the player's error **153**, no duration, no playback. YouTube will not
serve an embed to a page that can send it no referrer, and a page opened off a
disk has none. So the game lists a channel film either way and labels it
*needs the game online* when it cannot play it, and clicking it then offers a
link to the channel rather than a grey error box.

That is the whole reason for keeping both kinds. **Carry the two or three films
that must always be there**, so the screen works in a folder somebody was
emailed; **list the rest from the channel**, so the programme can be deep
without the download being. A build with only channel films has an empty-looking
cinema for every offline player.

Two things the embed brings with it, which are a judgement call and not a
setting to get right:

- **The end screen.** `rel=0` has not meant "no related videos" since 2018 — it
  means "related videos from the same channel where possible". It narrows what
  comes up after a film; it does not remove it.
- **Ads**, if the channel is monetised. There is no embed parameter that turns
  them off.

The player is loaded from `youtube-nocookie.com`, which serves the same thing
without setting cookies until something is played.

There is no way to list a channel automatically from the game. The channel's
RSS feed (`youtube.com/feeds/videos.xml?channel_id=…`) answers `200` but sends
no `access-control-allow-origin` header, so the browser blocks the game from
reading it; the Data API needs a key, which in a one-file build would sit in
the client where anyone can read it. List the ids by hand — the programme is
curated anyway.

⚠ **`films.json` only works over http.** A game opened straight off disk
(`file://`) cannot fetch anything, so the built-in list is what plays. That is
not a bug to fix — every test in this repo opens the game from `file://` — but
it does mean the JSON route is for a served build only.

## Encoding

Match `../README.md`, which documents the vet clips: the same rules apply and
for the same reasons.

```
ffmpeg -i IN.mp4 -map_metadata -1 -map_chapters -1 \
       -vf scale=1280:-2 -c:v libx264 -crf 28 -preset slow \
       -c:a aac -b:a 96k -movflags +faststart OUT.mp4
```

- **1280 wide, H.264, CRF 28, `+faststart`.** The screen is a panel in a sheet,
  not a cinema: 1280 is enough and keeps a three-minute film near 10 MB.
- **`-map_metadata -1 -map_chapters -1` is not optional.** It strips GPS,
  creation time, camera and author tags. WPS footage can carry the location of a
  live rhino population, and a file served off a public web server carries its
  metadata to everyone who presses play. Strip the poster's EXIF too
  (`exiftool -all= OUT.jpg`), and check rather than assume:

  ```
  ffprobe -v error -show_entries format_tags -of json OUT.mp4     # expect {}
  strings OUT.mp4 | grep -iE '©xyz|loci|ISO6709' || echo clean
  ```

- **Landscape, with sound.** The vet clips include a portrait silent Instagram
  cut, which was all that existed in that folder. Films here are watched on a
  screen in a row of chairs; a 9:16 silent cut is the wrong thing twice.
- **A poster frame.** Pick one a few seconds in, 1280 px wide. Without it the
  listing opens on a black rectangle.

## Provenance

Record for each film, as `../README.md` does for the vet clips: the source file
and its full path, the timecodes used, the output's size, duration and bitrate,
and the poster's timecode. "Where did this come from" is a question somebody
always asks a year later, and the answer is never in anyone's memory.
