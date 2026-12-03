// Dot grid: a bullet-journal spread. A dotted page, rounded cells,
// hand-lettered headings on a highlighter swash, and teal ink.

const u = (n) => `calc(var(--u)*${n})`;
const DOTS = `radial-gradient(circle,var(--dot) ${u(0.17)},transparent ${u(0.23)})`;

export default {
  id: 'dotgrid',
  label: 'Dot grid',
  mood: 'Bullet-journal spread: a dotted page, hand-lettered headings, a yellow highlighter swash.',
  fonts: ['Caveat+Brush', 'Caveat:wght@500;700', 'Nunito:wght@400;600;700'],
  notes: 'dot',
  css: `
.theme-dotgrid{--paper:#fefefc;--ink:#262b31;--soft:#68737a;--rule:#c9d4d5;--dot:#a9b7ba;--accent:#0f766e;--hl:#ffe36e;
  --f-display:"Caveat Brush","Caveat","Segoe Print","Bradley Hand",cursive;
  --f-body:"Nunito","Noto Sans Arabic","Noto Sans JP",system-ui,sans-serif;
  --f-label:"Caveat","Caveat Brush","Segoe Print",cursive;
  background-image:${DOTS};background-size:${u(5)} ${u(5)};background-position:${u(2.5)} ${u(2.5)}}
.theme-dotgrid .hd-title{display:inline-block;max-width:100%;padding:0 .25em;transform:rotate(-1.2deg);font-size:2.9em;font-weight:400;
  background:linear-gradient(transparent 52%,var(--hl) 52%,var(--hl) 92%,transparent 92%)}
.theme-dotgrid .hd-title.long{font-size:2em}
.theme-dotgrid .hd-sub{font-family:var(--f-label);font-size:1.45em;font-weight:700;color:var(--accent);margin-top:.1em;padding-inline-start:.4em}
.theme-dotgrid .hd-day{font-size:5.2em;color:var(--accent);font-weight:400;transform:rotate(-3deg)}
.theme-dotgrid .crumb a{border:.25mm solid var(--accent);color:var(--accent);background:var(--paper)}
.theme-dotgrid .cd{font-family:var(--f-label);font-size:1.3em;font-weight:700;padding-inline-start:.4em}
.theme-dotgrid .ft{color:var(--soft)}
.theme-dotgrid h3{font-size:1.45em;font-weight:700;letter-spacing:.01em;text-transform:none;color:var(--accent);margin-bottom:.25em}
.theme-dotgrid .pat{border:.25mm solid var(--rule);border-radius:${u(1.6)};background-color:rgba(255,255,255,.35)}
.theme-dotgrid .chk{border-color:var(--accent);border-radius:${u(.9)};border-width:.3mm;background:var(--paper)}
.theme-dotgrid .hab{border-color:var(--accent);border-width:.3mm;border-radius:50%;background:var(--paper)}
.theme-dotgrid .ln{border-bottom:.25mm dotted var(--soft)}
.theme-dotgrid .mgrid{gap:${u(1.2)}}
.theme-dotgrid .mh{font-family:var(--f-label);font-size:1.15em;font-weight:700;letter-spacing:.02em;text-transform:none;color:var(--accent);padding:0}
.theme-dotgrid .md{border:.25mm solid var(--rule);border-radius:${u(1.6)};background:rgba(255,255,255,.55)}
.theme-dotgrid .md.pad{border:0;background:none}
.theme-dotgrid .md.wknd{background:rgba(15,118,110,.09)}
.theme-dotgrid .md .n{font-size:1.5em;font-weight:400;align-self:flex-start}
.theme-dotgrid .md.hol .n{background:linear-gradient(transparent 55%,var(--hl) 55%);color:var(--ink);padding:0 .15em}
.theme-dotgrid .mwk{font-family:var(--f-label);font-size:1.05em;font-weight:700;color:var(--accent)}
.theme-dotgrid .mkey li b{font-family:var(--f-label);font-size:1.3em}
.theme-dotgrid .wk-h{gap:${u(1.4)}}
.theme-dotgrid .wrow{grid-template-columns:${u(25)} minmax(0,1fr)}
.theme-dotgrid .wd .n{font-size:2.6em;font-weight:400;color:var(--accent)}
.theme-dotgrid .wdn{font-family:var(--f-label);font-size:1.15em;font-weight:700;letter-spacing:.01em;text-transform:none;color:var(--ink)}
.theme-dotgrid .wrow.wknd .wcell{background-color:rgba(15,118,110,.09)}
.theme-dotgrid .wrow.hol .n{background:linear-gradient(transparent 58%,var(--hl) 58%);color:var(--ink)}
.theme-dotgrid .wk-v{gap:${u(1.2)}}
.theme-dotgrid .wcol{gap:${u(.8)}}
.theme-dotgrid .wch{padding:${u(.8)} ${u(1.2)} 0}
.theme-dotgrid .wch .n{font-size:2.3em;font-weight:400;color:var(--accent)}
.theme-dotgrid .wcol.hol .n{background:linear-gradient(transparent 58%,var(--hl) 58%);color:var(--ink)}
.theme-dotgrid .wpair{gap:${u(1.2)}}
.theme-dotgrid .wdn{white-space:nowrap}
.theme-dotgrid .hgrid{gap:0}
.theme-dotgrid .hc{border-bottom:.2mm dotted var(--dot)}
.theme-dotgrid .hday{border-bottom:.2mm dotted var(--dot);font-family:var(--f-label);font-size:1em;font-weight:700}
.theme-dotgrid .hday b{font-size:1.3em;color:var(--accent);font-weight:400}
.theme-dotgrid .hc.wknd,.theme-dotgrid .hday.wknd{background:rgba(15,118,110,.09)}
.theme-dotgrid .hn>span{font-family:var(--f-label);font-size:1.15em;font-weight:700;letter-spacing:0}
.theme-dotgrid .gprog .chk{border-radius:${u(1.2)}}
.theme-dotgrid .gsteps .txt{border-bottom:.25mm dotted var(--soft)}
.theme-dotgrid .cv-range{font-family:var(--f-label);font-size:1.5em;font-weight:700;letter-spacing:.02em;text-transform:none;color:var(--accent)}
.theme-dotgrid .cv-title{font-size:5.4em;font-weight:400;line-height:.95;transform:rotate(-2deg);transform-origin:left bottom;max-width:90%}
.theme-dotgrid .cv-title span{padding:0 .12em;background:linear-gradient(transparent 55%,var(--hl) 55%,var(--hl) 94%,transparent 94%);-webkit-box-decoration-break:clone;box-decoration-break:clone}
.theme-dotgrid .cv-sub{font-family:var(--f-label);font-size:1.9em;font-weight:700;color:var(--ink);line-height:1.05}
.theme-dotgrid .cv-year{font-family:var(--f-display);font-size:2.2em;letter-spacing:.04em;color:var(--accent)}
.theme-dotgrid .orn.o1{top:${u(30)};inset-inline-end:${u(-14)};width:${u(58)};height:${u(58)};border-radius:50%;border:.7mm solid var(--accent);opacity:.9}
.theme-dotgrid .orn.o2{top:${u(76)};inset-inline-end:${u(30)};width:${u(14)};height:${u(14)};border-radius:50%;background:var(--hl)}
.theme-dotgrid .orn.o3{top:${u(6)};inset-inline-end:${u(2)};width:${u(26)};height:${u(26)};border-radius:50%;border:.5mm dotted var(--accent)}
`,
};
