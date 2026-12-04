
## Social cards: design for the downscaled preview (2026-12-04)
- Pattern: a 1200×630 OG card looked fine at full size but was blurry in LinkedIn's Post Inspector.
  LinkedIn shows it at ~550px and recompresses it, so 12–16px text turned to mush.
- Rule: keep card text ≥17px (headlines 60px+), avoid low-contrast greys, and check a 552px JPEG
  (`sips -Z 552` then `-s format jpeg -s formatOptions 60`) before shipping.
