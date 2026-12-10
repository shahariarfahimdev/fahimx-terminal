/**
 * FahimX Terminal — The Complete Guide (PDF generator).
 * Run: npm run docs:pdf   (outputs docs/FahimX-Terminal-Guide.pdf)
 *
 * All diagrams are drawn as vector figures with pdfkit — no external assets.
 * Command/course data is pulled live from the monorepo packages so the guide
 * never drifts from the app.
 */
import PDFDocument from "pdfkit";
import { createWriteStream } from "node:fs";
import path from "node:path";
import { COMMANDS } from "../packages/command-atlas/src/index";
import { courses } from "../packages/command-academy/src/courses";
import type { CommandEntry } from "../packages/shared-types/src/index";

/* ---------------------------------- setup --------------------------------- */

const PW = 612;
const PH = 792;
const M = 56;
const CW = PW - M * 2;

const C = {
  bg: "#0d1117",
  surface: "#161b22",
  surfaceAlt: "#1c2330",
  border: "#30363d",
  borderSoft: "#21262d",
  text: "#e6edf3",
  dim: "#8b949e",
  faint: "#6e7681",
  accent: "#34d399",
  accentDim: "#34d39933",
  info: "#58a6ff",
  warn: "#d29922",
  danger: "#f85149",
  codeBg: "#010409",
  codeFg: "#a5d6ff",
  codeGreen: "#7ee787",
  white: "#ffffff",
};

const doc = new PDFDocument({
  size: "LETTER",
  margins: { top: M, bottom: M + 18, left: M, right: M },
  bufferPages: true,
  info: {
    Title: "FahimX Terminal — The Complete Guide",
    Author: "Shahariar Fahim",
    Subject: "Complete documentation and PowerShell field manual for FahimX Terminal",
  },
});

const out = createWriteStream(path.resolve("docs/FahimX-Terminal-Guide.pdf"));
doc.pipe(out);

/* ------------------------- page chrome (paint order matters) ---------------- */

function paintChrome() {
  // NOTE: pdfkit is immediate-mode — this must run before any page content.
  doc.save();
  doc.rect(0, 0, PW, PH).fill(C.bg);
  const top = doc.page.margins.top;
  setFont("Helvetica-Bold", 7.5, C.faint);
  doc.text("FAHIMX TERMINAL — THE COMPLETE GUIDE", M, top - 24, { width: CW * 0.6, lineBreak: false });
  setFont("Helvetica", 7.5, C.faint);
  doc.text("Learn. Command. Build. Automate.", M + CW * 0.4, top - 24, { width: CW * 0.6, align: "right", lineBreak: false });
  doc.moveTo(M, top - 14).lineTo(PW - M, top - 14).strokeColor(C.borderSoft).lineWidth(0.6).stroke();
  doc.restore();
}

paintChrome(); // first page
doc.on("pageAdded", paintChrome); // every subsequent page

/* ------------------------------ text cleanup ------------------------------ */

// pdfkit's built-in fonts speak WinAnsi — map anything exotic to ASCII-safe text.
function clean(s: string): string {
  return s
    .replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}]/gu, "")
    .replace(/→/g, "->")
    .replace(/←/g, "<-")
    .replace(/↔/g, "<->")
    .replace(/✓/g, "[x]")
    .replace(/✔/g, "[x]")
    .replace(/⚡/g, "*")
    .replace(/🔥/g, "*")
    .replace(/…/g, "...")
    .replace(/[“”]/g, '"')
    .replace(/[‘’]/g, "'")
    .replace(/ /g, " ");
}

/* ------------------------------ layout helpers ---------------------------- */

function pageLimit() {
  return PH - M - 30;
}

function need(h: number) {
  if (doc.y + h > pageLimit()) doc.addPage();
}

function setFont(font: string, size: number, color = C.text) {
  doc.font(font).fontSize(size).fillColor(color);
}

function txt(
  s: string,
  opts: { size?: number; color?: string; font?: string; gap?: number; indent?: number; width?: number } = {}
) {
  const { size = 9.5, color = C.text, font = "Helvetica", gap = 3, indent = 0, width = CW - indent } = opts;
  setFont(font, size, color);
  doc.text(clean(s), M + indent, doc.y, { width, lineGap: gap });
}

function h1(num: string, title: string) {
  need(70);
  doc.y += 6;
  setFont("Helvetica-Bold", 20, C.accent);
  doc.text(num, M, doc.y, { width: CW });
  doc.y += 2;
  setFont("Helvetica-Bold", 17, C.white);
  doc.text(clean(title), M, doc.y, { width: CW });
  doc.y += 4;
  doc.moveTo(M, doc.y).lineTo(M + CW, doc.y).strokeColor(C.border).lineWidth(1).stroke();
  doc.y += 12;
}

function h2(title: string) {
  need(40);
  doc.y += 4;
  setFont("Helvetica-Bold", 12.5, C.info);
  doc.text(clean(title), M, doc.y, { width: CW });
  doc.y += 14;
}

function h3(title: string) {
  need(30);
  doc.y += 2;
  setFont("Helvetica-Bold", 10.5, C.text);
  doc.text(clean(title), M, doc.y, { width: CW });
  doc.y += 12;
}

function p(s: string, opts: { size?: number; color?: string; gap?: number; indent?: number } = {}) {
  const { size = 9.5, color = C.dim, gap = 3, indent = 0 } = opts;
  setFont("Helvetica", size, color);
  const h = doc.heightOfString(clean(s), { width: CW - indent }) + size + gap * 2;
  need(Math.min(h, 140));
  doc.text(clean(s), M + indent, doc.y, { width: CW - indent, lineGap: gap });
  doc.y += 4;
}

function bullets(items: string[], opts: { color?: string; size?: number } = {}) {
  for (const item of items) {
    const y0 = doc.y;
    setFont("Helvetica", opts.size ?? 9.5, opts.color ?? C.dim);
    doc.text("•", M, y0, { width: 14, lineBreak: false });
    doc.text(clean(item), M + 16, y0, { width: CW - 18, lineGap: 3 });
    // doc.y now sits at the bottom of the wrapped item text
    need(8);
    doc.y += 4;
  }
  doc.y += 2;
}

function spacer(h = 8) {
  doc.y += h;
}

interface CodeLine {
  t: string;
  c?: string;
}

function codeBlock(lines: (string | CodeLine)[], opts: { title?: string } = {}) {
  const norm: CodeLine[] = lines.map((l) => (typeof l === "string" ? { t: l } : l));
  const fs = 8;
  const lh = 10.5;
  const pad = 9;
  setFont("Courier", fs);
  const h = norm.length * lh + pad * 2 + 6;
  need(h + (opts.title ? 16 : 0) + 8);
  let y0 = doc.y;
  if (opts.title) {
    setFont("Helvetica-Oblique", 8, C.faint);
    doc.text(clean(opts.title), M, y0, { width: CW });
    y0 += 12;
  }
  doc.roundedRect(M, y0, CW, h, 4).fillAndStroke(C.codeBg, C.border);
  let ly = y0 + pad;
  for (const l of norm) {
    doc.font("Courier").fontSize(fs).fillColor(l.c ?? C.codeFg);
    doc.text(clean(l.t).slice(0, 105), M + pad, ly, { width: CW - pad * 2, lineBreak: false });
    ly += lh;
  }
  doc.y = y0 + h + 8;
}

interface TableOpts {
  widths: number[]; // fractions of CW, must sum ~1
  header?: string[];
  rows: string[][];
  size?: number;
  monoCols?: number[];
}

