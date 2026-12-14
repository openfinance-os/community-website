# Agentic access film

14 December 2026. Background film for the `/learn/agentic` introduction, made in the same coastal glass world as the shared-horizon hero and the Observatory stills.

Five translucent teal glass forms stand on a Gulf sand spit at dusk: a rounded pebble, a small floating prism, an open arch, a horizontal ring and an upright slab. One glass ribbon threads through them, with three thin rings around it after the prism. An amber light leaves the pebble, passes the prism and the rings, goes under the arch and around the ring, and fades at the slab. The scene then returns to rest.

The film is decorative and carries no alt text. It does not represent traffic, payments, adoption or the status of any participant, and the forms are not labelled as any party. The page's own chain diagram carries the meaning.

## Source and delivery

- Still: Higgsfield, GPT Image 2.6, 16:9, 2k, high quality, generation `2c781a67-af43-48a6-96d3-e2e401907d27`, with `public/media/shared-horizon-poster.webp` and `public/media/observatory-instrument.webp` as style references.
- Film: Higgsfield, Wan 3.0 (`wan3_0`), generation `a78bdf1a-02fc-450c-ab64-ca7d287b5e75`, eight seconds, 1080p, no audio, with the still as both start and end frame so the loop closes.
- `public/media/agentic-chain.mp4`: eight seconds, 1920 × 1080, 24 fps, H.264 High, yuv420p, CRF 25, 1600k maximum bitrate, fast-start, no audio, 1,533,156 bytes. SHA-256 `56154660827af01c6df3c4424876c783afb1a8407fd15ad3e0013eed8301a838`.
- `public/media/agentic-chain-poster.webp`: 1920 × 1086 from the 2688 × 1520 original, 82,756 bytes. SHA-256 `dc502ee34b1f91657ab7de5d77198208c51b530ade7f7c7c08031bda3a2de6a8`. The Astro image pipeline makes the responsive variants.

## Playback and presentation

`src/components/learn/AgenticFilm.astro` follows the homepage hero policy. The film loops silently while the band is in view, pauses off screen or when the tab is hidden, and keeps the still if playback fails. Reduced-motion and data-saving visits get the still and never fetch the MP4. The band is dark in both themes, with a left-to-right protection gradient behind the heading. On narrow screens the gradient runs top to bottom and the scene shows below the text.
