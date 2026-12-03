// Linen: a luxe desk diary. Woven stone paper, bottle-green ink, a double
// gold frame, Cormorant italics and wide-set Jost capitals. The cover is
// bottle green with gold type.

const u = (n) => `calc(var(--u)*${n})`;
const WEAVE = `repeating-linear-gradient(0deg,rgba(70,60,40,.045) 0,rgba(70,60,40,.045) .22mm,transparent .22mm,transparent .55mm),repeating-linear-gradient(90deg,rgba(70,60,40,.035) 0,rgba(70,60,40,.035) .22mm,transparent .22mm,transparent .55mm)`;
const LINES = `linear-gradient(to top,var(--rule) ${u(0.13)},transparent ${u(0.13)})`;

export default {
  id: 'linen',
  label: 'Luxe linen',
  mood: 'A desk diary in woven stone paper: bottle-green ink, a double gold frame, italic numerals.',
  fonts: ['Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400;1,500;1,600', 'Jost:wght@400;500'],
  notes: 'lines',
  css: `
.theme-linen{--paper:#ecebe6;--ink:#1f3530;--soft:#707569;--rule:#cdc5b0;--dot:#b9b199;--accent:#9a7430;--gold:#b08d45;
  --f-display:"Cormorant Garamond","Cormorant","Playfair Display",Garamond,"Noto Naskh Arabic","Noto Serif JP",serif;
  --f-body:"Jost","Noto Sans Arabic","Noto Sans JP",system-ui,sans-serif;
  --f-label:"Jost","Noto Sans Arabic","Noto Sans JP",system-ui,sans-serif;
  background-image:${WEAVE}}
.theme-linen::before{content:"";position:absolute;inset:4mm;border:.28mm solid var(--gold);pointer-events:none;z-index:3}
.theme-linen::after{content:"";position:absolute;inset:5.2mm;border:.1mm solid var(--gold);pointer-events:none;z-index:3}
.theme-linen .inner{padding-top:${u(14)};padding-bottom:${u(10)}}
.theme-linen .hd{padding-bottom:${u(3)};border-bottom:.2mm solid var(--gold)}
.theme-linen .hd-title{font-style:italic;font-weight:500;font-size:3em;letter-spacing:.01em}
.theme-linen .hd-title.long{font-size:2em}
.theme-linen .hd-sub{font-family:var(--f-label);font-size:.7em;letter-spacing:.34em;text-transform:uppercase;color:var(--accent)}
.theme-linen .hd-day{font-style:italic;font-weight:500;font-size:5em;color:var(--accent)}
.theme-linen .crumb a{border-color:var(--gold);color:var(--accent);border-radius:0;font-size:.95em}
.theme-linen .cd{font-family:var(--f-display);font-style:italic;font-size:1.1em;font-weight:500;color:var(--accent)}
.theme-linen .ft{justify-content:center;gap:2em;letter-spacing:.3em;text-transform:uppercase;font-size:.58em;color:var(--accent)}
.theme-linen .ft .t{flex:none;max-width:60%}
.theme-linen h3{font-weight:500;letter-spacing:.36em;font-size:.6em;color:var(--accent);padding-bottom:.55em;border-bottom:.12mm solid var(--gold)}
.theme-linen .pat{background-image:${LINES};background-size:100% ${u(7)};background-position:left bottom}
.theme-linen .chk{border-color:var(--gold);border-width:.2mm;border-radius:0;transform:rotate(45deg) scale(.78)}
.theme-linen .hab{border-color:var(--gold);border-width:.22mm;border-radius:50%;box-shadow:0 0 0 .35mm var(--paper),0 0 0 .5mm var(--rule)}
.theme-linen .ln{border-bottom-color:var(--rule)}
.theme-linen .mh{color:var(--accent);letter-spacing:.3em;font-size:.58em;border-bottom:.15mm solid var(--gold)}
.theme-linen .md{border-bottom:.12mm solid var(--rule)}
.theme-linen .md .n{font-style:italic;font-weight:500;font-size:1.5em}
.theme-linen .md.wknd .n{color:var(--accent)}
.theme-linen .md.hol .n{color:var(--accent);text-decoration:underline;text-decoration-color:var(--gold);text-underline-offset:.15em}
.theme-linen .mwk{font-family:var(--f-display);font-style:italic;font-size:.9em;color:var(--gold)}
.theme-linen .lab{font-family:var(--f-body)}
.theme-linen .mkey li b{font-family:var(--f-display);font-style:italic;font-size:1.2em}
.theme-linen .wrow{border-bottom:.12mm solid var(--rule)}
.theme-linen .wd{border-inline-end:.12mm solid var(--gold)}
.theme-linen .wd .n{font-style:italic;font-weight:500;font-size:2.4em}
.theme-linen .wdn{letter-spacing:.24em;font-size:.58em;color:var(--accent)}
.theme-linen .wrow.hol .n,.theme-linen .wcol.hol .n{color:var(--accent)}
.theme-linen .wcol{border-inline-start:.12mm solid var(--rule)}
.theme-linen .wk-v{border-top:.15mm solid var(--gold);border-bottom:.12mm solid var(--rule)}
.theme-linen .wch{border-bottom:.12mm solid var(--gold)}
.theme-linen .wch .n{font-style:italic;font-weight:500;font-size:2.1em}
.theme-linen .wpair .wcol+.wcol{border-top:.12mm solid var(--gold)}
.theme-linen .hgrid{border-top:.15mm solid var(--gold)}
.theme-linen .hn{border-bottom:.12mm solid var(--gold)}
.theme-linen .hn>span{font-family:var(--f-display);font-style:italic;font-size:1em;letter-spacing:.02em}
.theme-linen .hc{border-bottom:.1mm solid var(--rule);border-inline-start:.1mm solid var(--rule)}
.theme-linen .hday{border-bottom:.1mm solid var(--rule)}
.theme-linen .hday b{font-style:italic;font-weight:500}
.theme-linen .hday.wknd,.theme-linen .hc.wknd{background:rgba(176,141,69,.09)}
.theme-linen .gwhy .txt{font-family:var(--f-display);font-style:italic;font-size:1.25em}
.theme-linen.pg-cover{--paper:#1d3a33;--ink:#efe6cf;--soft:#c3bb9f;--accent:#d8b970;--gold:#d8b970;--rule:#3b5a52;background-image:repeating-linear-gradient(0deg,rgba(255,255,255,.03) 0,rgba(255,255,255,.03) .22mm,transparent .22mm,transparent .55mm),repeating-linear-gradient(90deg,rgba(255,255,255,.025) 0,rgba(255,255,255,.025) .22mm,transparent .22mm,transparent .55mm)}
.theme-linen .cover{align-items:center;text-align:center;padding:${u(8)} ${u(2)}}
.theme-linen .cv-range{margin-bottom:auto;letter-spacing:.34em;font-size:.68em;color:var(--accent)}
.theme-linen .cv-title{margin-top:0;font-style:italic;font-weight:500;font-size:4.6em;line-height:1}
.theme-linen .cv-sub{font-family:var(--f-display);font-style:italic;font-size:1.5em;margin-inline:auto}
.theme-linen .cv-year{margin-top:auto;letter-spacing:.5em;font-size:.9em;color:var(--accent)}
.theme-linen .orn.o1{top:${u(30)};inset-inline-start:calc(50% - ${u(18)});width:${u(36)};height:0;border-top:.25mm solid var(--gold)}
.theme-linen .orn.o2{top:${u(27.5)};inset-inline-start:calc(50% - ${u(2.5)});width:${u(5)};height:${u(5)};background:var(--paper);border:.25mm solid var(--gold);transform:rotate(45deg)}
.theme-linen .orn.o3{display:none}
`,
};
