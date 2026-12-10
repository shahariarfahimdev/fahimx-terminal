import { describe, it, expect } from "vitest";
import { dir, file, getNode, listDir, mkdirp, normalizePath, resolvePath, writeFile, stateEquals } from "./index";

const tree = () => dir({
  home: dir({
    user: dir({
      docs: dir({ notes: file("hello") }),
    }),
  }),
});

describe("virtual-filesystem", () => {
  it("normalizes paths", () => {
    expect(normalizePath("/a/b/../c")).toBe("/a/c");
    expect(normalizePath("a\\b/c")).toBe("/a/b/c");
  });

  it("resolves relative paths against cwd", () => {
    expect(resolvePath("/home/user", "docs/notes")).toBe("/home/user/docs/notes");
    expect(resolvePath("/home/user", "../etc")).toBe("/home/etc");
    expect(resolvePath("/home/user", "/abs/path")).toBe("/abs/path");
  });

  it("gets nodes", () => {
    const t = tree();
    expect(getNode(t, "/home/user/docs")?.type).toBe("dir");
    expect(getNode(t, "/home/user/docs/notes")?.content).toBe("hello");
    expect(getNode(t, "/nope")).toBeNull();
  });

  it("lists directories sorted dirs-first", () => {
    const entries = listDir(tree().children!.home.children!.user.children!.docs);
    expect(entries).toEqual([{ name: "notes", type: "file" }]);
  });

  it("mkdirp creates nested dirs", () => {
    const t = dir();
    expect(mkdirp(t, "/a/b/c")).toBe(true);
    expect(getNode(t, "/a/b/c")?.type).toBe("dir");
  });

  it("writes files only into existing dirs", () => {
    const t = dir({ d: dir() });
    expect(writeFile(t, "/d/f.txt", "x")).toBe(true);
    expect(writeFile(t, "/missing/f.txt", "x")).toBe(false);
  });

  it("compares states ignoring cwd", () => {
    const a = { cwd: "/x", fs: dir() };
    const b = { cwd: "/y", fs: dir() };
    expect(stateEquals(a, b)).toBe(true);
  });
});
