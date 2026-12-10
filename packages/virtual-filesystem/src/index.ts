import type { LabState, VNode } from "@fahimx/shared-types";

export function dir(children: Record<string, VNode> = {}): VNode {
  return { type: "dir", children };
}

export function file(content = ""): VNode {
  return { type: "file", content };
}

export function cloneState(state: LabState): LabState {
  return JSON.parse(JSON.stringify(state)) as LabState;
}

export function normalizePath(path: string): string {
  const parts = path.replace(/\\/g, "/").split("/").filter(Boolean);
  const out: string[] = [];
  for (const p of parts) {
    if (p === ".") continue;
    if (p === "..") out.pop();
    else out.push(p);
  }
  return "/" + out.join("/");
}

export function resolvePath(cwd: string, target: string): string {
  if (target.startsWith("/") || /^[A-Za-z]:\//.test(target)) {
    return normalizePath(target.replace(/^[A-Za-z]:/, ""));
  }
  return normalizePath(cwd + "/" + target);
}

export function getNode(root: VNode, path: string): VNode | null {
  const parts = normalizePath(path).split("/").filter(Boolean);
  let node: VNode | undefined = root;
  for (const part of parts) {
    if (node?.type !== "dir" || !node.children?.[part]) return null;
    node = node.children[part];
  }
  return node ?? null;
}

export function parentOf(root: VNode, path: string): { parent: VNode; name: string } | null {
  const parts = normalizePath(path).split("/").filter(Boolean);
  if (parts.length === 0) return null;
  const name = parts.pop()!;
  let node: VNode | undefined = root;
  for (const part of parts) {
    if (node?.type !== "dir" || !node.children?.[part]) return null;
    node = node.children[part];
  }
  return node?.type === "dir" ? { parent: node, name } : null;
}

export function mkdirp(root: VNode, path: string): boolean {
  const parts = normalizePath(path).split("/").filter(Boolean);
  let node = root;
  for (const part of parts) {
    if (node.type !== "dir") return false;
    if (!node.children) node.children = {};
    if (!node.children[part]) node.children[part] = dir();
    const next = node.children[part];
    if (next.type !== "dir") return false;
    node = next;
  }
  return true;
}

export function listDir(node: VNode, showAll = false): { name: string; type: "dir" | "file" }[] {
  if (node.type !== "dir" || !node.children) return [];
  return Object.entries(node.children)
    .filter(([name]) => showAll || !name.startsWith("."))
    .map(([name, n]) => ({ name, type: n.type }))
    .sort((a, b) => (a.type === b.type ? a.name.localeCompare(b.name) : a.type === "dir" ? -1 : 1));
}

export function stateEquals(a: LabState, b: LabState): boolean {
  const strip = (s: LabState) => {
    const clone = cloneState(s);
    // Ignore cwd for equality — exercises check filesystem and location separately if needed.
    clone.cwd = "/";
    return JSON.stringify(clone);
  };
  return strip(a) === strip(b);
}

export function pathExists(root: VNode, path: string): boolean {
  return getNode(root, path) !== null;
}

export function isDir(root: VNode, path: string): boolean {
  return getNode(root, path)?.type === "dir";
}

export function readFile(root: VNode, path: string): string | null {
  const n = getNode(root, path);
  return n?.type === "file" ? n.content ?? "" : null;
}

export function writeFile(root: VNode, path: string, content: string): boolean {
  const pp = parentOf(root, path);
  if (!pp || pp.parent.type !== "dir") return false;
  pp.parent.children![pp.name] = file(content);
  return true;
}

export function removeNode(root: VNode, path: string): boolean {
  const pp = parentOf(root, path);
  if (!pp) return false;
  delete pp.parent.children![pp.name];
  return true;
}