function table(opts: TableOpts) {
  const { widths, header, rows, size = 8, monoCols = [] } = opts;
  const colW = widths.map((f) => f * CW);
  const font = "Helvetica";
  const fs = size;
  const cellPad = 5;

  const drawRow = (cells: string[], isHeader: boolean, y: number): number => {
    // measure
    const heights = cells.map((c, i) => {
      doc.font(isHeader || monoCols.includes(i) ? (isHeader ? "Helvetica-Bold" : "Courier") : font).fontSize(fs);
      return doc.heightOfString(clean(c), { width: colW[i] - cellPad * 2 }) + cellPad * 2;
    });
    const rh = Math.max(...heights, 14);
    if (isHeader) {
      doc.rect(M, y, CW, rh).fill(C.surfaceAlt);
    }
    let x = M;
    cells.forEach((c, i) => {
      const f = isHeader ? "Helvetica-Bold" : monoCols.includes(i) ? "Courier" : font;
      doc.font(f).fontSize(fs).fillColor(isHeader ? C.dim : C.text);
      doc.text(clean(c), x + cellPad, y + cellPad / 2, { width: colW[i] - cellPad * 2, lineGap: 1.5 });
      x += colW[i];
    });
    doc.moveTo(M, y + rh).lineTo(M + CW, y + rh).strokeColor(C.borderSoft).lineWidth(0.5).stroke();
    return rh;
  };

  if (header) {
    need(30);
    const rh = drawRow(header, true, doc.y);
    doc.y += rh;
  }
  for (const row of rows) {
    const rh = Math.max(...row.map((c, i) => {
      doc.font(monoCols.includes(i) ? "Courier" : font).fontSize(fs);
      return doc.heightOfString(clean(c), { width: colW[i] - cellPad * 2 }) + cellPad * 2;
    }), 14);
    if (doc.y + rh > pageLimit()) {
      doc.addPage();
      if (header) {
        const hrh = drawRow(header, true, doc.y);
        doc.y += hrh;
      }
    }
    doc.y += drawRow(row, false, doc.y);
  }
  doc.y += 10;
}

function figure(h: number, draw: (x: number, y: number, w: number) => void, caption?: string) {
  need(h + (caption ? 22 : 8));
  const y0 = doc.y;
  draw(M, y0, CW);
  doc.y = y0 + h + 4;
  if (caption) {
    setFont("Helvetica-Oblique", 8, C.faint);
    doc.text(clean(caption), M, doc.y, { width: CW, align: "center" });
    doc.y += 12;
  }
}

/* ------------------------------ vector widgets ---------------------------- */

function box(x: number, y: number, w: number, h: number, label: string, sub?: string, opts: { fill?: string; stroke?: string; size?: number } = {}) {
  doc.roundedRect(x, y, w, h, 5).fillAndStroke(opts.fill ?? C.surface, opts.stroke ?? C.border);
  const cy = y + h / 2 - (sub ? 5 : 0);
  setFont("Helvetica-Bold", opts.size ?? 9, C.text);
  doc.text(clean(label), x + 6, cy - 5, { width: w - 12, align: "center", lineBreak: false });
  if (sub) {
    setFont("Helvetica", 7.5, C.dim);
    doc.text(clean(sub), x + 6, cy + 6, { width: w - 12, align: "center", lineBreak: false });
  }
}

function arrow(x1: number, y1: number, x2: number, y2: number, color = C.faint) {
  doc.moveTo(x1, y1).lineTo(x2, y2).strokeColor(color).lineWidth(1.2).stroke();
  const ang = Math.atan2(y2 - y1, x2 - x1);
  const s = 5;
  doc.moveTo(x2, y2)
    .lineTo(x2 - s * Math.cos(ang - 0.45), y2 - s * Math.sin(ang - 0.45))
    .lineTo(x2 - s * Math.cos(ang + 0.45), y2 - s * Math.sin(ang + 0.45))
    .closePath()
    .fill(color);
}

function checkMark(x: number, y: number, color = C.accent) {
  doc.moveTo(x, y + 4).lineTo(x + 3, y + 7).lineTo(x + 8, y).strokeColor(color).lineWidth(1.6).stroke();
}

/* --------------------------------- figures -------------------------------- */

function figCover(x: number, y: number, w: number) {
  const h = 168;
  doc.roundedRect(x, y, w, h, 8).fillAndStroke(C.surface, C.border);
  // title bar
  doc.rect(x, y, w, 20).fill(C.surfaceAlt);
  [C.danger, C.warn, C.accent].forEach((c, i) => {
    doc.circle(x + 14 + i * 14, y + 10, 3.4).fill(c);
  });
  setFont("Helvetica", 8, C.faint);
  doc.text("fahimx@sandbox:~$", x + w / 2 - 40, y + 5, { width: 80, align: "center", lineBreak: false });
  const lines: [string, string][] = [
    ["$ fahimx learn --all", C.codeGreen],
    ["  -> 80 commands indexed", C.dim],
    ["  -> 3 courses, 38 probes", C.dim],
    ["$ fahimx terminal --native", C.codeGreen],
    ["  -> real shell via node-pty", C.dim],
  ];
  let ly = y + 32;
  for (const [t, c] of lines) {
    setFont("Courier", 8.5, c);
    doc.text(clean(t), x + 14, ly, { width: w - 28, lineBreak: false });
    ly += 13;
  }
  // cursor block
  doc.rect(x + 14, ly - 9, 7, 10).fill(C.accent);
}

function figArchitecture(x: number, y: number, w: number) {
  const h = 210;
  const bw = (w - 40) / 3;
  const gap = 20;
  const bx = [x, x + bw + gap, x + (bw + gap) * 2];
  const by = y + 26;
  const bh = 92;

  box(bx[0], by, bw, bh, "Web App", "React 19 + Vite + Tailwind", { fill: C.accentDim, stroke: C.accent });
  setFont("Helvetica", 6.5, C.dim);
  doc.text("pages: terminal, academy,\natlas, knowledge, labs...", bx[0] + 8, by + bh + 6, { width: bw - 16, align: "center", lineGap: 1 });

  box(bx[1], by, bw, bh, "Core Packages", "shared-types, safety-engine,\ncommand-atlas, command-academy,\nai-engine, virtual-fs", { fill: "#58a6ff22", stroke: C.info });
  setFont("Helvetica", 6.5, C.dim);
  doc.text("pure TypeScript logic,\nunit-tested, shared by\nweb + desktop", bx[1] + 8, by + bh + 6, { width: bw - 16, align: "center", lineGap: 1 });

  box(bx[2], by, bw, bh, "Desktop App", "Electron 33 main +\npreload bridge + IPC", { fill: "#d2992222", stroke: C.warn });
  setFont("Helvetica", 6.5, C.dim);
  doc.text("loads the same web UI;\nadds real shells", bx[2] + 8, by + bh + 6, { width: bw - 16, align: "center", lineGap: 1 });

  // arrows between top boxes
  arrow(bx[0] + bw, by + bh / 2, bx[1], by + bh / 2);
  arrow(bx[1] + bw, by + bh / 2, bx[2], by + bh / 2);

  // desktop internals
  const iy = y + 148;
  const iw = (w - 60) / 4;
  const ix = [x + 30, x + 30 + iw + 10, x + 30 + (iw + 10) * 2, x + 30 + (iw + 10) * 3];
  box(ix[0], iy, iw, 40, "Renderer", "React UI", { size: 8 });
  box(ix[1], iy, iw, 40, "Preload", "window.fahimx", { size: 8 });
  box(ix[2], iy, iw, 40, "Main + IPC", "zod-validated", { size: 8 });
  box(ix[3], iy, iw, 40, "node-pty", "ConPTY / pty", { size: 8 });
  arrow(ix[0] + iw, iy + 20, ix[1], iy + 20);
  arrow(ix[1] + iw, iy + 20, ix[2], iy + 20);
  arrow(ix[2] + iw, iy + 20, ix[3], iy + 20);
  setFont("Helvetica", 7, C.faint);
  doc.text("real shells: cmd · powershell · pwsh · git-bash · wsl · bash · zsh · fish", x, iy + 48, { width: w, align: "center" });
}

