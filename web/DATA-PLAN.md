# Data Plan

## Context provenance
- `আমার মেয়ের বয়স হচ্ছে পাঁচ বছর... আমার ছেলের বয়স হচ্ছে আড়াই বছর। সে বলতেও পারছে না এখনো... এমন অ্যাপ বানাও যেখান থেকে আমার মেয়ে ABCD কখ গঘ শিখবে আর আমার ছেলে যেন বলতে শিখে।` (verbatim user request; defines the two learning tracks: English + Bengali alphabets for the 5-year-old daughter, first-words speech learning for the 2.5-year-old son who cannot speak yet)
- MEMORY.md: `User has a 5-year-old daughter and a 2.5-year-old son (as of Dec 2026). Son cannot speak yet. User wants a kids' learning app: daughter to learn English ABCD and Bengali কখ গঘ, son to learn to speak.` (standing user context; confirms the two-child split — no names were given, so the UI refers to them only as মেয়ে/ছেলে with ages)
- No external research directory or other handed-off source.

## Tested sources
### Bundled speech tool (`/opt/hatch/bin/tts`) — pre-recorded pronunciation audio
**Used by**: build-time asset generation only (no runtime fetch); MP3s are copied into `client/src/assets/audio/` and imported by the client
**Test command**: `/opt/hatch/bin/tts speak --output /tmp/tts-test/bn-ka.mp3 --language bn --text-stdin` with text `ক। ক তে কলা।`, and the same with `--language en` and text `A. A is for Apple.`
**Sample output**: both returned `{"ok":true,"bytes":57342,...}` (bn) and `{"ok":true,"bytes":63102,...}` (en) — real MP3 files written
**Processing**: one clip per playable unit, spoken exactly as the card shows it: 26 English letter clips (`A. A is for Apple.`), 11 Bengali vowel clips and 39 Bengali consonant clips (`ক। ক তে কলা।`), ~24 first-word clips for the toddler track (Bengali word said twice, slowly, e.g. `মা। মা।`), plus short praise clips. Bengali (`bn`) is on the tool's supported-language list. Per the spoken-audio playbook, fixed build-time text is pre-recorded with this tool, never `speechSynthesis`.
**Voice (2026-12-11 edit)**: the user found the original Bengali voiceover poor, heard a sample in Muse's own speaking voice (Aria, warm friendly feminine) spoken slowly, and confirmed "হ্যাঁ, এই আওয়াজটাই অ্যাপে চাই" (yes, this voice in the app). All 322 clips (Bengali and English) were re-recorded with `/opt/hatch/bin/tts speak --voice default` (Muse's speaking voice) at reduced speed for children: Bengali 85, English 90, toddler first-words 75 (word said twice). No ElevenLabs or other external platform/account is used.

### Image search CLI (`/opt/hatch/bin/image-search`) — real photos for word/letter pictures
**Used by**: build-time sourcing only; accepted bytes are downloaded into `client/src/assets/img/` and imported by the client (no remote URLs rendered)
**Test command**: `/opt/hatch/bin/image-search "<object>" --max-results 5` per object (apple, ball, cat, dog, banana, fish, bird, cow, horse, moon, flower, boat, egg, mother and baby, father and toddler, etc.)
**Sample output**: structured results with `media_url` / `thumbnail_cdn_url` / `page_url` per the image-search skill
**Processing**: per object, prefer a simple HTTPS `media_url`; preflight with `curl -fsSLI -A 'Mozilla/5.0' -H 'Referer: <other https origin>'`, download one candidate at a time, accept only 2xx image bytes (PNG/JPEG/WEBP, never AVIF), verify with `gm identify` (long edge ≥ ~800px for card use), and visually check a contact sheet so each photo depicts the actual object. On failure the card renders a clean letter/word-only state — no substitute or generated stand-in for a real object.

## Long-term data behavior
- **Refresh policy**: none — all learning content and audio are fixed at build time; no external data is fetched at open and no schedule is installed.
- **Growth**: one `progress` table; one row per (child, item) the child has practiced, updated in place — bounded by the fixed content set (~100 items × 2 children).
- **Ordering**: content order is the fixed pedagogical order (A–Z, Bengali vowel then consonant order, first-words grouped by theme); progress lists order by last practiced.
- **Time semantics**: `practiced_at` is a server creation/update instant rendered viewer-local; no event dates are involved.

## Rejected approaches
- **Tried**: browser `speechSynthesis` for pronunciation
  **Why rejected**: the spoken-audio playbook requires fixed build-time text to be pre-recorded with the bundled speech tool; device voices are unreliable for Bengali in a webview.
- **Tried**: generated illustrations for the word objects
  **Why rejected**: the objects are real things (apple, cat, cow) a toddler must recognize in real life; the image guidance requires real photos for real things, sourced via image search and stored as owned bytes.
