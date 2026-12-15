# Vet moment media

Rough stand-in clips for the rare "vet moment" encounters (wounded zebra, rhino
dehorning). These are placeholders so the idea can be seen end to end — not
finished assets.

All four files were transcoded with ffmpeg using `-map_metadata -1
-map_chapters -1`, so **no GPS, location, creation-time, camera or author tags
remain**, and the JPEGs carry no EXIF. This matters: rhino footage can expose a
live rhino population's location. Verified at the atom level — the MP4s contain
no `udta`/`meta` box and zero hits for `©xyz`, `loci` or
`com.apple.quicktime.location.ISO6709`.

## Files

### `zebra-vet.mp4` + `zebra-vet.jpg`
A wildlife vet team darts a zebra from a helicopter, works on it on the ground,
crates it and releases it — ending with the zebra drinking and running free at a
waterhole.

- **Source:** `/Volumes/A.I./zebra-relocation-trailer/exports_ig/Zebra Relocation - Instagram trailer 9x16.mp4`
- **Used:** the whole trailer, 00:00:00 – 00:00:59.73 (no trim)
- **Output:** 1080×1920, 59.7 s, 19.7 MB, H.264 CRF 28 + faststart
- **Poster:** frame at 27 s (team handling the sedated zebra), 1080 px wide
- ⚠ **Portrait 9:16 and silent.** This was the only trailer in the zebra folder —
  it is the Instagram cut, and the source has no audio track. Kept at its native
  1080 px width rather than upscaled to 1280. If the game wants a landscape clip
  with sound, it has to be re-cut from
  `/Volumes/A.I./zebra-relocation-trailer/source/zebra-rough-cut.mp4` (4.6 GB).

### `rhino-dehorning.mp4` + `rhino-dehorning.jpg`
Veterinarians dehorn a sedated, blindfolded white rhino in the field — the team
works around the animal on the ground while the horn is cut with a hand saw,
leaving pale horn shavings across the sand.

- **Source:** `/Volumes/A.I./rhino-relocation-edit/exports/Rhino Relocation - 2D reframe - full length.mp4`
- **Clip timecodes in the source:** **00:42:45 – 00:43:44** (2565.0 s – 2624.0 s, 59.0 s)
- **Output:** 1280×720, 59.0 s, 9.1 MB, H.264 CRF 28, AAC 96 kbps stereo, faststart
- **Poster:** frame at 3 s into the clip = 00:42:48 in the source, 1280 px wide
- Picked the `2D reframe` (true 1920×1080) over `2D Academy` (1480×1080), whose
  virtual camera is framed tighter and lands on a bystander in this section.
  The originals are GoPro Max 360 footage; these 2D exports are reframes of it.

## Provenance

Both are real Wildlife Protection Solutions field footage: a southern white rhino
translocation (South Africa, 2022) and a zebra relocation. Neither is
AI-generated.

⚠ **The reserve name and month are deliberately not written here, and must not be
put back.** This file documents stripping GPS out of that footage atom by atom
precisely because rhino footage can expose a live rhino population — and naming
the reserve in prose underneath gives away exactly what the scrubbing protected.
The identifying detail lives with the source material, not in a file that ships
inside `dist/`. Anyone who needs it for a re-cut can get it from Joel.
