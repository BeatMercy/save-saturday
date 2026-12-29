# Design Decision Log

| Date | Scope | Decision | Status | Rationale |
|---|---|---|---|---|
| 2026-12-17 | 嘉潼 identity | Retire white-deer/deer-antler theme from this character | Rejected legacy | Character appearance changed; old skill art was not updated. |
| 2026-12-17 | 嘉潼 skills | Explore emerald crystal barriers and butterfly-shaped refraction | Experimental | Align skills with current emerald accessory without freezing design. |
| 2026-12-17 | Asset governance | Mark provisional assets experimental and retain revision history | Active process | Art and gameplay likely to change repeatedly. |
| 2026-12-28 | Town and combat art | Quieter foreground, muted scenery and original character colors | Experimental v0.7 | Separate silhouettes from shop doors, paving and the horizon. |
| 2026-12-28 | Progression | Replace the flat ten-wave start with five to ten waves and 30 enemies across ten numbered stages | Experimental v0.7 | Ease into longer battles and review three enemy types per stage. |
| 2026-12-28 | Crew and town | At most three members. Leader at 140% base and members at 70%. Optional training in town. | Experimental v0.7 | Favor the chosen leader and keep post-battle shopping optional. |
| 2026-12-28 | Encounters | Stagger units in depth and move waves in from outside the right edge. Use 35 and 42 logical pixel sizes. | Experimental v0.8 | Improve readability and allow overlap. |
| 2026-12-28 | Navigation | Hold results for a player choice, walk independently and gather before editing the party in town. | Experimental v0.8 | Keep travel, battle and party management under player control. |
| 2026-12-28 | 嘉潼 | Replace the two gameplay atlases and use the official display name. Add walking frames for every character. | Experimental v0.8 | Align pixel density and poses. |
| 2026-12-28 | 嘉潼 silhouette | Retire the previous squat design. Redraw all 44 frames with a smaller head, longer legs and a trailing ponytail. Match the dialogue portrait. | Experimental v0.9 | Review her movement alongside the unchanged cast. |
| 2026-12-28 | 嘉潼 proportions | Redraw all 44 frames in the same two-head style as her teammates. Keep the full v0.9 alternate and its original PNGs for comparison. | Experimental v0.10 | Align the party on screen and retain the previous design on request. |
| 2026-12-28 | Combat and camera | Replace the v0.8 stagger with one level line. Allow 39 units between allies and 46 between foes, with speeds of 86 and 38 per second. | Experimental v0.11 | Let the party visibly close the gap while keeping all six enemies readable. |
| 2026-12-28 | Formation | Preview the actual lineup on the left and all three enemy types on the right, with the battle button below. Tap a deployed hero to remove them. | Experimental v0.11 | Keep the preview, deployed positions and HUD in the same order. |
| 2026-12-29 | Town | Bake raised paving and occlusion into the street. Render shafts of light, cast shadows and velocity-dependent blur in world space. | Experimental v0.12 | Retain the existing harbor art and keep navigation controls sharp. |
| 2026-12-29 | Party | Track health, shields and defeats individually. Put portraits at the top, blocks at the bottom, and support actions in the pause menu. | Experimental v0.12 | Make each ally's condition visible without obstructing block play. |
| 2026-12-29 | Spells | Recompose existing poses into four character-specific 12-frame actions. Share cached frames between battle, review and export. | Experimental v0.12 | Distinguish movement, silhouettes and effects while preserving hit timing. |
| 2026-12-29 | Engineering | Use ES modules, templates, styles and an independent model test suite. Generate both build targets from the same code. | Active v0.13 | Support development and offline review. |
| 2026-12-29 | 嘉潼 | Restore the pre-ponytail portrait and original motion data. Use an emerald texture and 44 new gameplay frames. Keep the ponytail set in the archive. | Experimental v0.13 | Restore the requested silhouette while preserving the earlier option. |
| 2026-12-29 | Formation | Choose the captain independently of the front rank. Only the captain's defeat triggers temporary succession. | Active v0.13 | Party order controls position and targeting. |
| 2026-12-29 | Interface | Draw the battle HUD over the full scene. Use outlines, transparent slots and unfilled menus. | Active v0.13 | Keep the landscape visible above and below the combat line. |
| 2026-12-29 | 嘉潼 Live2D | Build from her native emerald portrait and matching expression drawings. Preserve the folded-hands composition and use independent eyelids and braid tips. | Experimental v0.14 | Restore fine detail at home and in dialogue. Preserve the old rig as a reference. |

When a proposal is replaced, append a new row and update PROJECT_STATE.md rather than rewriting history.
