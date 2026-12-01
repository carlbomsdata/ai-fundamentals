// Draws the figures for the MCP and Skills pages: img/<name>.svg
// node tools/figures.js            (add --png <dir> to also write PNG copies for review; needs rsvg-convert)
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
// The palette of the web apps (dbc-matrix-viewer): ink, muted, hairline, panel, and blue for emphasis.
const O = '#111111', D = '#111111', G = '#666666', L = '#e2e2e2', LG = '#f4f4f5', TINT = '#ebebed', WH = '#ffffff', B = '#2563eb';
// The figures are shown with <img>, so they carry their own dark palette: each colour above is swapped by attribute.
const DARK = { [D]: '#f2f2f2', [WH]: '#0d0d0d', [G]: '#9a9a9a', [L]: '#2a2a2a', [LG]: '#161616', [TINT]: '#1f1f1f', [B]: '#6ea8fe' };
const DARKCSS = '@media (prefers-color-scheme: dark){' + Object.keys(DARK).map(k => `[fill="${k}"]{fill:${DARK[k]}}[stroke="${k}"]{stroke:${DARK[k]}}`).join('') + '}';
const SANS = 'system-ui, -apple-system, Segoe UI, Roboto, sans-serif', MONO = 'ui-monospace, SFMono-Regular, SF Mono, Menlo, Consolas, monospace';
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const mk = (id, c, rev) => `<marker id="${id}" markerUnits="userSpaceOnUse" markerWidth="24" markerHeight="20" refX="${rev ? 2 : 22}" refY="10" orient="auto"><path d="${rev ? 'M24,0 L0,10 L24,20 z' : 'M0,0 L24,10 L0,20 z'}" fill="${c}"/></marker>`;
const COL = { d: D, o: B, g: G, w: WH };
const svg = (w, h, body, bg = WH) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" font-family="${SANS}">
<style>${DARKCSS}</style><rect width="${w}" height="${h}" fill="${bg}"/><defs>${Object.keys(COL).map(k => mk('e' + k, COL[k]) + mk('s' + k, COL[k], true)).join('')}</defs>
${body.flat(9).join('\n')}</svg>`;
// text: s size, b bold, c colour, a anchor (m middle, e end), m monospace
const t = (x, y, s, o = {}) => `<text x="${x}" y="${y}" font-size="${o.s || 28}"${o.b ? ' font-weight="bold"' : ''} fill="${o.c || D}"${o.a ? ` text-anchor="${o.a === 'm' ? 'middle' : 'end'}"` : ''}${o.m ? ` font-family="${MONO}"` : ''} xml:space="preserve">${esc(s)}</text>`;
const tl = (x, y, lines, o = {}) => lines.map((s, i) => t(x, y + i * (o.lh || Math.round((o.s || 28) * 1.36)), s, o));
const box = (x, y, w, h, o = {}) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${o.rx === undefined ? 8 : o.rx}" fill="${o.f || WH}" stroke="${o.c || O}" stroke-width="${o.sw === undefined ? 4 : o.sw}"${o.d ? ' stroke-dasharray="14 9"' : ''}/>`;
// box with a title and sub lines, centred vertically
const card = (x, y, w, h, title, lines = [], o = {}) => { const n = lines.length, tb = y + h / 2 + 11 - 19 * n;
  return [box(x, y, w, h, o), t(x + w / 2, tb, title, { s: o.ts || 36, b: 1, a: 'm', c: o.tc }), lines.map((s, i) => t(x + w / 2, tb + 42 + i * 38, s, { s: 28, c: o.lc || G, a: 'm' }))]; };
// line: k colour key (d, o, g, w), end/start arrow heads, d dashed
const ln = (x1, y1, x2, y2, o = {}) => { const k = o.k || 'd';
  return `<path d="M${x1},${y1} L${x2},${y2}" stroke="${COL[k]}" stroke-width="${o.sw || 4}" fill="none"${o.d ? ' stroke-dasharray="14 9"' : ''}${o.end === false ? '' : ` marker-end="url(#e${k})"`}${o.start ? ` marker-start="url(#s${k})"` : ''}/>`; };
