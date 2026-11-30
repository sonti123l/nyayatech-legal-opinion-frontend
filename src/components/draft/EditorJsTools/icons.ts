// Shared 24px line icons (lucide-style) used by every EditorJS tool so menus look consistent.
const svg = (paths: string, size = 18) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${paths}</svg>`;

export const ICONS = {
  heading1: svg('<path d="M4 12h8"/><path d="M4 18V6"/><path d="M12 18V6"/><path d="m17 12 3-2v8"/>'),
  heading2: svg('<path d="M4 12h8"/><path d="M4 18V6"/><path d="M12 18V6"/><path d="M21 18h-4c0-4 4-3 4-6 0-1.5-2-2.5-4-1"/>'),
  heading3: svg('<path d="M4 12h8"/><path d="M4 18V6"/><path d="M12 18V6"/><path d="M17.5 10.5c1.7-1 3.5 0 3.5 1.5a2 2 0 0 1-2 2"/><path d="M17 17.5c2 1.5 4 .3 4-1.5a2 2 0 0 0-2-2"/>'),
  alignLeft: svg('<path d="M15 12H3"/><path d="M17 18H3"/><path d="M21 6H3"/>'),
  alignCenter: svg('<path d="M17 12H7"/><path d="M19 18H5"/><path d="M21 6H3"/>'),
  alignRight: svg('<path d="M21 12H9"/><path d="M21 18H7"/><path d="M21 6H3"/>'),
  alignJustify: svg('<path d="M3 12h18"/><path d="M3 18h18"/><path d="M3 6h18"/>'),
  indent: svg('<path d="M21 12H11"/><path d="M21 18H11"/><path d="M21 6H11"/><path d="m3 8 4 4-4 4"/>'),
  outdent: svg('<path d="M21 12H11"/><path d="M21 18H11"/><path d="M21 6H11"/><path d="m7 8-4 4 4 4"/>'),
  underline: svg('<path d="M6 4v6a6 6 0 0 0 12 0V4"/><line x1="4" x2="20" y1="20" y2="20"/>'),
  strike: svg('<path d="M16 4H9a3 3 0 0 0-2.83 4"/><path d="M14 12a4 4 0 0 1 0 8H6"/><line x1="4" x2="20" y1="12" y2="12"/>'),
  highlight: svg('<path d="m9 11-6 6v3h9l3-3"/><path d="m22 12-4.6 4.6a2 2 0 0 1-2.8 0l-5.2-5.2a2 2 0 0 1 0-2.8L14 4"/>'),
  textColor: svg('<path d="M4 20h16"/><path d="m6 16 6-12 6 12"/><path d="M8 12h8"/>'),
  sparkles: svg('<path d="M9.94 14.06 4 20"/><path d="M12 3v3"/><path d="M18.36 5.64l-2.12 2.12"/><path d="M21 12h-3"/><path d="M12 9l1.5 3L17 13.5 13.5 15 12 18l-1.5-3L7 13.5 10.5 12z"/>'),
  divider: svg('<path d="M3 12h18"/><path d="M8 6h8"/><path d="M8 18h8"/>'),
  pageBreak: svg('<path d="M4 4v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V4"/><path d="M4 20v-4a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v4"/><path d="M2 12h2"/><path d="M8 12h2"/><path d="M14 12h2"/><path d="M20 12h2"/>'),
  improve: svg('<path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3Z"/>'),
  formal: svg('<path d="m14 13-7.5 7.5c-.8.8-2.2.8-3 0s-.8-2.2 0-3L11 10"/><path d="m16 16 6-6"/><path d="m8 8 6-6"/><path d="m9 7 8 8"/><path d="m21 11-8-8"/>'),
  shorten: svg('<path d="m7 20 5-5 5 5"/><path d="m7 4 5 5 5-5"/>'),
  expand: svg('<path d="m7 15 5 5 5-5"/><path d="m7 9 5-5 5 5"/>'),
  reword: svg('<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/>'),
  removeFormat: svg('<path d="M4 7V4h16v3"/><path d="M5 20h6"/><path d="M13 4 8 20"/><path d="m15 15 5 5"/><path d="m20 15-5 5"/>'),
};

export const swatch = (color: string, kind: "text" | "bg") =>
  kind === "text"
    ? `<span class="nt-swatch nt-swatch--text" style="color:${color}">A</span>`
    : `<span class="nt-swatch nt-swatch--bg" style="background:${color}"></span>`;