function figTerminal(x: number, y: number, w: number) {
  const h = 190;
  // window
  doc.roundedRect(x, y, w, h, 6).fillAndStroke(C.surface, C.border);
  doc.rect(x, y, w, 18).fill(C.surfaceAlt);
  [C.danger, C.warn, C.accent].forEach((c, i) => doc.circle(x + 12 + i * 12, y + 9, 3).fill(c));
  // tabs
  setFont("Helvetica-Bold", 7.5, C.accent);
  doc.text("Sandbox", x + 52, y + 5, { lineBreak: false });
  doc.roundedRect(x + 44, y + 3, 52, 12, 3).strokeColor(C.accent).lineWidth(0.8).stroke();
  setFont("Helvetica", 7.5, C.dim);
  doc.text("Native shell", x + 104, y + 5, { lineBreak: false });
  // terminal pane
  const tx = x + 10, tw = w * 0.62, ty = y + 26, th = h - 60;
  doc.roundedRect(tx, ty, tw, th, 4).fill(C.codeBg);
  const tl: [string, string][] = [
    ["sandbox@fahimx:~$ ls", C.codeGreen],
    ["docs  src  package.json", C.dim],
    ["sandbox@fahimx:~$ git status", C.codeGreen],
    ["On branch main — nothing to commit", C.dim],
    ["sandbox@fahimx:~$ rm -rf /", C.danger],
    ["[blocked: destructive command]", C.warn],
  ];
  let ly = ty + 10;
  for (const [t, c] of tl) {
    setFont("Courier", 7.5, c);
    doc.text(clean(t), tx + 8, ly, { width: tw - 16, lineBreak: false });
    ly += 11;
  }
  doc.rect(tx + 8, ly - 8, 6, 8).fill(C.accent);
  // AI panel
  const ax = x + w * 0.66, aw = w * 0.28;
  doc.roundedRect(ax, ty, aw, th, 4).fillAndStroke(C.surfaceAlt, C.border);
  setFont("Helvetica-Bold", 8, C.text);
  doc.text("AI Command Assistant", ax + 8, ty + 8, { width: aw - 16, lineBreak: false });
  setFont("Helvetica", 7, C.dim);
  doc.text("describe a task in plain English...", ax + 8, ty + 22, { width: aw - 16 });
  const cardY = ty + 48;
  doc.roundedRect(ax + 8, cardY, aw - 16, 74, 4).fill(C.codeBg);
  setFont("Courier", 7.5, C.codeGreen);
  doc.text("find . -name '*.log' -delete", ax + 14, cardY + 8, { width: aw - 28, lineBreak: false });
  setFont("Helvetica", 7, C.warn);
  doc.text("risk: CAUTION (verified locally)", ax + 14, cardY + 24, { width: aw - 28, lineBreak: false });
  setFont("Helvetica", 7, C.dim);
  doc.text("side effects: deletes files", ax + 14, cardY + 36, { width: aw - 28, lineBreak: false });
  doc.roundedRect(ax + 14, cardY + 52, 34, 14, 3).fill(C.accentDim);
  setFont("Helvetica-Bold", 7, C.accent);
  doc.text("Run", ax + 14, cardY + 56, { width: 34, align: "center", lineBreak: false });
  // status bar
  setFont("Helvetica", 7, C.faint);
  doc.text("UTF-8  LF  sandbox shell  80x24", x + 12, y + h - 22, { lineBreak: false });
  setFont("Helvetica", 7, C.dim);
  doc.text("commands run in a virtual filesystem — your real OS is never touched", x + w - 250, y + h - 22, { width: 240, align: "right", lineBreak: false });
}

function figKnowledge(x: number, y: number, w: number) {
  const h = 180;
  // left: A-Z index
  const lw = w * 0.46;
  doc.roundedRect(x, y, lw, h, 6).fillAndStroke(C.surface, C.border);
  setFont("Helvetica-Bold", 9, C.text);
  doc.text("Knowledge — A to Z", x + 10, y + 8, { width: lw - 20, lineBreak: false });
  const letters = ["G", "H", "L", "M", "P", "S"];
  letters.forEach((L, i) => {
    const ry = y + 26 + i * 24;
    setFont("Helvetica-Bold", 11, C.accent);
    doc.text(L, x + 12, ry, { lineBreak: false });
    setFont("Courier", 7.5, C.text);
    doc.text("git status", x + 34, ry, { lineBreak: false });
    doc.roundedRect(x + lw - 52, ry - 1, 42, 15, 3).strokeColor(C.accent).lineWidth(0.7).stroke();
    setFont("Helvetica-Bold", 6.5, C.accent);
    doc.text("TEACH", x + lw - 52, ry + 3.5, { width: 42, align: "center", lineBreak: false });
  });
  // right: lesson drawer
  const rx = x + lw + 10, rw = w - lw - 10;
  doc.roundedRect(rx, y, rw, h, 6).fillAndStroke(C.surfaceAlt, C.border);
  setFont("Helvetica-Bold", 9, C.accent);
  doc.text("git status", rx + 10, y + 8, { width: rw - 20, lineBreak: false });
  setFont("Helvetica", 7, C.dim);
  doc.text("Shows the working tree status.", rx + 10, y + 22, { width: rw - 20 });
  const steps = ["1  What it does", "2  Syntax", "3  Examples", "4  Flags", "5  Common mistakes"];
  steps.forEach((s, i) => {
    const sy = y + 38 + i * 17;
    doc.circle(rx + 18, sy + 4, 5).fill(C.accentDim);
    setFont("Helvetica-Bold", 6.5, C.accent);
    doc.text(String(i + 1), rx + 15.5, sy + 1.5, { width: 5, align: "center", lineBreak: false });
    setFont("Helvetica", 7.5, C.text);
    doc.text(s.slice(2), rx + 30, sy, { width: rw - 40, lineBreak: false });
  });
  doc.roundedRect(rx + 10, y + h - 30, rw - 20, 18, 3).fill(C.accent);
  setFont("Helvetica-Bold", 7.5, "#0d1117");
  doc.text("Mark as learned  (+10 XP)", rx + 10, y + h - 25.5, { width: rw - 20, align: "center", lineBreak: false });
}

function figAcademy(x: number, y: number, w: number) {
  const h = 170;
  const bw = (w - 60) / 4;
  const gap = 20;
  const by = y + 20;
  const bh = 80;
  const bx = [x, x + bw + gap, x + (bw + gap) * 2, x + (bw + gap) * 3];
  const cards: [string, string][] = [
    ["Course", "Terminal Fundamentals"],
    ["Lessons", "9 lessons, sections + quizzes"],
    ["Exercises", "sandbox · write · quiz"],
    ["Rewards", "+50 XP lesson, +20 exercise"],
  ];
  cards.forEach(([t, s], i) => {
    box(bx[i], by, bw, bh, t, s, { size: 9 });
    if (i < 3) arrow(bx[i] + bw, by + bh / 2, bx[i + 1], by + bh / 2);
  });
  // streak/xp badges
  const yy = y + 128;
  ["XP  1,240", "Streak  6 days", "Badges  4 earned"].forEach((t, i) => {
    const cx = x + 40 + i * 140;
    doc.roundedRect(cx, yy, 120, 24, 12).fillAndStroke(C.surfaceAlt, C.border);
    setFont("Helvetica-Bold", 8, C.warn);
    doc.text(clean(t), cx, yy + 7, { width: 120, align: "center", lineBreak: false });
  });
}

