// Washi: Japanese stationery. Indigo ink on cool white paper, hairline rules,
// a Mincho serif for numerals and one red stripe, like a hanko seal.
// Every size scales with --u (1 mm on A5), so the layout holds on any paper.

const u = (n) => `calc(var(--u)*${n})`;
const LINES = `linear-gradient(to top,var(--rule) ${u(0.13)},transparent ${u(0.13)})`;

export default {
  id: 'washi',
  label: 'Washi',
  mood: 'Japanese stationery: indigo hairlines, Mincho numerals, one red seal stripe. Quiet and exact.',
  fonts: ['Shippori+Mincho:wght@400;500;600', 'Zen+Kaku+Gothic+New:wght@400;500;700'],
  notes: 'lines',
  css: `
.theme-washi{--paper:#fcfcfa;--ink:#1f2b45;--soft:#7a8397;--rule:#dde1e9;--dot:#c6ccd9;--accent:#c93a2b;
  --f-display:"Shippori Mincho","Hiragino Mincho ProN","Noto Serif JP","Iowan Old Style",Georgia,serif;
  --f-body:"Zen Kaku Gothic New","Hiragino Kaku Gothic ProN","Noto Sans JP","Noto Sans Arabic",system-ui,sans-serif;
  --f-label:"Zen Kaku Gothic New","Hiragino Kaku Gothic ProN","Noto Sans JP",system-ui,sans-serif}
.theme-washi .hd{padding-bottom:${u(3)};border-bottom:.15mm solid var(--ink);align-items:flex-end}
.theme-washi .hd-orn{display:block;flex:none;width:${u(1.2)};align-self:stretch;background:var(--accent);margin-bottom:${u(3)}}
.theme-washi .hd-title{font-weight:500;font-size:2.5em;letter-spacing:.03em}
.theme-washi .hd-sub{letter-spacing:.16em;font-size:.78em;text-transform:uppercase}
.theme-washi .hd-day{font-weight:500;font-size:4.4em}
.theme-washi .hd-day::after{content:"";display:inline-block;width:.16em;height:.16em;border-radius:50%;background:var(--accent);margin-inline-start:.05em}
.theme-washi .crumb a{border-color:var(--rule);border-radius:0}
.theme-washi h3{font-weight:500;letter-spacing:.2em;font-size:.64em;padding-bottom:.45em;border-bottom:.12mm solid var(--rule)}
.theme-washi .pat{background-image:${LINES};background-size:100% ${u(7)};background-position:left bottom}
.theme-washi .chk{border-width:.14mm;border-radius:.4mm}
.theme-washi .hab{border-width:.14mm;border-radius:50%;border-color:var(--soft)}
.theme-washi .ln{border-bottom-width:.12mm}
.theme-washi .mh{border-bottom:.1mm solid var(--rule);font-weight:500}
.theme-washi .md{border-bottom:.1mm solid var(--rule)}
.theme-washi .md .n{font-weight:500;font-size:1.3em}
.theme-washi .md.wknd .n{color:#6d7eac}
.theme-washi .md.hol .n{color:var(--accent)}
.theme-washi .mwk{color:var(--accent)}
.theme-washi .wrow{border-bottom:.1mm solid var(--rule)}
.theme-washi .wd{border-inline-end:.1mm solid var(--rule)}
.theme-washi .wd .n{font-weight:500}
.theme-washi .wrow.wknd .n{color:#6d7eac}
.theme-washi .wrow.hol .n{color:var(--accent)}
.theme-washi .wcol{border-inline-start:.1mm solid var(--rule)}
.theme-washi .wk-v{border-bottom:.1mm solid var(--rule)}
.theme-washi .wch{border-bottom:.1mm solid var(--rule)}
.theme-washi .wch .n{font-weight:500}
.theme-washi .wcol.wknd .n{color:#6d7eac}
.theme-washi .wcol.hol .n{color:var(--accent)}
.theme-washi .wpair .wcol+.wcol{border-top:.1mm solid var(--rule)}
.theme-washi .hc{border-bottom:.1mm solid var(--rule);border-inline-start:.1mm solid var(--rule)}
.theme-washi .hday{border-bottom:.1mm solid var(--rule)}
.theme-washi .hday.wknd{color:#6d7eac}
.theme-washi .hc.wknd{background:#f4f5f9}
.theme-washi .hn>span{font-weight:500}
.theme-washi .gprog .chk{border-radius:.3mm}
.theme-washi .cover{padding-inline-start:${u(10)}}
.theme-washi .cv-title{font-weight:500;font-size:3.6em;letter-spacing:.04em;line-height:1.12}
.theme-washi .cv-sub{letter-spacing:.06em}
.theme-washi .cv-range{letter-spacing:.3em}
.theme-washi .cv-year{font-family:var(--f-display);font-size:1.4em;letter-spacing:.3em}
.theme-washi .orn.o1{inset-block:0;inset-inline-start:0;width:.2mm;background:var(--ink)}
.theme-washi .orn.o2{top:${u(40)};inset-inline-end:${u(22)};width:${u(11)};height:${u(11)};background:var(--accent);border-radius:.6mm}
.theme-washi .orn.o3{top:${u(12)};inset-inline-end:${u(-16)};width:${u(72)};height:${u(72)};border:.45mm solid var(--rule);border-radius:50%}
`,
};