// label on a white background (hides lines that pass behind it)
const lab = (x, y, s, o = {}) => { const sz = o.s || 28, w = s.length * sz * (o.m ? 0.62 : 0.54) + 20;
  return [`<rect x="${x - w / 2}" y="${y - sz}" width="${w}" height="${sz + 12}" fill="${o.bg || WH}"/>`, t(x, y, s, Object.assign({ a: 'm' }, o))]; };
const dot = (x, y, n, r = 26) => [`<circle cx="${x}" cy="${y}" r="${r}" fill="${O}"/>`, t(x, y + 10, n, { s: 28, b: 1, c: WH, a: 'm' })];
const F = {};

// ------------------------------------------------------------------------------------------------ MCP
F.mcp_without_with = () => { const ys = [130, 280, 430], apps = ['Claude Code', 'Claude app', 'Other AI app'], sys = ['Database', 'GitHub', 'Files'], b = [];
  b.push(t(460, 75, 'Without MCP', { s: 40, b: 1, a: 'm' }), t(1380, 75, 'With MCP', { s: 40, b: 1, a: 'm' }), ln(920, 30, 920, 620, { k: 'g', sw: 2, end: false, d: 1 }));
  ys.forEach(y1 => ys.forEach(y2 => b.push(ln(330, y1 + 50, 590, y2 + 50, { k: 'g', sw: 3, end: false }))));
  ys.forEach((y, i) => b.push(card(50, y, 280, 100, apps[i], [], { ts: 32 }), card(590, y, 280, 100, sys[i], [], { ts: 32, c: G, sw: 3 }),
    card(970, y, 280, 100, apps[i], [], { ts: 32 }), card(1550, y, 250, 100, sys[i], [], { ts: 32, c: G, sw: 3 }),
    ln(1250, y + 50, 1330, y + 50, { end: false }), ln(1470, y + 50, 1550, y + 50, { end: false })));
  b.push(box(1330, 130, 140, 400, { f: O }), t(1400, 344, 'MCP', { s: 40, b: 1, c: WH, a: 'm' }));
  b.push(t(460, 600, 'Every app needs its own integration with every system.', { c: G, a: 'm' }), t(1380, 600, 'Every app and every system connects once.', { c: G, a: 'm' }));
  return svg(1840, 640, b); };

F.mcp_architecture = () => { const ys = [150, 290, 430], sub = ['for files', 'for the database', 'for GitHub'], sy = ['Files on your computer', 'The database', 'GitHub on the internet'], tr = ['stdio', 'stdio', 'HTTP'], b = [];
  b.push(box(40, 60, 700, 520, { c: D, sw: 3, f: LG }), t(70, 108, 'Host: Claude Code or the Claude app', { s: 30, b: 1 }));
  ys.forEach(y => b.push(ln(330, 340, 440, y + 50, { end: false })));
  b.push(card(80, 270, 250, 140, 'Claude', ['the model']));
  ys.forEach((y, i) => b.push(card(440, y, 260, 100, 'MCP client', [], { ts: 32 }), ln(700, y + 50, 900, y + 50, { start: 1 }), t(800, y + 32, tr[i], { c: G, a: 'm' }),
    card(900, y, 300, 100, 'MCP server', [sub[i]], { ts: 32 }), ln(1200, y + 50, 1380, y + 50, { k: 'g', start: 1 }), card(1380, y, 420, 100, sy[i], [], { ts: 32, c: G, sw: 3 })));
  return svg(1840, 640, b); };

F.mcp_primitives = () => { const b = [], C = [
    ['Tools', 'the model', ['Functions that Claude calls', 'to do something or', 'to fetch something.'], ['Examples: query the database,', 'create an issue.']],
    ['Resources', 'the application', ['Data that the application', 'adds to the conversation,', 'such as files and documents.'], ['Examples: a log file,', 'a database schema.']],
    ['Prompts', 'the user', ['Ready-made templates', 'that the user starts,', 'often as a command.'], ['Example: the template', '"review this code".']]];
  C.forEach((c, i) => { const x = 40 + i * 610, m = x + 270;
    b.push(box(x, 40, 540, 500), t(m, 118, c[0], { s: 46, b: 1, a: 'm' }), ln(x + 170, 146, x + 370, 146, { k: 'o', end: false }),
      t(m, 204, 'Chosen by', { c: G, a: 'm' }), t(m, 250, c[1], { s: 36, b: 1, c: B, a: 'm' }), tl(m, 322, c[2], { a: 'm' }), tl(m, 458, c[3], { a: 'm', c: G })); });
  return svg(1840, 580, b); };

