# AK's Arcade 2.0 — teacher operation

## New competition
The live site is unchanged until this branch is merged. On first load after deployment, the old device top ten in `ak-spanish-arcade-v1` is migrated to `ak-spanish-arcade-v2`. The old key is not deleted. Unlock progress and device seasonal records are reset, but the lifetime table survives. Students must earn 30 different correct answers across at least 3 of the existing game types. Existing score slips do not represent the new season.

The three boards are separate: lifetime device top ten, seasonal device best per initials (top ten), and teacher-published class records. Any positive unlocked run can generate a season-tagged score slip regardless of lifetime ranking.

## Teacher controls
Only people with repository write access can change the published configuration. In `arcade-season.js`, set the season ID, label, enabledUnits (0, 1, 2 initially) and enabledTopics (null or a list of tags from the curriculum bank). Keep at least one A1 topic enabled; allow enough questions for meaningful variety. Classroom controls apply to the new classroom bank, not the legacy A2–C2 extension. The unit field is classroom grouping; sourceUnit and review distinguish material taught out of textbook order.

To start another contest, use the optional local rollover helper below, review the diff, and publish the config plus matching class JSON together. Never clear browser storage or reset the lifetime key. Increment the season ID and cache-bust script URLs in arcade.html, games.html and freeplay.html as part of the same release. Students should reload all arcade tabs; old open tabs may still run old code. To change only the question bank, keep the season ID and increment bankVersion and the relevant JS version query strings; do not reset records.

## Private archive
The repository is public. **Do not commit private archive files or teacher credentials.** Download/save the existing arcade-class-highscores.json outside the repository before clearing its scores. Use private school storage for archived class boards. The previous board was already publicly visible and may remain in Git history; resetting the current board cannot make past public records private. The helper creates a local private-path archive (not a cloud archive).

`node tools/arcade-season-rollover.mjs 2027-01-15 "January competition" /absolute/private/archive/folder`

Run from the repository root on the teacher's computer with Node.js installed; review the changes before committing.

## Question bank 2.0.0
294 newly authored curriculum questions: 264 A1 and 30 A2 classroom challenge variants. Sources used for topic alignment: the Unit 0 greetings lesson, Unit 1 vocabulary/verb sheet, Unit 2 languages teaching presentation, languages worksheet/homework, classroom-activities worksheet, and curriculum audit. These are newly written game questions, not a verbatim reuse of assessment questions. The legacy A1 pool is retained in source but replaced in the opening stage; the existing A2–C2 extension remains. Legacy extension topics are heuristic, not official textbook unit mappings. The original 3 lives, time pressure, scoring and 0.3% progression are retained.

Stable IDs, bank version, normalized prompt deduplication, no repeats within each level deck until it cycles, a 30-question recent-history cooldown where possible, unseen/underused priority, topic balancing, and a 2,000-entry local history reduce repetitions. When the eligible pool is small, the cooldown relaxes rather than stopping play.

## Limitations and release checks
GitHub Pages is static. No student accounts, secure teacher login, cross-device personal best synchronization, server-authoritative scores or tamper-proof unlocks are possible in this architecture. Browser inspection can reveal answers and modify storage. The score slip is not cryptographic proof; keep existing supervised replay and teacher review rules. A school-hosted backend would be needed for secure student identity and independent competition enforcement. Local storage disabled/cleared or a different device loses local records. No private records are uploaded by this change.

Before merging, test on student desktop and mobile browsers, including legacy browser data, fresh profiles, 29/30 correct answers across three modes, score slips, current published season, and all 9 games. Review classroom questions with the teacher and spot-check the legacy extension; it is not a certified CEFR assessment.