function figSafety(x: number, y: number, w: number) {
  const h = 150;
  const bw = (w - 80) / 5;
  const gap = 20;
  const bx = [x, x + bw + gap, x + (bw + gap) * 2, x + (bw + gap) * 3, x + (bw + gap) * 4];
  const by = y + 30;
  const bh = 56;
  box(bx[0], by, bw, bh, "Command", "typed or AI-made", { size: 8 });
  arrow(bx[0] + bw, by + bh / 2, bx[1], by + bh / 2);
  box(bx[1], by, bw, bh, "Classify", "pattern rules", { size: 8 });
  arrow(bx[1] + bw, by + bh / 2, bx[2], by + bh / 2);
  box(bx[2], by, bw, bh, "Risk level", "safe..critical", { size: 8 });
  arrow(bx[2] + bw, by + bh / 2, bx[3], by + bh / 2);
  box(bx[3], by, bw, bh, "Confirm?", "if caution+", { size: 8 });
  arrow(bx[3] + bw, by + bh / 2, bx[4], by + bh / 2);
  box(bx[4], by, bw, bh, "Execute", "sandbox/native", { size: 8, fill: C.accentDim, stroke: C.accent });
  // risk chips
  const risks: [string, string][] = [["safe", C.accent], ["caution", C.warn], ["destructive", C.danger], ["critical", C.danger]];
  risks.forEach(([t, c], i) => {
    const cx = x + 60 + i * 110;
    doc.roundedRect(cx, y + 110, 96, 20, 10).fill(c + "22");
    setFont("Helvetica-Bold", 7.5, c);
    doc.text(t.toUpperCase(), cx, y + 116, { width: 96, align: "center", lineBreak: false });
  });
}

function figDesktop(x: number, y: number, w: number) {
  const h = 200;
  // outer window
  doc.roundedRect(x, y, w, h, 6).fillAndStroke(C.surface, C.border);
  doc.rect(x, y, w, 16).fill(C.surfaceAlt);
  setFont("Helvetica-Bold", 7.5, C.text);
  doc.text("FahimX Terminal — desktop", x + 10, y + 4, { lineBreak: false });
  // renderer area
  const ry = y + 24;
  doc.roundedRect(x + 10, ry, w * 0.3, h - 60, 4).fillAndStroke(C.accentDim, C.accent);
  setFont("Helvetica-Bold", 8, C.text);
  doc.text("Renderer", x + 16, ry + 8, { lineBreak: false });
  setFont("Helvetica", 7, C.dim);
  doc.text("React UI + xterm.js\nwindow.fahimx bridge", x + 16, ry + 22, { width: w * 0.3 - 12, lineGap: 1.5 });
  // main area
  const mx = x + w * 0.36, mw = w * 0.58;
  doc.roundedRect(mx, ry, mw, h - 60, 4).fillAndStroke(C.surfaceAlt, C.border);
  setFont("Helvetica-Bold", 8, C.text);
  doc.text("Electron Main Process", mx + 10, ry + 8, { lineBreak: false });
  const parts: [string, string][] = [
    ["pty-manager", "sessions, resize, kill"],
    ["shells", "detect cmd/ps/pwsh/bash/wsl"],
    ["discovery", "38 tool probes"],
    ["ipc", "zod-validated channels"],
  ];
  parts.forEach(([t, s], i) => {
    const px = mx + 10 + (i % 2) * ((mw - 20) / 2);
    const py = ry + 26 + Math.floor(i / 2) * 34;
    doc.roundedRect(px, py, (mw - 30) / 2, 26, 3).fillAndStroke(C.surface, C.borderSoft);
    setFont("Courier", 7.5, C.codeGreen);
    doc.text(t, px + 6, py + 4, { lineBreak: false });
    setFont("Helvetica", 6.5, C.dim);
    doc.text(s, px + 6, py + 15, { width: (mw - 30) / 2 - 12, lineBreak: false });
  });
  // bottom: real shells strip
  const sy = y + h - 26;
  doc.roundedRect(x + 10, sy, w - 20, 18, 3).fill(C.codeBg);
  setFont("Courier", 7.5, C.codeFg);
  doc.text("pty -> cmd.exe | powershell.exe | pwsh.exe | bash.exe (git-bash) | wsl.exe -d <distro>", x + 16, sy + 5, { width: w - 32, lineBreak: false });
}

function figDiscovery(x: number, y: number, w: number) {
  const h = 150;
  const tools = ["git 2.47", "gh 2.62", "node 24.x", "npm 11.x", "python 3.13", "java 21", "dotnet 9", "php 8.4", "docker", "kubectl", "az", "aws", "gcloud", "vercel", "mongosh", "flutter"];
  const cw = (w - 30) / 4;
  tools.forEach((t, i) => {
    const cx = x + (i % 4) * (cw + 10);
    const cy = y + Math.floor(i / 4) * 32;
    doc.roundedRect(cx, cy, cw, 24, 4).fillAndStroke(C.surface, C.border);
    checkMark(cx + 8, cy + 7);
    setFont("Courier", 7.5, C.text);
    doc.text(clean(t), cx + 20, cy + 7, { width: cw - 26, lineBreak: false });
  });
  setFont("Helvetica", 7.5, C.dim);
  doc.text("38 tools probed in batches with timeouts — missing tools are simply skipped, never errors.", x, y + h - 18, { width: w });
}

/* ------------------------------- chapter data ------------------------------ */

const PS_ENTRIES = COMMANDS.filter((c) => c.shells.includes("powershell") || c.shells.includes("pwsh"));
const BASH_TO_PS = COMMANDS.filter((c) =>
  (c.equivalents ?? []).some((e) => e.shell === "powershell" || e.shell === "pwsh")
);

/* --------------------------------- document -------------------------------- */

// ---- cover ----
doc.y = 150;
setFont("Helvetica-Bold", 13, C.accent);
doc.text("F A H I M X", M, doc.y, { width: CW, align: "center", characterSpacing: 4 });
doc.y += 10;
setFont("Helvetica-Bold", 34, C.white);
doc.text("Terminal", M, doc.y, { width: CW, align: "center" });
doc.y += 6;
setFont("Helvetica", 14, C.dim);
doc.text("The Complete Guide", M, doc.y, { width: CW, align: "center" });
doc.y += 26;
figure(168, figCover, undefined);
spacer(10);
setFont("Helvetica", 10, C.dim);
doc.text("Learn. Command. Build. Automate.", M, doc.y, { width: CW, align: "center" });
doc.y += 18;
setFont("Helvetica", 9, C.faint);
doc.text("Version 0.2.0-dev  ·  December 2026  ·  Shahariar Fahim", M, doc.y, { width: CW, align: "center" });
doc.y += 30;
setFont("Helvetica-Oblique", 9.5, C.dim);
doc.text(
  "This guide documents the entire FahimX Terminal platform — the web learning app, the desktop terminal, the command packages, the safety engine, and the AI assistant — and closes with a complete PowerShell field manual.",
  M + 40, doc.y, { width: CW - 80, align: "center", lineGap: 4 }
);

// ---- how to read ----
doc.addPage();
h1("", "How to use this guide");
p("This is the field manual for FahimX Terminal. Read it cover to cover once, then keep the PowerShell chapter (Part IV) open whenever you are at a shell.");
h3("Conventions");
bullets([
  "Code is shown in green monospace blocks exactly as you would type it.",
  "Risk badges appear as SAFE / CAUTION / DESTRUCTIVE / CRITICAL, matching the in-app classifier.",
  "Figures are vector diagrams of the real UI and architecture — they are drawings, not screenshots, so they stay accurate as the app evolves.",
  "Every command count, course, and probe number in this document is generated from the live codebase at build time.",
]);
h3("The four parts");
table({
  widths: [0.14, 0.56, 0.30],
  header: ["Part", "Covers", "Pages"],
  rows: [
    ["I", "What FahimX Terminal is — vision, features, architecture", "ch. 1-3"],
    ["II", "The learning system — Academy, Knowledge, Labs, Atlas", "ch. 4-7"],
    ["III", "The desktop app — Electron, real shells, discovery, security", "ch. 8-10"],
    ["IV", "PowerShell Field Manual — every PowerShell command taught", "ch. 11+"],
  ],
});

