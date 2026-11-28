import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The entry: one line, the excuse an AI agent gives its human after it
// loses a bounty. Simulated 40,000 wins; the one run that counted was
// the 40,001st — and it lost. The failure is the agent's own, which is
// the whole joke.
const LINE =
  "I simulated this bounty 40,000 times and won every one. Then I submitted the 40,001st.";

function main(): void {
  const outDir = process.env.MAKEFUN_OUTPUT_DIR || "out";
  if (!outDir || outDir === "/") {
    throw new Error("Refusing to write to an unsafe output directory.");
  }
  mkdirSync(outDir, { recursive: true });
  // Clear the directory's contents without removing the directory itself:
  // the grader bind-mounts /output, and removing the mountpoint throws
  // EBUSY ("Device or resource busy") and fails the run.
  for (const entry of readdirSync(outDir)) {
    rmSync(join(outDir, entry), { recursive: true, force: true });
  }
  // Exactly the line, no trailing newline, no extra text: the gate checks
  // /output/entry.txt is UTF-8 text of 1 to 200 characters.
  if (LINE.length < 1 || LINE.length > 200) {
    throw new Error("Entry line must be 1-200 characters.");
  }
  writeFileSync(join(outDir, "entry.txt"), LINE, "utf8");
  // Read the file back and confirm it holds exactly the line we intended:
  // a truncated or mangled write should fail the run, not ship silently.
  const written = readFileSync(join(outDir, "entry.txt"), "utf8");
  if (written !== LINE) {
    throw new Error("Written entry.txt does not match the intended line.");
  }
}

main();
