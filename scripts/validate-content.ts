/**
 * Content validation — verifies course/command data integrity.
 * Run: npx tsx scripts/validate-content.ts
 */
import { COMMANDS, COMMAND_CATEGORIES } from "../packages/command-atlas/src/index";
import { courses } from "../packages/command-academy/src/courses";

let errors = 0;
const err = (msg: string) => { console.error("✗ " + msg); errors++; };
const ok = (msg: string) => console.log("✓ " + msg);

// --- Commands ---
const ids = new Set<string>();
const names = new Set<string>();
for (const c of COMMANDS) {
  if (!c.id || !c.name || !c.purpose || !c.syntax) err(`command missing required field: ${c.id ?? c.name}`);
  if (ids.has(c.id)) err(`duplicate command id: ${c.id}`);
  ids.add(c.id);
  names.add(c.name.toLowerCase());
  if (!COMMAND_CATEGORIES.includes(c.category)) err(`${c.id}: bad category ${c.category}`);
  if (!["beginner", "intermediate", "advanced"].includes(c.difficulty)) err(`${c.id}: bad difficulty`);
  if (!["safe", "caution", "destructive", "critical"].includes(c.risk)) err(`${c.id}: bad risk`);
  if (!c.examples?.length) err(`${c.id}: no examples`);
  if (!c.lastReviewed) err(`${c.id}: missing lastReviewed`);
  for (const r of c.related ?? []) {
    if (!COMMANDS.some((x) => x.id === r || x.name === r)) err(`${c.id}: related '${r}' does not exist`);
  }
}
ok(`${COMMANDS.length} commands checked`);

// --- Courses ---
for (const course of courses) {
  if (!course.id || !course.title || !course.lessons?.length) err(`course missing fields: ${course.id}`);
  const lessonIds = new Set<string>();
  for (const l of course.lessons) {
    if (lessonIds.has(l.id)) err(`duplicate lesson id ${l.id} in ${course.id}`);
    lessonIds.add(l.id);
    if (!l.sections?.length && !l.exercises?.length) err(`lesson ${l.id} has no content`);
    for (const ex of l.exercises ?? []) {
      if (ex.kind === "sandbox" && !ex.labId && !ex.acceptCommands && !ex.targetState) {
        err(`exercise ${ex.id} has no validator`);
      }
      if (ex.kind === "quiz" && (ex.options == null || ex.correctIndex == null)) {
        err(`quiz exercise ${ex.id} missing options/answer`);
      }
      if (ex.kind === "quiz" && ex.correctIndex != null && (ex.correctIndex < 0 || ex.correctIndex >= (ex.options?.length ?? 0))) {
        err(`quiz exercise ${ex.id} correctIndex out of range`);
      }
    }
  }
}
ok(`${courses.length} courses checked`);

if (errors > 0) {
  console.error(`\n${errors} content error(s) found.`);
  process.exit(1);
}
console.log("\nAll content valid.");