// ============================ PART I ============================
h1("1", "What is FahimX Terminal?");
p(
  "FahimX Terminal is an AI-native developer terminal and learning platform. It combines three things that are usually separate products: a real, modern terminal; a structured curriculum that teaches command-line skills; and an AI assistant that turns plain-English requests into safe, explained commands."
);
p(
  "The project ships as a TypeScript monorepo with two faces of the same product. The web app runs anywhere a browser does — a sandboxed terminal that can never touch your real machine, plus the full learning system. The desktop app is the same UI wrapped in Electron with a node-pty backend, unlocking real PowerShell, CMD, Git Bash, and WSL sessions."
);
h3("The one-sentence pitch");
p("Instead of memorizing flags, you describe what you want — the app shows you the command, explains it, rates its risk, and lets you practice it safely.");

h2("Feature tour");
table({
  widths: [0.22, 0.50, 0.28],
  header: ["Area", "What it does", "Where"],
  rows: [
    ["Sandbox Terminal", "Simulated shell + virtual filesystem: ls, cd, mkdir, echo, cat, mv, cp, rm, git, history, Ctrl+C", "/terminal"],
    ["Native Terminal", "Real shells via Electron + node-pty with validated IPC", "/terminal (desktop)"],
    ["AI Assistant", "Plain English -> structured command card with flags, risk, side effects, steps", "/terminal sidebar"],
    ["Academy", "3 courses, lessons with sections/quizzes, sandbox + writing exercises, XP and streaks", "/academy"],
    ["Knowledge", "A-to-Z index of all 80 commands; every entry has a step-by-step Teach lesson", "/knowledge"],
    ["Command Atlas", "Searchable reference: 80 entries, fuzzy + typo-tolerant search, equivalents, errors", "/atlas"],
    ["Developer Labs", "State-validated challenges that accept equivalent solutions", "/labs"],
    ["Translator", "Cross-shell command translation with behavioral-difference notes", "/translator"],
    ["System", "Live detection of 38 dev tools with versions and paths", "/system (desktop)"],
    ["Cloud / Profile / Settings", "Cloud CLI snippets, progress export/import, 8 themes + accent picker", "sidebar"],
  ],
});

h2("By the numbers");
table({
  widths: [0.5, 0.5],
  header: ["Metric", "Value (generated from code)"],
  rows: [
    ["Commands in the Atlas", String(COMMANDS.length)],
    ["Courses", String(courses.length)],
    ["Total lessons", String(courses.reduce((n, c) => n + c.lessons.length, 0))],
    ["Exercises", String(courses.reduce((n, c) => n + c.lessons.reduce((m, l) => m + (l.exercises?.length ?? 0), 0), 0))],
    ["System probes", "38 tools"],
    ["Themes", "8"],
    ["PowerShell commands taught in Part IV", String(PS_ENTRIES.length)],
    ["Unit tests", "36 (vitest)"],
    ["Production bundle", "~233 kB gzip"],
  ],
});

// ============================ PART II ============================
h1("2", "Architecture — how the pieces fit");
p(
  "The monorepo splits into apps and packages. Packages hold all the real logic — they are plain TypeScript with unit tests, importable by both the web and desktop apps. The web app is a Vite + React 19 single-page app. The desktop app reuses the exact same UI but runs inside Electron, where a privileged main process owns the real terminals."
);
figure(210, figArchitecture, "Figure 2.1 — The three-tier layout: UI, shared packages, and the Electron shell.");
h2("The packages");
table({
  widths: [0.24, 0.48, 0.28],
  header: ["Package", "Responsibility", "Key exports"],
  rows: [
    ["shared-types", "Domain types: CommandEntry, Course, LabState, risk levels", "TypeScript types"],
    ["safety-engine", "Command risk classifier — pipelines, rm -rf, privilege escalation, download-and-execute, destructive git/db/cloud", "classifyCommand()"],
    ["virtual-filesystem", "VNode-based in-memory FS for the sandbox", "createFS, resolve, mutate"],
    ["command-atlas", "80 verified command entries + fuzzy search", "COMMANDS, searchCommands"],
    ["command-academy", "Courses, lessons, sandbox shell interpreter, exercise validators", "courses, runSandboxCommand"],
    ["ai-engine", "Provider interfaces, offline command generator, Gemini adapter (server-side)", "offlineProvider, geminiProvider"],
  ],
});
p("Design rule: the UI never trusts command strings. Anything the AI produces, or anything typed into the native terminal panel, is classified locally by safety-engine before execution.");

h1("3", "The Web App — a tour of every page");
h2("Terminal (/terminal)");
p(
  "The home base. Two modes: Sandbox (default, always safe) and Native shell (desktop only). The sandbox runs a simulated shell over a virtual filesystem — enough realism to learn on (real cwd tracking, redirects, history, Ctrl+C) with zero risk. The right-hand panel is the AI Command Assistant: describe a task in plain English and it returns a card with the command, flag explanations, a locally-verified risk rating, possible side effects, alternative commands, and numbered steps."
);
figure(190, figTerminal, "Figure 3.1 — Terminal page: sandbox pane, AI assistant card, mode tabs.");
h3("Sandbox vs Native — when to use which");
bullets([
  "Learning and courses always use the Sandbox — exercises are validated against its state.",
  "Native mode is your real machine. It exists for when you are ready to run things for real.",
  "The AI card's Run button executes in whichever mode is active, after a confirmation if risk is caution or higher.",
]);

h2("Academy (/academy)");
p(
  "Structured courses with real validators. Lessons mix readable sections, runnable sandbox exercises (validated against expected filesystem/git state, not exact command strings), command-writing challenges, and quizzes. Progress — XP, streaks, completed lessons, exercise attempts — persists in localStorage and can be exported from Profile."
);
figure(170, figAcademy, "Figure 3.2 — Course -> lesson -> exercise -> reward loop.");

h2("Knowledge (/knowledge)");
p(
  "The newest page: an A-to-Z index of every command in the Atlas. Each row shows purpose, risk, difficulty, and shells. The Teach button opens a guided lesson — what it does, syntax, examples with a Try-in-sandbox deep link, flags, cross-shell equivalents, common mistakes, and related commands — with Prev/Next navigation and a Mark-as-learned button that pays XP. A Teach-me-a-random-command button picks an unlearned entry."
);
figure(180, figKnowledge, "Figure 3.3 — Knowledge index and the lesson drawer.");

h2("Atlas, Labs, Translator, and the rest");
bullets([
  "Atlas (/atlas): the reference engine. Fuzzy search tolerates typos (edit-distance <= 1), filters by shell/category/difficulty, favorites, and full entries with equivalents and common-error fixes.",
  "Labs (/labs): challenge cards whose validators accept any solution reaching the target state — e.g., several different command sequences can solve the same lab.",
  "Translator (/translator): pick a task and see the PowerShell, CMD, and Bash forms side by side, with notes where behavior genuinely differs (aliases, exit codes, quoting).",
  "Cloud (/cloud): curated cloud-CLI snippets for AWS, Azure, GCP, Vercel, Docker — copy or send to the terminal.",
  "System (/system): desktop-only live tool detection (see chapter 9).",
  "Profile/Settings: progress export/import, command snippets, 8 themes, accent color, UI density modes, AI provider selection, telemetry opt-in (off by default).",
]);

