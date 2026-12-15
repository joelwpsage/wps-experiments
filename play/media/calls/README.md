# Recorded animal calls

Empty on purpose. The game plays **synthesised** calls for all fifty-odd voices
and will keep doing so for any animal with no file here — dropping a file in is
what switches that one voice over, and deleting it switches it back.

## Why this folder exists

Every call in `src/88-sound.js` is built from oscillators and filtered noise,
because the game ships as one self-contained `dist/index.html` and a single file
cannot carry a sound library. **That constraint no longer holds.** `dist/media/`
already carries 85 MB of video in ten files, fetched at runtime by
`src/84-wildfilm.js`. Audio can live beside the game the same way.

Synthesis is not being replaced. It gives two things a recording cannot: every
voice at zero bytes, and a call that is slightly different each time, which is
most of what stops an hour's drive sounding like a loop. A recording gives the
one thing synthesis cannot — an actual lion. So the bytes are worth spending
only where realism matters most and repetition is least noticeable.

## Worth recording first

In rough order of what a player notices:

| Voice | Why it earns the bytes |
|---|---|
| `lion` | The sound the whole reserve is listening for. Carries 900 m in the game; a synthesised roar is an impression of one. |
| `hyena` | The whoop is unmistakable and completely unlike anything a filter bank produces. |
| `fisheagle` | The signature sound of African water. Pure tone-and-timing — easy to get wrong, instantly recognisable when right. |
| `elephant` | A rumble with real infrasonic weight under it. |
| `hippo` | The honking grunt chain, which is the sound of a dam at night. |
| `leopard` | The sawing rasp. Nothing else sounds like it and the synth version is the one I am least sure of. |

Everything else — the doves, hornbills, spurfowl, antelope barks — should stay
synthesised. They repeat constantly, which is exactly where a recording starts
to sound like a loop and procedural variation wins.

## What a file has to be

- **Mono**, 48 kHz, `.mp3` (or `.m4a`). Stereo is wasted: the game places the
  sound itself with a panner, and a stereo file fights that.
- **Tightly trimmed.** No lead-in, no tail. The game schedules the call at an
  exact moment and any silence at the head is heard as a late animal.
- **One call**, not a sequence — the game decides how often an animal speaks.
- **No other species audible**, and no human noise, wind rumble or handling.
- **Level does not matter.** The buffer is measured on load and scaled to the
  same `SND.targetDb(carry)` its synthesised voice would have hit, so a file
  cannot change how loud that animal is relative to anything else. Do not
  normalise, compress or master to taste — it will be undone.
- Name it after the **voice**, not the species: `lion.mp3`, `fisheagle.mp3`.
  The voice names are the keys of `SND.VOICES`.

## Licensing — read before adding anything

A conservation product cannot ship audio of uncertain provenance. Only two
kinds of file belong here:

1. **Owned outright** — recorded by WPS in the field. The obvious first answer,
   and **not on this SSD** — see below.
2. **Public domain.**

### Where to look — and two places that have already been ruled out

The first version of this file recommended US National Park Service recordings.
That was wrong for this game and worth saying plainly: NPS is a *US parks*
archive, and lion, spotted hyena, African fish eagle, elephant, hippo and
leopard do not occur in US parks. The advice was right about licensing and
useless about these six species.

The second version said the answer was owned already — 81 minutes of Canon
footage on the SSD, "here the whole time". **That was also wrong, and it was
wrong in a way worth recording.** Every folder of footage on `/Volumes/A.I./`
has now been scanned and its frames looked at: 9.3 hours of owned audio across
five folders, none of it African. Grand Canyon and Grand Teton, a duplicate of
the same trip, Veo renders, temperate 360° birdsong including a North American
magpie, and a tattoo convention. The full table is in
[`tools/find_calls/README.md`](../../../tools/find_calls/README.md).

The claim had been made from audio metadata — the files exist, they have
sound, it is 48 kHz — without anyone opening a frame. The metadata was
accurate and the conclusion was still false, because what was measured was not
what mattered. Looking took eight seconds.

So **the recordings have to come from outside**, and the licensing bar below is
the whole of the problem. What searching turned up:

- **Wikimedia Commons** holds essentially no African large-mammal call audio.
- **xeno-canto**, the definitive bird archive and the obvious home of a fish
  eagle, retired its open API; v3 needs a registered key. Worth returning to —
  some of its recordings are CC0, which clears the bar below.
- **freesound.org** can filter to CC0 specifically. **Tried, and it half-worked**
  — see the table below.
- The other general sound-effects sites (Pixabay, directory.audio, free-loops)
  are attribution-required, site-licensed or licence-unknown — all below it.
- WPS's own field archive is the obvious first answer and is **not on this
  SSD**. Ask before going anywhere else.

`tools/find_calls/` exists for whichever folder turns out to hold the real
recordings: it finds the moments that stand out, cuts them, and puts the video
frame behind each one so the source can be identified by eye.

### What freesound CC0 actually has — searched and fetched 2026-12-01

Licence confirmed on each sound's own page from its CC0 link, not from the
search facet. **Eight files are now on the SSD** at
`/Volumes/A.I./downloads/lowveld-calls/`, 4.6 MB total.

These are freesound's **public preview encodes**, not the login-gated originals.
That is not a workaround for a paywall — freesound serves previews openly and
documents them as a public API field; only originals need an account. They come
out at 44.1 kHz stereo ~180 kbps, which is a *higher* bitrate than the 128 kbps
originals they were transcoded from, so the extra generation of loss sits well
under what survives the downmix to mono 48 kHz / 96 kbps this folder specifies.
If a master-grade copy is ever wanted, that needs a freesound account.