// sequence diagram: lanes (x), heads [title, sub], msgs [from, to, text, orange, dashed, mono], ys (y per message)
const seq = (lanes, heads, msgs, ys, hw = 150) => { const b = [], H = ys[ys.length - 1] + 60;
  lanes.forEach((x, i) => b.push(ln(x, 130, x, H - 20, { k: 'g', sw: 2, end: false, d: 1 }), card(x - hw, 30, hw * 2, 100, heads[i][0], heads[i][1] ? [heads[i][1]] : [], { ts: 32 })));
  msgs.forEach((m, i) => { const a = lanes[m[0]], z = lanes[m[1]];
    b.push(ln(a, ys[i], z, ys[i], { k: m[3] ? 'o' : 'd', d: m[4] }), lab((a + z) / 2, ys[i] - 16, m[2], { m: m[5], s: m[5] ? 26 : 28 })); });
  return { b, H }; };

F.mcp_call = () => { const r = seq([170, 540, 920, 1300, 1670],
    [['The user'], ['Claude', 'the model'], ['The host', 'with MCP client'], ['MCP server'], ['The system', 'e.g. the database']],
    [[0, 1, '1. Question'], [1, 2, '2. Requests a tool'], [2, 0, '3. Asks for approval', 1, 1], [0, 2, '4. Approves', 1, 1], [2, 3, '5. tools/call', 0, 0, 1],
     [3, 4, '6. Query to the system'], [4, 3, '7. Reply'], [3, 2, '8. Result'], [2, 1, '9. Result to Claude'], [1, 0, '10. Answer']], [...Array(10)].map((_, i) => 215 + i * 80));
  return svg(1840, r.H, r.b); };

F.mcp_messages = () => { const ys = [205, 275, 345, 415, 525, 595], ph = [['Discovery', 205, 415], ['Use', 525, 595]];
  const r = seq([640, 1440], [['MCP client'], ['MCP server']],
    [[0, 1, 'server/discover', 0, 0, 1], [1, 0, 'versions and capabilities'], [0, 1, 'tools/list', 0, 0, 1], [1, 0, 'the tools, each with a description'], [0, 1, 'tools/call', 0, 0, 1], [1, 0, 'the result']], ys, 170);
  ph.forEach(p => r.b.push(ln(360, p[1] - 40, 360, p[2] + 14, { k: 'o', sw: 6, end: false }), t(330, (p[1] + p[2]) / 2 - 2, p[0], { s: 34, b: 1, a: 'e' })));
  return svg(1840, r.H, r.b); };

F.mcp_transport = () => { const b = [];
  b.push(t(460, 62, 'Local server (stdio)', { s: 38, b: 1, a: 'm' }), box(40, 100, 840, 380, { d: 1, c: G, sw: 3 }), t(70, 146, 'Your computer', { c: G }),
    card(90, 220, 300, 180, 'The host', ['Claude Code']), card(530, 220, 300, 180, 'MCP server', ['a program that', 'the host starts']),
    ln(390, 275, 530, 275), t(460, 255, 'stdin', { c: G, a: 'm', m: 1, s: 26 }), ln(530, 345, 390, 345), t(460, 382, 'stdout', { c: G, a: 'm', m: 1, s: 26 }));
  b.push(t(1380, 62, 'Remote server (Streamable HTTP)', { s: 38, b: 1, a: 'm' }), box(960, 100, 370, 380, { d: 1, c: G, sw: 3 }), t(990, 146, 'Your computer', { c: G }),
    card(990, 220, 310, 180, 'The host', ['Claude Code or', 'the Claude app']), box(1480, 100, 320, 380, { d: 1, c: G, sw: 3 }), t(1510, 146, 'The internet', { c: G }),
    card(1505, 220, 270, 180, 'MCP server', ['run by a service']), ln(1300, 310, 1505, 310, { start: 1 }), lab(1405, 290, 'HTTPS', { c: G, s: 26 }));
  return svg(1840, 520, b); };