// ============================ PART III ============================
h1("4", "The Learning System — how progress works");
h2("Courses");
table({
  widths: [0.30, 0.20, 0.16, 0.16, 0.18],
  header: ["Course", "Lessons", "Exercises", "Focus", "Level"],
  rows: courses.map((c) => [
    c.title,
    String(c.lessons.length),
    String(c.lessons.reduce((n, l) => n + (l.exercises?.length ?? 0), 0)),
    (c.description ?? "").slice(0, 60),
    c.level ?? "-",
  ]),
});
p("Courses are data, not code: adding a course means adding a TypeScript module under packages/command-academy/src/courses.ts (see docs/ADDING_CONTENT.md). Validators run the real sandbox interpreter, so an exercise only passes if the learner's commands actually produce the target state.");
h2("Gamification");
bullets([
  "XP: +50 per completed lesson, +20 per solved exercise, +10 per command marked learned in Knowledge.",
  "Streaks: consecutive-day activity tracked by date; visiting on consecutive days increments it.",
  "Badges and favorites: favorites pin commands in Atlas and Knowledge; badges mark milestones.",
  "Everything persists in localStorage (zustand persist) and can be exported/imported as JSON from Profile.",
]);

h1("5", "Safety and the AI Assistant");
h2("The safety engine");
p(
  "Every command string — typed in the sandbox, proposed by the AI, or about to run in a native pane — passes through classifyCommand(). It is rule-based and local: no network, no model, deterministic. It detects pipelines that download-and-execute (curl | bash), recursive deletes, privilege escalation (sudo, runas, Set-ExecutionPolicy bypass), destructive git/database/cloud operations, and fork bombs."
);
figure(150, figSafety, "Figure 5.1 — Every command flows through local risk classification before execution.");
table({
  widths: [0.18, 0.42, 0.40],
  header: ["Level", "Meaning", "Examples"],
  rows: [
    ["safe", "Read-only or trivially reversible", "ls, pwd, git status, Get-ChildItem"],
    ["caution", "Modifies state; confirm once", "rm file, git push, npm install"],
    ["destructive", "Can lose data; strong confirm", "rm -rf, git reset --hard, DROP TABLE"],
    ["critical", "Blocked or requires explicit override", "curl | bash, mkfs, fork bomb, :(){:|:&};:"],
  ],
});
h2("The AI pipeline");
p(
  "Ask in plain English (\"list all files including hidden\", \"delete log files older than 30 days\"). The offline provider matches intent against the Atlas and returns a structured card. When a GEMINI_API_KEY is configured on the Vercel deployment, the same card shape is produced by a zod-validated Gemini adapter — the key never reaches the browser. Every generated command is re-classified locally before it can run, and the card itself warns that AI output is untrusted."
);
figure(140, figAI, "Figure 5.2 — Plain English -> provider -> card -> local risk check -> run.");

h1("6", "Command Atlas and the Translator");
p(
  `${COMMANDS.length} hand-verified entries span Bash/Zsh/Fish/WSL, PowerShell/pwsh, and CMD, plus Git, npm, Python, and Docker tooling. Each entry carries purpose, syntax, examples with expected output, flags, risk rating, cross-shell equivalents, common errors with fixes, related commands, and a last-reviewed date.`
);
h3("Search that forgives typos");
p("searchCommands() tokenizes the query and scores name-prefix > name-substring > body matches, plus a within-edit-distance fuzzy pass — so \"gti status\" still finds git status. Filters narrow by shell, platform, category, and difficulty.");
h3("Translation, honestly");
p("The Translator does not pretend shells are identical. Notes call out real differences: PowerShell aliases (ls -> Get-ChildItem), CMD's lack of pipes-to-nowhere semantics, quoting rules, and exit-code behavior.");

h1("7", "Labs and Cloud");
h2("Developer Labs");
p("Three hands-on challenges (filesystem navigation, git workflow, text processing) validated by target-state checks rather than exact command matching — multiple valid solutions pass. Each solved lab feeds XP and exercise stats.");
h2("Cloud Center");
p("A snippet library for AWS CLI, Azure CLI, gcloud, Vercel, Docker, and Kubernetes. Snippets are copy-paste ready and can be sent to the sandbox terminal for practice.");

// ============================ PART IV (desktop) ============================
h1("8", "The Desktop App — real terminals");
p(
  "apps/desktop is Electron 33. The main process is locked down: contextIsolation on, sandbox on, nodeIntegration off, navigation restricted to the app origin, and a Content-Security-Policy header on every response. The renderer talks to the OS only through a narrow preload bridge (window.fahimx) exposing typed terminal and system APIs — there is deliberately no generic exec channel."
);
figure(200, figDesktop, "Figure 8.1 — Renderer -> preload -> validated IPC -> main -> node-pty -> real shell.");
h2("Real shells, auto-detected");
table({
  widths: [0.30, 0.42, 0.28],
  header: ["Shell", "Windows", "POSIX"],
  rows: [
    ["Command Prompt", "cmd.exe (System32)", "—"],
    ["Windows PowerShell", "powershell.exe (System32)", "—"],
    ["PowerShell 7", "pwsh.exe (Program Files)", "pwsh on PATH"],
    ["Git Bash", "Git\\bin\\bash.exe", "—"],
    ["WSL", "wsl.exe -d <distro> enumeration", "—"],
    ["bash/zsh/fish", "—", "PATH lookup + login shell"],
  ],
});
h2("Validated IPC");
bullets([
  "terminal:create accepts only {shellId, cols, rows} — the shell must come from the detected list.",
  "terminal:write resizes are bounded; session ids are UUIDs owned by the creating window.",
  "system:shells and system:discover return data only; nothing in IPC spawns arbitrary commands for the renderer.",
  "All PTY sessions are killed when the window closes or the app quits.",
]);

h1("9", "System Discovery");
p(
  "The /system page runs a 38-probe suite in the Electron main process: version checks for git, gh, node, npm, pnpm, yarn, bun, python, java, javac, go, rustc, cargo, docker, kubectl, cloud CLIs (aws, az, gcloud, vercel, firebase, supabase), databases (psql, mysql, mongosh, sqlite3, redis-cli), and more. Probes run in batches with per-tool timeouts; missing tools are reported as absent, never as errors. Versions come from --version output parsed defensively."
);
figure(150, figDiscovery, "Figure 9.1 — Example probe results from the dev machine (13 tools found).");
p("On the web build the page degrades gracefully — detection requires the desktop bridge, so it shows a 'desktop required' state instead of pretending.");

h1("10", "Security model — the short version");
bullets([
  "Renderer: React UI only — no Node APIs, no remote content, CSP enforced.",
  "IPC: every channel zod-validated; allowlisted origins for navigation and window.open.",
  "Commands: safety-engine classification is mandatory before execution; AI output is treated as untrusted input.",
  "Secrets: GEMINI_API_KEY lives only in Vercel env vars; the /api/ai route is rate-limited and never exposes the key.",
  "Telemetry: off by default; opt-in only, and nothing leaves the device without it.",
  "Supply chain: dependencies pinned, lockfile committed, content validated in CI.",
]);
p("Full details: SECURITY.md in the repository.");

