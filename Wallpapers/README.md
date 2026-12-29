# ELM Wallpapers

Generates the ELM desktop wallpapers at 5120 × 1440, each with and without the logo.

| Name | Design |
| --- | --- |
| `spring`, `summer`, `autumn`, `winter` | One lakeside elm through the year (light-mode palette; spring blossom borrows Coral from dark mode) |
| `night` | The same place as the bioluminescent dark-mode forest |
| `canopy-day`, `canopy-night` | Elm leaves framing an empty centre |

```
npm install playwright && npx playwright install chromium
node generate.js                        # everything, into Wallpapers/output/
node generate.js output autumn night    # only some
```

Colors are set per design in `THEMES` and `CANOPY` in `art.js`. Logo position and size are in `window.make`.
Rendered PNGs (about 12 MB each) are not tracked in git.