F.mcp_scope = () => { const b = [], C = [
    ['Local', '--scope local', ['Only you,', 'only in this project.'], '~/.claude.json', 1],
    ['Project', '--scope project', ['Everyone who works', 'in the project.'], '.mcp.json in the project root', 0],
    ['User', '--scope user', ['Only you,', 'in all your projects.'], '~/.claude.json', 1]];
  C.forEach((c, i) => { const x = 40 + i * 610, m = x + 270;
    b.push(box(x, 40, 540, 400), t(m, 116, c[0], { s: 44, b: 1, a: 'm' }), t(m, 170, c[1], { m: 1, s: 28, c: B, a: 'm' }), tl(m, 246, c[2], { a: 'm', s: 30 }),
      t(m, 362, 'Stored in', { c: G, a: 'm', s: 26 }), t(m, 402, c[3], { m: c[4], s: 28, a: 'm' })); });
  return svg(1840, 480, b); };

F.mcp_security = () => { const b = [];
  b.push(card(40, 120, 340, 180, 'Your files', ['and systems'], { c: G, sw: 3 }), card(580, 120, 320, 180, 'Claude', ['in the host']), card(1100, 120, 320, 180, 'MCP server', ['from a third party']),
    card(1500, 120, 300, 180, 'Content', ['from outside: web', 'pages, issues, docs'], { c: G, sw: 3 }),
    ln(380, 210, 580, 210, { start: 1 }), ln(900, 175, 1100, 175, { k: 'o' }), ln(1100, 245, 900, 245, { k: 'o' }), ln(1500, 210, 1420, 210, { k: 'g' }),
    dot(1000, 135, '1'), dot(1000, 285, '2'), dot(480, 170, '3'));
  [['1', 'The server receives everything Claude sends to it.'], ['2', 'The result can contain text that tries to steer Claude.'], ['3', 'A tool can change and delete things in your systems.']]
    .forEach((r, i) => b.push(dot(420, 400 + i * 66, r[0], 24), t(470, 410 + i * 66, r[1], { s: 30 })));
  return svg(1840, 600, b); };

F.mcp_cover = () => { const b = [], ys = [130, 315, 500], s = ['Files', 'Databases', 'Services'];
  ys.forEach((y, i) => b.push(ln(1040, 365, 1330, y + 50, { k: 'w', end: false, sw: 5 }), card(1330, y, 380, 100, s[i], [], { c: WH, f: D, tc: WH, ts: 38 })));
  b.push(ln(520, 365, 800, 365, { k: 'w', end: false, sw: 5 }), card(130, 275, 390, 180, 'Claude', [], { c: WH, f: D, tc: WH, ts: 50 }),
    `<circle cx="920" cy="365" r="130" fill="${WH}"/>`, t(920, 385, 'MCP', { s: 60, b: 1, c: D, a: 'm' }));
  return svg(1840, 730, b, D); };

// ------------------------------------------------------------------------------------------------ Skills
F.skill_folder = () => { const b = [], rows = ['weekly-report/', '├── SKILL.md', '├── scripts/', '│   └── fetch_numbers.py', '├── references/', '│   └── style-guide.md', '└── assets/', '    └── template.docx'];
  const note = { 1: ['The instructions.', 'The only file that must exist.'], 2: ['Scripts.', 'Claude runs them.'], 4: ['References.', 'Claude reads them when needed.'], 6: ['Templates and images.', 'Claude uses them in the result.'] };
  b.push(box(40, 40, 800, 560, { f: LG, c: L, sw: 3 }));
  rows.forEach((r, i) => { const y = 112 + i * 62; b.push(t(84, y, r, { m: 1, s: 34, b: i === 1 }));
    if (note[i]) b.push(ln(84 + r.length * 20.6 + 24, y - 11, 890, y - 11, { k: 'o', sw: 3, end: false, d: 1 }), `<circle cx="890" cy="${y - 11}" r="8" fill="${O}"/>`,
      `<text x="920" y="${y}" font-size="30"><tspan font-weight="bold" fill="${D}">${note[i][0]}</tspan><tspan fill="${G}"> ${note[i][1]}</tspan></text>`); });
  return svg(1840, 640, b); };

