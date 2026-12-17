# Save Saturday — Current Project State

Status: EXPERIMENTAL. This file is the current working snapshot, not a final design lock.

## Character: 嘉潼
- Current exploration: white hair, green eyes, black-and-white dress, emerald accessory, jade butterfly motif.
- Character-specific exclusion: do not reuse the discarded white-deer, deer-antler, or deer-spirit visual identity in 嘉潼's skills, effects, or illustrations.
- Candidate skills (NOT finalized): 晶幕回廊, 镜面共鸣, 翡翠蝶舞.
- Skill art, values, effects, and naming may be replaced after review.

## Combat
- Working direction: character-owned block matching, block-triggered skills, normal attacks only without block consumption, continuous enemy waves without repeated left-side re-entry.
- All implementations remain subject to playtest and iteration.

## Source-of-truth policy
Read this file and docs/AI_RULES.md before extending characters or skills. Check repository assets and code for the current implementation; do not treat older chat outputs as authoritative.

## SAR card exploration
- 希娜 · 星夜来信 (SSR), v0.1, experimental / pending review. Existing character art unchanged; reward reveal is a presentation-only preview, no economy or final rarity rules.
- Reusable Canvas renderer and editor: `src/sar-card.js`, `sar-cards/index.html`. Standard LangCore v1 card and manifest are archived; see `sar-cards/README.md` for limitations.
