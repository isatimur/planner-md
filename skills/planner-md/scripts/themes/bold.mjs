// Bold: a productivity planner with a loud voice. Black blocks, lime
// highlights, Anton numerals, mono labels, thick square borders.

const u = (n) => `calc(var(--u)*${n})`;
const GRID = `linear-gradient(var(--rule) ${u(0.12)},transparent ${u(0.12)}),linear-gradient(90deg,var(--rule) ${u(0.12)},transparent ${u(0.12)})`;

export default {
  id: 'bold',
  label: 'Bold',
  mood: 'Productivity with a loud voice: black header blocks, lime highlights, condensed numerals, thick borders.',
  fonts: ['Anton', 'Archivo:wght@400;500;700', 'Space+Mono:wght@400;700'],
  notes: 'grid',
  css: `
.theme-bold{--paper:#ffffff;--ink:#0c0c10;--soft:#4c4d56;--rule:#d9dae0;--dot:#9c9da8;--accent:#3524f0;--lime:#c8f51f;
  --f-display:"Anton","Impact","Arial Narrow Bold","Noto Sans Arabic",sans-serif;
  --f-body:"Archivo","Noto Sans Arabic","Noto Sans JP",system-ui,sans-serif;
  --f-label:"Space Mono","SF Mono",Menlo,monospace}
.theme-bold .hd{background:var(--ink);color:#fff;padding:${u(3)} ${u(4)};align-items:center;margin-inline:${u(-1)}}
.theme-bold .hd-orn{display:block;flex:none;width:${u(4)};height:${u(4)};background:var(--lime)}
.theme-bold .hd-title{font-weight:400;font-size:2.9em;text-transform:uppercase;letter-spacing:.015em;line-height:1}
.theme-bold .hd-title.long{font-size:1.9em}
.theme-bold .hd-sub{font-family:var(--f-label);font-weight:700;font-size:.8em;letter-spacing:.14em;text-transform:uppercase;color:var(--lime)}
.theme-bold .hd-day{font-weight:400;font-size:4.6em;color:var(--lime)}
.theme-bold .cd{color:#fff;background:var(--accent);display:inline-block;padding:.15em .55em;font-family:var(--f-label);font-weight:700;letter-spacing:.04em}
.theme-bold .crumb{color:#fff}
.theme-bold .crumb a{border:.3mm solid var(--lime);color:var(--lime);border-radius:0;font-family:var(--f-label);font-weight:700}
.theme-bold .ft{font-family:var(--f-label);letter-spacing:.1em;text-transform:uppercase;color:var(--ink);font-weight:700}
.theme-bold .ft .pg{background:var(--lime);padding:0 .6em}
.theme-bold h3{display:inline-block;align-self:flex-start;background:var(--lime);color:var(--ink);font-weight:700;padding:.15em .6em;letter-spacing:.14em;font-size:.66em}
.theme-bold .pat{background-image:${GRID};background-size:${u(5)} ${u(5)};background-position:0 0;border:.35mm solid var(--ink)}
.theme-bold .chk{border-width:.4mm;border-radius:0}
.theme-bold .hab{border-width:.4mm;border-radius:0}
.theme-bold .ln{border-bottom:.3mm solid var(--ink)}
.theme-bold .mgrid{border-top:.4mm solid var(--ink);border-inline-start:.4mm solid var(--ink);margin-top:${u(2)}}
.theme-bold .mh{font-weight:700;background:var(--ink);color:var(--lime);font-size:.6em;letter-spacing:.12em;border-inline-end:.4mm solid var(--ink)}
.theme-bold .mwk{border-bottom:.4mm solid var(--ink);border-inline-end:.4mm solid var(--ink);font-family:var(--f-label);font-weight:700;color:var(--ink);background:var(--lime)}
.theme-bold .md{border-bottom:.4mm solid var(--ink);border-inline-end:.4mm solid var(--ink)}
.theme-bold .md.pad{background:repeating-linear-gradient(135deg,#ececf0 0,#ececf0 .5mm,#fff .5mm,#fff 1.4mm)}
.theme-bold .md.wknd{background:#f0f0f4}
.theme-bold .md.hol{background:var(--lime)}
.theme-bold .md .n{font-weight:400;font-size:1.7em}
.theme-bold .md.hol .n{color:var(--ink)}
.theme-bold .lab{color:var(--ink);font-weight:500}
.theme-bold .lab.hol{color:var(--ink);font-weight:700}
.theme-bold .mkey li b{font-family:var(--f-display);font-weight:400;font-size:1.25em}
.theme-bold .mkey li.hol b{color:var(--ink);background:var(--lime);padding:0 .25em}
.theme-bold .wrow{border-bottom:.4mm solid var(--ink);grid-template-columns:${u(26)} minmax(0,1fr)}
.theme-bold .wk-h{border-top:.4mm solid var(--ink);margin-top:${u(2)}}
.theme-bold .wd{background:var(--ink);color:#fff}
.theme-bold .wd .n{color:var(--lime);font-weight:400;font-size:2.6em}
.theme-bold .wdn{color:#fff;font-family:var(--f-label);font-weight:700;font-size:.62em}
.theme-bold .wm{color:#fff;font-family:var(--f-label);font-weight:700;text-transform:uppercase}
.theme-bold .wrow.hol .wd .n{color:var(--lime)}
.theme-bold .wrow.hol .wcell{background-color:#f6ffd0}
.theme-bold .wrow.wknd .wcell{background-color:#f4f4f7}
.theme-bold .wcell.pat{border:0;border-inline-start:.4mm solid var(--ink)}
.theme-bold .wk-v{gap:0;border-top:.4mm solid var(--ink);border-inline-start:.4mm solid var(--ink);margin-top:${u(2)}}
.theme-bold .wcol{border-inline-end:.4mm solid var(--ink);border-bottom:.4mm solid var(--ink)}
.theme-bold .wpair{border-inline-end:0}
.theme-bold .wch{background:var(--ink);color:#fff}
.theme-bold .wch .n{color:var(--lime);font-weight:400;font-size:2.3em}
.theme-bold .wch .wdn{color:#fff;font-weight:700;font-size:.62em}
.theme-bold .wch .lab{color:#fff}
.theme-bold .wcb.pat{border:0}
.theme-bold .wcol.hol .wcb{background-color:#f6ffd0}
.theme-bold .wfoot{gap:${u(5)}}
.theme-bold .hgrid{margin-top:${u(2)};border-top:.4mm solid var(--ink);border-inline-start:.4mm solid var(--ink)}
.theme-bold .hn{background:var(--ink);color:#fff;border-inline-end:.3mm solid #fff;padding-bottom:${u(2)}}
.theme-bold .hn>span{font-weight:700;font-size:.78em;text-transform:uppercase;letter-spacing:.08em}
.theme-bold .hcorner{background:var(--lime);border-inline-end:.4mm solid var(--ink)}
.theme-bold .hc{border-bottom:.2mm solid var(--ink);border-inline-end:.4mm solid var(--ink)}
.theme-bold .hday{border-bottom:.2mm solid var(--ink);border-inline-end:.4mm solid var(--ink);font-family:var(--f-label);font-weight:700;color:var(--ink)}
.theme-bold .hday b{font-weight:400;font-size:1.35em}
.theme-bold .hday.wknd,.theme-bold .hc.wknd{background:#eef9b8}
.theme-bold .gwhy .txt{font-size:1.05em;border:.4mm solid var(--ink);padding:.7em .9em;flex:1}
.theme-bold .gprog .chk{border-radius:0}
.theme-bold .gprog li{font-family:var(--f-label);font-weight:700;color:var(--ink)}
.theme-bold .gsteps .txt{border-bottom:.3mm solid var(--ink)}
.theme-bold .dev li{font-family:var(--f-label);font-weight:700;background:var(--lime);color:var(--ink);padding:.1em .6em}
.theme-bold.pg-cover{--paper:#0c0c10;--ink:#ffffff;--soft:#b6b7c0;--accent:#c8f51f}
.theme-bold .cover{padding-top:${u(2)}}
.theme-bold .cv-range{font-family:var(--f-label);font-weight:700;color:var(--lime);letter-spacing:.2em}
.theme-bold .cv-title{font-weight:400;font-size:6.2em;text-transform:uppercase;line-height:.92;letter-spacing:.005em}
.theme-bold .cv-sub{font-family:var(--f-label);font-size:1em;font-weight:700;color:#fff;text-transform:uppercase;letter-spacing:.06em}
.theme-bold .cv-year{align-self:flex-start;background:var(--lime);color:#0c0c10;font-family:var(--f-display);font-size:2.6em;letter-spacing:.06em;padding:.1em .45em}
.theme-bold .orn.o1{top:${u(-26)};inset-inline-end:${u(-30)};width:${u(92)};height:${u(92)};background:var(--lime);border-radius:50%}
.theme-bold .orn.o2{top:${u(34)};inset-inline-end:${u(-6)};width:${u(52)};height:${u(52)};background:repeating-linear-gradient(135deg,#fff 0,#fff .5mm,transparent .5mm,transparent 2.4mm)}
.theme-bold .orn.o3{display:none}
`,
};