F.skill_md = () => { const b = [], rows = ['---', 'name: weekly-report', 'description: Writes the weekly report from', '  the sales numbers. Use when the user', '  asks for a weekly report.', '---', '', '# Weekly report', '',
    '1. Fetch the numbers with scripts/fetch_numbers.py.', '2. Write the report as references/style-guide.md says.', '3. Put the text in assets/template.docx.'];
  b.push(box(40, 40, 1010, 620, { c: G, sw: 3 }), box(62, 62, 966, 290, { sw: 4 }), box(62, 376, 966, 262, { c: G, sw: 3, d: 1 }));
  rows.forEach((r, i) => b.push(t(90, 110 + i * 44, r, { m: 1, s: 27 })));
  b.push(ln(1028, 200, 1090, 200, { k: 'o', end: false }), t(1110, 150, 'The frontmatter', { s: 38, b: 1 }), tl(1110, 200, ['The frontmatter holds the name and', 'the description of the skill. Claude', 'always has it in the conversation and', 'chooses a skill by its description.'], { s: 29, c: G }),
    ln(1028, 500, 1090, 500, { k: 'g', end: false }), t(1110, 450, 'The instructions', { s: 38, b: 1 }), tl(1110, 500, ['Claude reads the instructions', 'only when the skill is used.'], { s: 29, c: G }));
  return svg(1840, 700, b); };

F.skill_levels = () => { const b = [], R = [
    ['Level 1', 'always in the conversation', 560, 'Name and description', 'about 100 tokens per skill', O, WH, WH],
    ['Level 2', 'when the skill is used', 960, 'The instructions in SKILL.md', 'keep them under 500 lines', TINT, D, G],
    ['Level 3', 'when needed', 1380, 'Scripts, references and templates', 'no limit: Claude reads or runs one file at a time', WH, D, G]];
  R.forEach((r, i) => { const y = 50 + i * 180;
    b.push(t(50, y + 62, r[0], { s: 40, b: 1 }), t(50, y + 106, r[1], { s: 27, c: G }), box(420, y, r[2], 140, { f: r[5] }), t(456, y + 62, r[3], { s: 36, b: 1, c: r[6] }), t(456, y + 106, r[4], { s: 28, c: r[7] })); });
  return svg(1840, 600, b); };

F.skill_flow = () => { const b = [], S = [
    [['You ask for', 'something'], ['"Write the weekly', 'report."']], [['Claude picks', 'a skill'], ['Claude compares the task', 'with the descriptions.']], [['Claude reads', 'SKILL.md'], ['The instructions enter', 'the conversation.']],
    [['Claude follows', 'the instructions'], ['Claude reads files', 'and runs scripts.']], [['The result'], ['The report follows', 'your rules.']]];
  S.forEach((s, i) => { const x = 40 + i * 362, m = x + 156;
    if (i) b.push(ln(x - 46, 230, x - 4, 230, { k: 'o', sw: 5 }));
    b.push(box(x, 80, 312, 300), dot(x + 156, 80, String(i + 1), 32), tl(m, s[0].length === 1 ? 180 : 160, s[0], { s: 30, b: 1, a: 'm', lh: 40 }), tl(m, 276, s[1], { s: 23, c: G, a: 'm', lh: 34 })); });
  return svg(1840, 420, b); };

F.skill_locations = () => { const b = [], C = [
    ['Personal', '~/.claude/skills/', ['Applies to you,', 'in all projects.']], ['Project', '.claude/skills/', ['Applies to everyone who', 'works in the project.']],
    ['Plugin', 'skills/ in the plugin', ['Applies to everyone who', 'has installed the plugin.']], ['Organization', 'managed settings', ['Applies to all users', 'in the organization.']]];
  C.forEach((c, i) => { const x = 40 + i * 450, m = x + 205;
    b.push(box(x, 40, 410, 340), t(m, 116, c[0], { s: 42, b: 1, a: 'm' }), ln(x + 125, 144, x + 285, 144, { k: 'o', end: false }), t(m, 204, c[1], { m: i < 2, s: 27, c: B, a: 'm', b: 1 }), tl(m, 276, c[2], { a: 'm', s: 28, c: G })); });
  return svg(1840, 420, b); };