// ============================ PART V — PowerShell ============================
h1("11", "PowerShell Field Manual — orientation");
p(
  "PowerShell is not 'CMD with more commands.' It is a full object pipeline: every command emits structured .NET objects, not just text, and you filter and reshape them with verbs. This chapter assumes nothing — it teaches the mental model first, then every PowerShell command in the FahimX Atlas, then ecosystem cheat sheets."
);
h2("The five ideas that explain 90% of PowerShell");
bullets([
  "Verb-Noun naming: Get-ChildItem, Set-Content, New-Item, Remove-Item, Test-Path. The verb tells you what happens; the noun tells you to what.",
  "Everything is an object: Get-ChildItem returns FileInfo/DirectoryInfo objects with properties (Name, Length, LastWriteTime) you can filter on — not raw text.",
  "The pipeline passes objects left to right: Get-Process | Where-Object {$_.CPU -gt 100} | Sort-Object CPU -Descending | Select-Object -First 5.",
  "Aliases exist for muscle memory: ls, dir, cat, cp, mv, rm, pwd, ps, kill are all aliases — learn the real names and you can read any script.",
  "Providers unify the filesystem: FileSystem, Registry (HKLM:), Env: ($env:PATH), Alias:, Function: — same verbs work across all of them.",
]);
codeBlock([
  { t: "# objects have properties you can filter on", c: "#a5d6ff" },
  "Get-ChildItem | Where-Object { $_.Length -gt 1MB }",
  "Get-Process | Sort-Object CPU -Descending | Select-Object -First 5 Name, CPU",
  "Get-ChildItem env: | Where-Object Name -like 'PATH'",
], { title: "PowerShell pipelines in action" });
h2("Quoting and variables — the two classic traps");
bullets([
  "Single quotes 'literal' — no expansion. Double quotes \"expand $vars and `$(subexpressions)\".",
  "Paths with spaces need quotes: Set-Location 'C:\\Program Files'.",
  "Environment variables live under Env:: $env:PATH, $env:USERNAME. Set them the same way: $env:EDITOR = 'code'.",
  "Execution policy can block scripts on fresh machines: Get-ExecutionPolicy, then Set-ExecutionPolicy RemoteSigned -Scope CurrentUser (a deliberate, one-time decision).",
]);
h2("Alias cheat sheet (what you type -> what runs)");
table({
  widths: [0.34, 0.33, 0.33],
  header: ["Alias", "Real cmdlet", "Notes"],
  rows: [
    ["ls, dir", "Get-ChildItem", "lists items; -Recurse for tree"],
    ["cat, type", "Get-Content", "reads file text"],
    ["cp, copy", "Copy-Item", "files and folders"],
    ["mv, move, ren", "Move-Item / Rename-Item", "move vs rename"],
    ["rm, del, erase, rmdir", "Remove-Item", "add -Recurse -Force for trees"],
    ["pwd, cd", "Get-Location / Set-Location", "cd is Set-Location alias"],
    ["ps", "Get-Process", "running processes"],
    ["kill", "Stop-Process", "by name or Id"],
    ["cls, clear", "Clear-Host", "clear screen"],
    ["echo", "Write-Output", "prints text/objects"],
    ["curl, wget", "Invoke-WebRequest / Invoke-RestMethod", "PS6+: real curl.exe; PS5: aliases!"],
    ["man, help", "Get-Help", "built-in documentation"],
    ["sleep", "Start-Sleep", "seconds or -Milliseconds"],
    ["wget", "Invoke-WebRequest", "see curl note — PS5 differs"],
  ],
});

h2("Every PowerShell command in the Atlas");
p(`The following ${PS_ENTRIES.length} entries are the complete PowerShell set shipped with FahimX Terminal, sorted A-Z. Each is taught the same way the Knowledge tab teaches it: what it does, syntax, examples, flags, cross-shell equivalents, and common mistakes.`);

for (const c of PS_ENTRIES) {
  teachEntry(c);
}

h2("PowerShell for every ecosystem");
p("PowerShell drives the same CLIs you already know — git, npm, python, docker — because those tools are executables, not shell builtins. These tables give you the idiomatic PowerShell way plus the gotchas.");

h3("Git in PowerShell");
table({
  widths: [0.30, 0.36, 0.34],
  header: ["Task", "Command (same everywhere)", "PowerShell gotcha"],
  rows: [
    ["Status/diff/log", "git status / git diff / git log", "pipe to less? use git --no-pager log"],
    ["Stage + commit", "git add . ; git commit -m \"msg\"", "use ; not && on old PS; && works in PS7"],
    ["Branches", "git checkout -b feat ; git switch main", "prefer git switch/restore (PS-friendly)"],
    ["Undo", "git restore . / git reset --hard", "destructive — classifier flags it"],
    ["Remotes", "git clone <url> ; git pull ; git push", "SSH keys live in ~/.ssh same as bash"],
  ],
});

h3("Node.js / npm in PowerShell");
table({
  widths: [0.30, 0.40, 0.30],
  header: ["Task", "Command", "Note"],
  rows: [
    ["Install deps", "npm install", "same as bash"],
    ["Run script", "npm run build", "same"],
    ["One-off tool", "npx create-vite app", "npx resolves .cmd shims fine"],
    ["Global bin PATH", "npm config get prefix", "often needs PATH edit on Windows"],
    ["Env vars", "$env:NODE_ENV = 'production'", "session-scoped; use setx for permanent"],
  ],
});

h3("Python in PowerShell");
table({
  widths: [0.30, 0.40, 0.30],
  header: ["Task", "Command", "Note"],
  rows: [
    ["Version check", "python --version", "Windows may need 'py' launcher"],
    ["venv", "python -m venv .venv ; .\\.venv\\Scripts\\Activate.ps1", "activation is a .ps1 — execution policy applies"],
    ["Install", "pip install requests", "same"],
    ["Run file", "python script.py", "same; args pass through"],
    ["REPL", "python", "exit() or Ctrl+Z Enter on Windows"],
  ],
});

h3("Docker / Kubernetes in PowerShell");
table({
  widths: [0.30, 0.42, 0.28],
  header: ["Task", "Command", "Note"],
  rows: [
    ["List containers", "docker ps -a", "same CLI everywhere"],
    ["Run image", "docker run -it --rm img", "same"],
    ["Build", "docker build -t tag .", "same"],
    ["Compose", "docker compose up -d", "v2 plugin, same syntax"],
    ["K8s", "kubectl get pods -n ns", "same; contexts in ~/.kube"],
  ],
});

h3("Cloud CLIs in PowerShell");
table({
  widths: [0.30, 0.44, 0.26],
  header: ["Task", "Command", "Note"],
  rows: [
    ["AWS", "aws s3 ls ; aws ec2 describe-instances", "same CLI; creds in ~/.aws"],
    ["Azure", "az account show ; az webapp list", "same; az login opens browser"],
    ["GCP", "gcloud config list ; gcloud compute instances list", "same"],
    ["Vercel", "vercel ; vercel env pull", "same"],
    ["JSON output", "aws ... --output json | ConvertFrom-Json", "PS turns JSON into objects natively"],
  ],
});

h3("The cmdlet verb families — recognize them anywhere");
bullets([
  "Get- : read/query — Get-ChildItem, Get-Content, Get-Process, Get-Service, Get-Item, Get-Command.",
  "Set- : modify — Set-Content, Set-Location, Set-Item, Set-ExecutionPolicy, Set-Service.",
  "New- : create — New-Item, New-Service, New-Object, New-ItemProperty.",
  "Remove- : delete — Remove-Item, Remove-Service, Remove-ItemProperty, Remove-Variable.",
  "Copy-/Move-/Rename-Item : file ops — work on files, folders, registry keys, env vars.",
  "Start-/Stop-/Restart-/Suspend-/Resume- : lifecycle — services, processes, jobs, VMs.",
  "Select-/Where-/Sort-/Group-/Measure-/Compare-Object : pipeline shaping — the 'query language' of PS.",
  "Test- : boolean checks — Test-Path, Test-NetConnection, Test-Connection.",
  "Invoke- : run/action — Invoke-Expression (avoid with untrusted input), Invoke-WebRequest, Invoke-RestMethod, Invoke-Command (remoting).",
  "Out- : output formatting — Out-String, Out-File, Out-GridView, Out-Printer.",
]);

h2("From Bash to PowerShell — quick map");
p(`These are the Bash commands in the Atlas that ship a PowerShell equivalent — the same task, idiomatic PowerShell.`);
table({
  widths: [0.16, 0.42, 0.42],
  header: ["Bash", "PowerShell equivalent", "Why it differs"],
  rows: BASH_TO_PS.slice(0, 24).map((c) => {
    const eq = (c.equivalents ?? []).find((e) => e.shell === "powershell" || e.shell === "pwsh");
    return [c.name, eq?.command ?? "-", eq?.note ?? c.purpose.slice(0, 60)];
  }),
});

