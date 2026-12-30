# Save Saturday — Current Project State

Status: EXPERIMENTAL. This file is the current working snapshot, not a final design lock.

## v0.14 local review, 2026-12-29

[嘉潼's new Live2D model](../art/live2d/README.md) uses her 1024 × 1536 emerald portrait at native scale with a 2048 × 2048 lossless atlas. The title screen, dialogue and gallery use the same rig. The gallery has a close-up and a matching still-image view. The first playable title screen from commit `3ab6c72f` was the visual reference. The screenshot `01-home.png` is ignored by the repository and was unavailable. The older model, proxy textures and motions are retained. All gameplay, ranks and pixel animations follow v0.13. This is a local review build.

## v0.13, 2026-12-29

See the [current gameplay notes](World-and-Battle-v0.13.md) and [engineering guide](../README.md). The captain can occupy any position. The preview, town assembly, deployment and HUD reflect saved party order. Changing captain affects block priority. HUD backgrounds are transparent. A full-height canvas keeps the bridge above the block row.

[嘉潼](../art/jiatong/README.md) uses the original portrait, moc3 and motions with an emerald texture and new pixel animations. The [ponytail version](../art/archive/ponytail-v0.12/README.md) is archived. These notes supersede the earlier captain, portrait and Live2D entries.

## v0.12 local review, 2026-12-29

The [street and battle update](World-and-Battle-v0.12.md) adds raised stones, layered light, contact shadows and motion-dependent camera sampling to the harbor. The top strip tracks health, shields and KOs for each deployed character. The block row is the only bottom control. Pause to use items and manage auto play. Four new [cast tracks](../art/casts/README.md) reuse existing poses and share frames between the gallery and combat. Each member currently receives the full base health value. Enemy targeting and balance remain provisional.

## v0.11 local review, 2026-12-28

The [formation and pursuit update](World-and-Battle-v0.11.md) places the selected squad opposite the stage's enemy types. Tap any party member in the preview to remove them. Slot 1 is the captain at the front. The battle HUD follows the same left-to-right order. Both sides share one baseline with room for attack poses. Allies advance at 86 world units per second and enemies approach at 38. The camera frames each wave and lets the party chase the remaining enemies to the right. These are trial values. Assets and prior alternates remain unchanged.

## v0.10 local review, 2026-12-28

The current [嘉潼 sprite set](../art/archive/ponytail-v0.12/README.md) uses the two-head proportions of the other three party members and their 86-pixel idle height. All 44 frames are new. The v0.9 sprite set is a retained alternate, accessible in the comparison viewer. The dialogue portrait and gameplay rules are unchanged. This revision is pending visual review.

## v0.9 retained alternate, 2026-12-28

The v0.9 alternate uses a low ponytail, narrow waist, split high-low hem and taller head-to-body proportions. The previous round silhouette is retired. The new look is pending review. See [the asset register](../art/archive/slim/README.md) for the 44 frames, matching Canvas portrait and archived art. The gallery now shows gameplay art directly. The other three heroines and combat rules are unchanged.

## v0.8 gameplay baseline, 2026-12-28

The game displays 嘉潼 and keeps the resource identifier jiatong. New action and motion sheets take the place of the old gameplay frames. All four heroines have dedicated walking frames for roaming. The original low-saturation harbor and battle backgrounds remain in use. Combat uses overlapping formations, arrivals from the right, 35 and 42 unit draw sizes, and explicit post-battle choices. Party members move independently of the camera until the player requests assembly. See [the current playtest notes](World-and-Battle-v0.8.md).

The 1.4× captain rate and individual training values remain trial settings. The portrait uses the existing Canvas renderer. The experimental Live2D material is still archived.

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
