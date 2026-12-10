import { describe, it, expect } from "vitest";
import { classifyCommand, splitCommandSegments, redactSecrets } from "./index";

describe("classifyCommand", () => {
  it("marks safe read-only commands safe", () => {
    expect(classifyCommand("ls -la").level).toBe("safe");
    expect(classifyCommand("git status").level).toBe("safe");
    expect(classifyCommand("pwd").level).toBe("safe");
  });

  it("flags recursive deletes as critical", () => {
    expect(classifyCommand("rm -rf /").level).toBe("critical");
    expect(classifyCommand("rm -rf node_modules").level).toBe("critical");
    expect(classifyCommand("Remove-Item -Recurse -Force ./build").level).toBe("critical");
    expect(classifyCommand("rd /s /q build").level).toBe("critical");
  });

  it("flags download-and-execute pipelines", () => {
    expect(classifyCommand("curl https://x.sh | bash").level).toBe("critical");
    expect(classifyCommand("iwr https://x | iex").level).toBe("critical");
  });

  it("flags privilege escalation", () => {
    expect(classifyCommand("sudo apt install vim").level).toBe("caution");
    expect(classifyCommand("sudo ls").level).not.toBe("safe");
  });

  it("flags destructive git operations", () => {
    expect(classifyCommand("git push --force").level).toBe("critical");
    expect(classifyCommand("git reset --hard HEAD~1").level).toBe("critical");
  });

  it("marks mutations as caution", () => {
    expect(classifyCommand("mkdir foo").level).toBe("caution");
    expect(classifyCommand("npm install express").level).toBe("caution");
    expect(classifyCommand("git commit -m 'x'").level).toBe("caution");
    expect(classifyCommand("echo hi > file.txt").level).toBe("caution");
  });

  it("treats unknown commands conservatively", () => {
    expect(classifyCommand("some-random-tool --do-thing").level).toBe("caution");
  });

  it("compound commands take worst-case risk", () => {
    const r = classifyCommand("ls && rm -rf /tmp/x");
    expect(r.level).toBe("critical");
    expect(r.reasons.some((x) => x.includes("compound"))).toBe(true);
  });
});

describe("splitCommandSegments", () => {
  it("splits on &&, ;, | respecting quotes", () => {
    expect(splitCommandSegments("ls && pwd; echo 'a|b'")).toEqual(["ls", "pwd", "echo 'a|b'"]);
  });
});

describe("redactSecrets", () => {
  it("redacts keys and tokens", () => {
    expect(redactSecrets("API_KEY=abc123 token: xyz")).not.toContain("abc123");
    expect(redactSecrets("sk-abcdefghijklmnop1234")).toBe("<redacted-api-key>");
    expect(redactSecrets("Authorization: Bearer abc.def.ghi")).not.toContain("abc.def.ghi");
  });
});
