// Academic: a term diary. Garamond small capitals, oxblood accents, full
// ruled cells and double rules, set like a university calendar.

const u = (n) => `calc(var(--u)*${n})`;
const LINES = `linear-gradient(to top,var(--rule) ${u(0.14)},transparent ${u(0.14)})`;

export default {
  id: 'academic',
  label: 'Academic',
  mood: 'A university term diary: Garamond small capitals, double rules, ruled cells, oxblood accents.',
  fonts: ['EB+Garamond:ital,wght@0,400;0,500;0,600;1,400', 'Source+Sans+3:wght@400;600'],
  notes: 'lines',
  css: `
.theme-academic{--paper:#fdfdfb;--ink:#1a1b22;--soft:#5d606c;--rule:#c8cbd4;--dot:#b3b7c3;--accent:#7b1e2e;
  --f-display:"EB Garamond","Cormorant Garamond",Garamond,"Times New Roman","Noto Naskh Arabic","Noto Serif JP",serif;
  --f-body:"Source Sans 3","Source Sans Pro","Noto Sans Arabic","Noto Sans JP",system-ui,sans-serif;
  --f-label:"EB Garamond","Cormorant Garamond",Garamond,"Times New Roman",serif}
.theme-academic .hd{padding:${u(2.4)} 0 ${u(2.2)};border-top:.9mm solid var(--ink);border-bottom:.2mm solid var(--ink);align-items:center}
.theme-academic .hd::after{content:"";position:absolute;inset-inline:0;bottom:${u(-1.2)};height:0;border-bottom:.2mm solid var(--ink)}
.theme-academic .hd-main{padding-top:.1em}
.theme-academic .hd-title{font-weight:500;font-size:2.6em;font-variant:small-caps;letter-spacing:.07em}
.theme-academic .hd-title.long{font-size:1.8em}
.theme-academic .hd-sub{font-family:var(--f-display);font-style:italic;font-size:1.2em;color:var(--accent);letter-spacing:.03em}
.theme-academic .hd-day{font-weight:500;font-size:4.6em;font-variant-numeric:oldstyle-nums;color:var(--accent)}
.theme-academic .crumb a{border:0;border-bottom:.15mm solid var(--soft);border-radius:0;padding:0 .2em;font-variant:small-caps;letter-spacing:.04em}
.theme-academic .ft{justify-content:center;gap:2em;letter-spacing:.14em;font-variant:small-caps;font-family:var(--f-display);font-size:.85em}
.theme-academic .ft .t{flex:none;max-width:60%}
.theme-academic h3{font-family:var(--f-display);font-weight:600;font-size:.95em;font-variant:small-caps;text-transform:none;letter-spacing:.1em;color:var(--accent);border-bottom:.15mm solid var(--ink);padding-bottom:.15em;margin-bottom:.5em}
.theme-academic .pat{background-image:${LINES};background-size:100% ${u(7)};background-position:left bottom}
.theme-academic .chk{border-width:.18mm;border-radius:0}
.theme-academic .hab{border-width:.18mm;border-radius:50%}
.theme-academic .mgrid{border-top:.3mm solid var(--ink);border-inline-start:.15mm solid var(--rule)}
.theme-academic .mh{font-family:var(--f-display);font-variant:small-caps;text-transform:none;font-size:.95em;letter-spacing:.08em;border-bottom:.3mm solid var(--ink);border-inline-end:.15mm solid var(--rule);color:var(--ink)}
.theme-academic .md{border-bottom:.15mm solid var(--rule);border-inline-end:.15mm solid var(--rule)}
.theme-academic .md.pad{background:#f4f4f1}
.theme-academic .md.wknd{background:#f7f2f2}
.theme-academic .md .n{font-weight:500;font-size:1.3em;font-variant-numeric:oldstyle-nums}
.theme-academic .mwk{font-family:var(--f-display);font-style:italic;font-size:.8em;color:var(--accent);border-bottom:.15mm solid var(--rule);border-inline-end:.15mm solid var(--rule)}
.theme-academic .lab{font-family:var(--f-body)}
.theme-academic .mkey li b{font-family:var(--f-display);font-variant-numeric:oldstyle-nums}
.theme-academic .wk-h{border-top:.3mm solid var(--ink)}
.theme-academic .wrow{border-bottom:.15mm solid var(--rule)}
.theme-academic .wd{border-inline-end:.15mm solid var(--ink);background:#f8f8f5}
.theme-academic .wd .n{font-weight:500;font-variant-numeric:oldstyle-nums}
.theme-academic .wdn{font-family:var(--f-display);font-variant:small-caps;text-transform:none;font-size:.95em;letter-spacing:.06em;color:var(--ink)}
.theme-academic .wrow.wknd .wd{background:#f3eded}
.theme-academic .wk-v{border-top:.3mm solid var(--ink);border-bottom:.15mm solid var(--rule)}
.theme-academic .wcol{border-inline-end:.15mm solid var(--rule)}
.theme-academic .wch{border-bottom:.2mm solid var(--ink);background:#f8f8f5}
.theme-academic .wch .n{font-weight:500;font-variant-numeric:oldstyle-nums}
.theme-academic .wcol.wknd .wch{background:#f3eded}
.theme-academic .wpair .wcol+.wcol{border-top:.2mm solid var(--ink)}
.theme-academic .hgrid{border-top:.3mm solid var(--ink)}
.theme-academic .hn{border-bottom:.2mm solid var(--ink)}
.theme-academic .hn>span{font-family:var(--f-display);font-variant:small-caps;font-size:.95em}
.theme-academic .hc{border-bottom:.12mm solid var(--rule);border-inline-start:.12mm solid var(--rule)}
.theme-academic .hday{border-bottom:.12mm solid var(--rule);font-family:var(--f-display)}
.theme-academic .hday b{font-variant-numeric:oldstyle-nums;font-weight:500}
.theme-academic .hc.wknd,.theme-academic .hday.wknd{background:#f7f2f2}
.theme-academic .cover{align-items:center;text-align:center;padding:${u(9)} ${u(4)}}
.theme-academic .cv-range{margin-bottom:auto;font-family:var(--f-display);font-variant:small-caps;text-transform:none;letter-spacing:.2em;font-size:1.1em}
.theme-academic .cv-title{margin-top:0;font-weight:500;font-size:3.6em;font-variant:small-caps;letter-spacing:.05em;line-height:1.05}
.theme-academic .cv-sub{font-family:var(--f-display);font-style:italic;font-size:1.5em;color:var(--accent);margin-inline:auto}
.theme-academic .cv-year{margin-top:auto;font-family:var(--f-display);font-size:1.6em;letter-spacing:.3em;font-variant-numeric:oldstyle-nums}
.theme-academic .orn.o1{inset:0;border:.7mm solid var(--ink)}
.theme-academic .orn.o2{inset:${u(2.2)};border:.15mm solid var(--ink)}
.theme-academic .orn.o3{top:${u(26)};inset-inline-start:calc(50% - ${u(3)});width:${u(6)};height:${u(6)};background:var(--accent);transform:rotate(45deg)}
`,
};
