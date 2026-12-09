"use strict";
// Edit through teacher-authorized repository access. No secrets in this public file.
// Increment season for each new contest; clear class JSON scores with same season.
// Increment bankVersion for changes to the question bank (not for competition resets).
const ArcadeSeason = Object.freeze({
  id:"2026-12-09", label:"December 2026 · New competition",
  bankVersion:"2.0.0", enabledUnits:Object.freeze([0,1,2]),
  enabledTopics:null, // null = all topics; otherwise list topic IDs from curriculum bank
  cooldown:30, historyLimit:2000
});
