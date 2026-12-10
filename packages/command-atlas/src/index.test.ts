import { describe, it, expect } from "vitest";
import { searchCommands, getCommand, relatedCommands, COMMANDS } from "./index";

describe("command-atlas", () => {
  it("has a solid initial library", () => {
    expect(COMMANDS.length).toBeGreaterThanOrEqual(45);
  });

  it("finds commands by name", () => {
    const r = searchCommands("git push");
    expect(r[0]?.name).toBe("git push");
  });

  it("finds commands by purpose keywords", () => {
    const r = searchCommands("list files hidden");
    expect(r.some((c) => c.name === "ls" || c.name === "Get-ChildItem")).toBe(true);
  });

  it("tolerates typos via fuzzy matching", () => {
    const r = searchCommands("gti status");
    expect(r.length).toBeGreaterThan(0);
  });

  it("filters by shell", () => {
    const r = searchCommands("", { shell: "powershell" });
    expect(r.every((c) => c.shells.includes("powershell"))).toBe(true);
  });

  it("filters by category and difficulty", () => {
    const r = searchCommands("", { category: "git", difficulty: "beginner" });
    expect(r.every((c) => c.category === "git" && c.difficulty === "beginner")).toBe(true);
  });

  it("returns empty for gibberish", () => {
    expect(searchCommands("zzzzqqqxxx")).toEqual([]);
  });

  it("looks up by alias", () => {
    expect(getCommand("gci")?.id).toBe("ps-get-childitem");
    expect(getCommand("ls")?.id).toBe("bash-ls");
  });

  it("finds related commands", () => {
    const ls = getCommand("ls")!;
    const rel = relatedCommands(ls);
    expect(rel.length).toBeGreaterThan(0);
    expect(rel.every((c) => c.id !== ls.id)).toBe(true);
  });
});