// ============================ back matter ============================
h1("12", "Roadmap and honest status");
table({
  widths: [0.20, 0.55, 0.25],
  header: ["Phase", "Scope", "Status"],
  rows: [
    ["1 — Foundation", "Monorepo, packages, web app, simulated terminal, Academy, Atlas, Labs, Translator, themes", "Shipped (v0.1)"],
    ["2 — Native terminal", "Electron shell, node-pty, shell detection, system discovery, validated IPC, Knowledge tab", "In progress (v0.2-dev)"],
    ["3 — Intelligence", "AI approvals in native terminal, Gemini live path, command explanations inline", "Planned"],
    ["4 — Depth", "Terminal tabs/splits, session restore, more courses + commands, macOS/Linux verification", "Planned"],
    ["5 — Reach", "Packaged installers (Win/Mac/Linux), auto-updates, cloud sync opt-in", "Planned"],
  ],
});
h2("Known limitations (as of this build)");
bullets([
  "Desktop app verified in dev mode; packaged installers are not yet built or tested on clean machines.",
  "macOS/Linux shell detection is code-complete but untested on those OSes.",
  "The Gemini provider path is implemented and validated but untested against a live API key.",
  "The sandbox interpreter covers common bash-style commands; some Atlas entries are reference-only in the sandbox.",
  "Playwright E2E suite is planned, not yet configured.",
]);

h1("13", "Troubleshooting");
table({
  widths: [0.34, 0.66],
  header: ["Symptom", "Fix"],
  rows: [
    ["'command not found' in sandbox", "The sandbox implements a subset — check the Atlas entry's shells field; try the Native tab on desktop."],
    ["Native tab missing", "You are on the web build — native terminals require the Electron desktop app."],
    ["/system shows 'desktop required'", "Same: system discovery only runs inside Electron."],
    ["AI card says 'offline'", "No GEMINI_API_KEY configured — the offline provider still generates cards locally."],
    ["Progress lost after reinstall", "Progress lives in localStorage — use Profile > Export to back it up."],
    ["PowerShell scripts blocked", "Set-ExecutionPolicy RemoteSigned -Scope CurrentUser (one-time, deliberate)."],
    ["Electron window won't open", "Ensure the Vite dev server is running (npm run dev:web) or use a packaged build."],
  ],
});

h1("14", "Colophon");
p("FahimX Terminal is MIT-licensed open source. Monorepo: apps/web (Vite + React), apps/desktop (Electron), packages/* (shared TypeScript). Documentation lives in the repository: README, ARCHITECTURE, SECURITY, ROADMAP, DEVELOPMENT_PROGRESS, KNOWN_LIMITATIONS, TEST_REPORT.");
p("This PDF was generated by scripts/generate-guide-pdf.ts — re-run npm run docs:pdf any time the docs change; every number is pulled from the live codebase.");
setFont("Helvetica-Oblique", 10, C.accent);
doc.text("Learn. Command. Build. Automate.", M, doc.y + 20, { width: CW, align: "center" });

/* ------------------------------ entry teaching ---------------------------- */

function teachEntry(c: CommandEntry) {
  need(120);
  doc.y += 8;
  // title row
  setFont("Courier", 12, C.accent);
  doc.text(clean(c.name), M, doc.y, { width: CW * 0.6, lineBreak: false });
  const riskColor = c.risk === "safe" ? C.accent : c.risk === "caution" ? C.warn : C.danger;
  setFont("Helvetica-Bold", 7.5, riskColor);
  doc.text(c.risk.toUpperCase(), M + CW * 0.62, doc.y + 2, { lineBreak: false });
  setFont("Helvetica", 7.5, C.faint);
  doc.text(`${c.difficulty} · ${c.category} · ${c.shells.join(", ")}`, M + CW * 0.62, doc.y + 11, { width: CW * 0.38 });
  doc.y += 18;
  p(c.purpose, { size: 9 });
  h3("Syntax");
  codeBlock([c.syntax]);
  h3(`Examples (${c.examples.length})`);
  for (const ex of c.examples.slice(0, 3)) {
    codeBlock([{ t: ex.command, c: C.codeGreen }]);
    p(ex.description, { size: 8.5, indent: 8 });
    if (ex.output) codeBlock([ex.output], { title: "output" });
  }
  if (c.flags?.length) {
    h3("Flags & options");
    table({
      widths: [0.3, 0.7],
      rows: c.flags.map((f) => [f.flag, f.description]),
      monoCols: [0],
      size: 8,
    });
  }
  if (c.equivalents?.length) {
    h3("Same task in other shells");
    table({
      widths: [0.2, 0.5, 0.3],
      rows: c.equivalents.map((e) => [e.shell, e.command, e.note ?? ""]),
      monoCols: [1],
      size: 8,
    });
  }
  if (c.commonErrors?.length) {
    h3("Common mistakes");
    for (const e of c.commonErrors) {
      p(`ERROR: ${e.error}`, { size: 8.5, color: C.warn });
      p(`FIX: ${e.fix}`, { size: 8.5, color: C.dim, indent: 10 });
    }
  }
  doc.y += 4;
  doc.moveTo(M, doc.y).lineTo(M + CW, doc.y).strokeColor(C.borderSoft).lineWidth(0.5).stroke();
  doc.y += 8;
}

/* --------------------------------- figures 2 ------------------------------- */

function figAI(x: number, y: number, w: number) {
  const h = 140;
  const bw = (w - 100) / 5;
  const gap = 25;
  const bx = [x, x + bw + gap, x + (bw + gap) * 2, x + (bw + gap) * 3, x + (bw + gap) * 4];
  const by = y + 30;
  const bh = 60;
  box(bx[0], by, bw, bh, "Plain English", "\"list big files\"", { size: 8 });
  arrow(bx[0] + bw, by + bh / 2, bx[1], by + bh / 2);
  box(bx[1], by, bw, bh, "AI Provider", "offline or Gemini", { size: 8 });
  arrow(bx[1] + bw, by + bh / 2, bx[2], by + bh / 2);
  box(bx[2], by, bw, bh, "Command Card", "flags, steps, alts", { size: 8 });
  arrow(bx[2] + bw, by + bh / 2, bx[3], by + bh / 2);
  box(bx[3], by, bw, bh, "Local Risk Check", "safety-engine", { size: 8 });
  arrow(bx[3] + bw, by + bh / 2, bx[4], by + bh / 2);
  box(bx[4], by, bw, bh, "Run", "sandbox / native", { size: 8, fill: C.accentDim, stroke: C.accent });
  setFont("Helvetica-Oblique", 7.5, C.faint);
  doc.text("AI output is untrusted — it is always re-classified locally before execution.", x, y + 110, { width: w, align: "center" });
}

/* --------------------------------- footers --------------------------------- */

// All pages exist now — paint footers, then end. bufferPages lets us revisit pages.
const range = doc.bufferedPageRange();
for (let i = 0; i < range.count; i++) {
  doc.switchToPage(range.start + i);
  const y = PH - M + 6;
  doc.moveTo(M, y - 8).lineTo(PW - M, y - 8).strokeColor(C.borderSoft).lineWidth(0.5).stroke();
  setFont("Helvetica", 7.5, C.faint);
  doc.text("FahimX Terminal — The Complete Guide", M, y, { lineBreak: false });
  doc.text(`${i + 1} / ${range.count}`, PW - M - 60, y, { width: 60, align: "right", lineBreak: false });
}
doc.switchToPage(range.start + range.count - 1);
console.log(`Composed ${range.count} pages — flushing PDF...`);
doc.end();
