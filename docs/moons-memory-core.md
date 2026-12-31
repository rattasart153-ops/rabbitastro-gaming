# Moon's Memory Core

## Purpose
Moon's Memory Core is a separate, versioned persistence layer for experiences shared by Moona and the player. It stores contextual memories and interpretations; it does not award morality, affinity, personality, or identity scores and does not mutate gameplay stats.

## Memory types
- **significant** — high-impact experiences that may challenge a belief or change a point of view.
- **relationship** — shared experiences with a character, including trust, tension, and witnessed interactions.
- **pattern** — a tentative observation created only after at least three matching experiences across at least two scenes. It is not a personality label.
- **ambient** — low-intensity moments and ordinary travel experiences.

The app classifies a new experience as significant when multiple impact signals are present, relationship for character encounters, and ambient otherwise. Pattern memories are derived only after repeated evidence.

## Record shape
Each record contains:
- `id`, `eventKey`, `type`
- `relatedCharacters`, `relatedEvents`
- `context`: run, scene, chapter, location, mood, perception, event title/kind, choice, and action
- `emotionalSignificance` (internal 0–5 signal, not a player-facing score)
- `previousInterpretation`, `currentInterpretation`, `relatedMemoryIds`
- `perspectives.moona` and `perspectives.player` to keep the two participants' viewpoints separate
- `identityImpact.moona` and `identityImpact.player` as tentative themes/notes, never automatic identity mutations
- `relationshipImpact`, `behaviorPattern`, `status`, `createdAt`, `lastUpdated`

## Complete choice history
- Every confirmed, unlocked player choice is appended to a separate ledger under `moona_astrologer_rpg_moon_memory_core_v1_choice_history_v1`.
- The ledger records a unique sequence number, run ID, step, scene, chapter/location, option index, choice label/action, effects, and timestamp.
- Re-selecting the same option is a new entry. No age-based or count-based pruning is applied to this ledger; starting a new run does not clear it.
- Existing `episodeAnalyses` in the currently saved game are imported once as legacy choice entries. Earlier runs that were already erased and were never stored elsewhere cannot be reconstructed.
- The ledger is separate from the categorized memory records, which retain their existing bounded retention policy.
- Storage uses browser Local Storage. The application warns if the browser refuses a write (for example, when its storage quota is exhausted); an unlimited number of records cannot be guaranteed beyond the browser's physical storage quota.

## Flow
1. Gameplay applies its existing choice effects and creates the existing episode analysis.
2. The core receives the scene, selected choice, and episode analysis as an experience record.
3. It selects a memory type and links up to five related memories by shared character or scene.
4. When a related interpretation differs, the new record stores the prior interpretation and is marked `reinterpreted`.
5. Repeated behavior-pattern evidence can create a separate tentative pattern memory.
6. No memory writes to Wisdom, Empathy, Courage, Self-Awareness, relationship values, or story dialogue.

## Persistence and compatibility
- Core data is stored under `moona_astrologer_rpg_moon_memory_core_v1`.
- Existing game save key `moona_astrologer_rpg_v1`, legacy Moon's Memory key, and Lost Memory key remain unchanged.
- Existing direct and witness memories are imported once into the new core. Legacy stores remain intact and continue to serve their existing dialogue/quest logic.
- Starting a new run does not clear the core. Each record carries a run ID.
- Corrupt core JSON is copied to a backup key before the next successful write.
- Event keys prevent duplicate records from repeated processing.

## Verification
Run:
```sh
node --test tests/moon-memory-core.test.js
node --check js/moon-memory-core.js
node --check js/app.js
```