| Voice | File | Verdict |
|---|---|---|
| `fisheagle` | [130501](https://freesound.org/people/dawidsounds/sounds/130501/) `VISARENDE.mp3`, 10.8 s — Ndumo nature reserve, KwaZulu-Natal | **Take it, but trim carefully.** A second voice is present |
| `hippo` | [194870](https://freesound.org/people/toadie/sounds/194870/) `hippos.mp3`, 16.4 s and [194871](https://freesound.org/people/toadie/sounds/194871/) `hippos 2.mp3`, 26.2 s — Kafue River, Zambia | **Take it, low-pass it.** Grunts are good; the noise bed is not |
| `lion` | Bidone [69570](https://freesound.org/people/Bidone/sounds/69570/) `Lion loud.mp3` 47.8 s · [69571](https://freesound.org/people/Bidone/sounds/69571/) `Lions two.mp3` 18.0 s · [67894](https://freesound.org/people/Bidone/sounds/67894/) `Lion.mp3` 27.7 s · [69572](https://freesound.org/people/Bidone/sounds/69572/) `Lion roaring.mp3` 36.1 s | **`Lion loud` first.** All four fetched so this is an audition, not a yes/no |
| `elephant` | [818986](https://freesound.org/people/zachrau/sounds/818986/) *"Night in the Serengeti"*, 29.1 s | **Ruled out.** Not a call. Good night ambience though |
| `hyena` | — | **Not there.** A 1-second moan, a synthesised "hyena-like creature", and a file with a lion fighting in it |
| `leopard` | — | **Not there at all.** Snow leopard, leopard frogs, and somebody's cat |

### What the spectrograms show — and what they cannot

Nobody here can hear these files. Spectrograms are the deterministic proxy the
house already uses for narration, and they carry real information: a big cat
lives in the bottom fifth of the picture, birds and insects make short curved
marks up in the 2–6 kHz middle, and an unbroken horizontal line is an insect
that never stops. **They cannot tell a bird from a squeaky hinge.** Everything
below narrows the listening; it does not decide it.

- **`fisheagle` has a second voice in it.** The eagle is plain — hooked marks at
  840–1700 Hz repeating across the file, the yelping *kow-kow-kow* with its
  falling tail. But a harsh buzzy block at 3.3–5.5 kHz appears at **2.0–3.8 s**
  and again from **8.4 s to the end**, and it is not the eagle. Full-height
  clicks at ~1.2 s, ~5.6 s, ~7.8 s. **Cleanest trim window: ~5.9–7.6 s.**
- **`hippo` grunts sit in a wall of noise.** Stacked harmonics below 1 kHz at
  0.2, 1.3, 2.6, 5.2, **6.5 (the best)**, 9.2, 10.5 and 13–16 s — but broadband
  river/wind/insect noise runs 1.5–7 kHz across the whole file. Against the
  game's own ambience that reads as a hiss burst each time the hippo speaks.
  The grunt is entirely under 1 kHz, so a low-pass recovers it. Try **6.3–7.0 s**.
- **`lion`: take `Lion loud` (69570) to the ear first.** Textbook shape — a full
  roaring bout decaying into the terminal grunt series from ~26 s, harmonics
  clean to 2.5 kHz, and the streaks above 3 kHz line up with the roars
  themselves, so they are the animal's own breath. **`Lions two` (69571) is the
  suspect one**: short slanted downsweeps through 3–6 kHz at 2.4, 4.3, 5.2, 7.2,
  10.0, 15.8 and 17.3 s, which is the classic shape of a bird, plus a bang at
  12.9 s. `Lion` (67894) is weak and reverberant, with ticks near 7.5 kHz.
- **`elephant` is worse than its description suggested.** Three *unbroken*
  horizontal lines at ~2.2, ~3.0 and ~5.0 kHz run all 29 seconds — insect
  stridulation that never once stops. The rumble is real, bottom-left at
  **5.5–9.5 s**, but weak and underneath that. Low-passing it out would leave
  something thin. **Elephant stays synthesised.**

So CC0 covers **fisheagle and hippo outright, lion pending an ear**, and the
sawing rasp — the one the synth is least sure of — is exactly what it cannot
supply. **Hyena and leopard stay synthesised** unless WPS's own archive has them.

Worth having anyway, beyond the six:

- A **vervet monkey alarm call** — there are vervets on the lodge lawn
- `toadie`'s `hadedas and thunder.mp3`, Kafue — the game has a hadeda; this one
  has rain and thunder over it
- `mycompasstv`'s night frogs and crickets from **Sabi-Sand Game Reserve** — the
  actual Lowveld, and the right source for an ambient bed
- `AugustSandberg`'s `African savanna 2.wav` — Masai Mara at midnight, 192 kHz /
  24-bit on a Sound Devices 702. Tagged *Elephant* and *Buffalo*
- The **elephant file above**, used as what it actually is rather than what it
  was wanted for: a continuous African night bed

**CC-BY is not sufficient on its own** — it needs attribution carried in the
shipped product, and there is nowhere in this game that currently does that. If
you want to use a CC-BY recording, add the credit to the field guide first.

Record the source of every file in this README as it is added, the way
`../README.md` does for the vet clips.

## Strip the metadata

Same rule as the vet media, and it is not a formality: location tags on wildlife
audio can expose where animals are.

```bash
ffmpeg -i in.wav -map_metadata -1 -ac 1 -ar 48000 -b:a 96k lion.mp3
```

Then register it in `SND.HAVE` in `src/88-sound.js`:

```js
SND.HAVE = { lion: 1, fisheagle: 1 };
```

`tests/play/sound.js` asserts every name there is a real voice — a typo would
otherwise fail silently, leaving the animal sounding exactly as it did before.

## Files

None yet.