F.compare = () => { const b = [];
  b.push(card(100, 110, 440, 180, 'Skill', ['knowledge: how we do it'], { ts: 42 }), card(760, 110, 320, 180, 'Claude', [], { ts: 42, f: O, tc: WH }), card(1300, 110, 440, 180, 'MCP server', ['access: tools and data'], { ts: 42 }),
    ln(540, 200, 760, 200), t(650, 178, 'instructions', { c: G, a: 'm', s: 26 }), ln(1080, 200, 1300, 200, { start: 1 }), t(1190, 178, 'calls and results', { c: G, a: 'm', s: 26 }),
    tl(320, 366, ['A skill describes how', 'the work is done.'], { a: 'm', s: 30 }), tl(1520, 366, ['An MCP server gives access', 'to systems outside Claude.'], { a: 'm', s: 30 }),
    tl(920, 366, ['Claude uses both', 'in the same task.'], { a: 'm', s: 30, c: G }));
  return svg(1840, 460, b); };

F.skill_context = () => { const b = [];
  const bar = (y, title, segs) => { let x = 40; b.push(t(40, y - 24, title, { s: 34, b: 1 }));
    segs.forEach(s => { b.push(box(x, y, s[1], 120, { f: s[2], c: s[3] || D, sw: 3, rx: 0 }));
      if (s[4]) b.push(ln(x + s[1] / 2, y + 120, x + s[1] / 2, y + 150, { k: 'g', sw: 2, end: false }), t(x + s[1] / 2, y + 182, s[0], { a: 'm', s: 26, c: G }));
      else b.push(t(x + s[1] / 2, y + 70, s[0], { a: 'm', s: 28, c: s[5] || D })); x += s[1]; }); };
  bar(100, 'Before the skill is used', [['System prompt', 330, L], ['Descriptions of all skills', 90, O, D, 1], ['The conversation', 420, LG], ['Free space', 920, WH, D, 0, G]]);
  bar(400, 'When the skill is used', [['System prompt', 330, L], ['Descriptions of all skills', 90, O, D, 1], ['SKILL.md', 250, TINT], ['The conversation', 420, LG], ['Free space', 670, WH, D, 0, G]]);
  return svg(1840, 620, b); };

F.skill_loop = () => { const b = [];
  b.push(card(240, 50, 480, 140, 'Write a draft', ['SKILL.md with name and description']), card(1120, 50, 480, 140, 'Try it', ['on real tasks']),
    card(1120, 430, 480, 140, 'Read the result', ['Where did Claude go wrong?']), card(240, 430, 480, 140, 'Sharpen the instructions', ['Say why as well.']),
    ln(720, 120, 1120, 120, { k: 'o', sw: 5 }), ln(1360, 190, 1360, 430, { k: 'o', sw: 5 }), ln(1120, 500, 720, 500, { k: 'o', sw: 5 }), ln(480, 430, 480, 190, { k: 'o', sw: 5 }),
    tl(920, 300, ['Repeat until', 'the result is good.'], { a: 'm', s: 32, c: G, lh: 44 }));
  return svg(1840, 620, b); };

F.skill_cover = () => { const b = [], n = ['references/', 'scripts/', 'SKILL.md'];
  n.forEach((s, i) => { const x = 250 + i * 70, y = 150 + i * 90; b.push(box(x, y, 520, 250, { c: WH, f: i === 2 ? WH : D, sw: 5 }), t(x + 36, y + 62, s, { m: 1, s: 38, b: 1, c: i === 2 ? D : WH })); });
  [0, 1, 2].forEach(i => b.push(ln(430, 450 + i * 34, 430 + [300, 240, 180][i], 450 + i * 34, { k: 'd', sw: 6, end: false })));
  b.push(ln(960, 365, 1230, 365, { k: 'w', sw: 5 }), card(1240, 275, 390, 180, 'Claude', [], { c: WH, f: D, tc: WH, ts: 50 }));
  return svg(1840, 730, b, D); };

const dir = path.join(__dirname, '../img'), pi = process.argv.indexOf('--png'), png = pi > 0 && process.argv[pi + 1];
Object.keys(F).forEach(n => { const f = path.join(dir, n + '.svg'); fs.writeFileSync(f, F[n]());
  if (png) execFileSync('rsvg-convert', ['-w', '920', f, '-o', path.join(png, n + '.png')]); });
console.log(Object.keys(F).length, 'figures');
