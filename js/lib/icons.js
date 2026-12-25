/* Kumpulan ikon (gaya lucide) dan komponen Icon */
"use strict";
const ICONS = { "RotateCcw": [["path", { "d": "M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" }], ["path", { "d": "M3 3v5h5" }]], "CandlePlus": [["path", { "d": "M5 3v3" }], ["rect", { "x": 3, "y": 6, "width": 4, "height": 11, "rx": 1 }], ["path", { "d": "M5 17v3" }], ["path", { "d": "M12 8v2" }], ["rect", { "x": 10, "y": 10, "width": 4, "height": 7, "rx": 1 }], ["path", { "d": "M12 17v2" }], ["path", { "d": "M19 3v6" }], ["path", { "d": "M16 6h6" }]], "Activity": [["polyline", { "points": "22 12 18 12 15 21 9 3 6 12 2 12" }]], "ArrowDownRight": [["path", { "d": "M7 7l10 10" }], ["path", { "d": "M17 7v10H7" }]], "ArrowUpRight": [["path", { "d": "M7 17L17 7" }], ["path", { "d": "M7 7h10v10" }]], "BarChart3": [["path", { "d": "M3 3v18h18" }], ["path", { "d": "M18 17V9" }], ["path", { "d": "M13 17V5" }], ["path", { "d": "M8 17v-3" }]], "BookOpen": [["path", { "d": "M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" }], ["path", { "d": "M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" }]], "CalendarDays": [["rect", { "x": 3, "y": 4, "width": 18, "height": 18, "rx": 2 }], ["path", { "d": "M16 2v4" }], ["path", { "d": "M8 2v4" }], ["path", { "d": "M3 10h18" }], ["path", { "d": "M8 14h.01" }], ["path", { "d": "M12 14h.01" }], ["path", { "d": "M16 14h.01" }], ["path", { "d": "M8 18h.01" }], ["path", { "d": "M12 18h.01" }], ["path", { "d": "M16 18h.01" }]], "Camera": [["path", { "d": "M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3z" }], ["circle", { "cx": 12, "cy": 13, "r": 3 }]], "ChevronDown": [["path", { "d": "M6 9l6 6 6-6" }]], "ChevronLeft": [["path", { "d": "M15 18l-6-6 6-6" }]], "ChevronRight": [["path", { "d": "M9 18l6-6-6-6" }]], "CircleHelp": [["circle", { "cx": 12, "cy": 12, "r": 10 }], ["path", { "d": "M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" }], ["path", { "d": "M12 17h.01" }]], "ClipboardPaste": [["path", { "d": "M15 2H9a1 1 0 0 0-1 1v2c0 .6.4 1 1 1h6c.6 0 1-.4 1-1V3c0-.6-.4-1-1-1z" }], ["path", { "d": "M8 4H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2h-2" }]], "Cloud": [["path", { "d": "M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9z" }]], "Download": [["path", { "d": "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" }], ["path", { "d": "M7 10l5 5 5-5" }], ["path", { "d": "M12 15V3" }]], "FileJson": [["path", { "d": "M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" }], ["path", { "d": "M14 2v6h6" }], ["path", { "d": "M10 12a1 1 0 0 0-1 1v1a1 1 0 0 1-1 1 1 1 0 0 1 1 1v1a1 1 0 0 0 1 1" }], ["path", { "d": "M14 18a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1 1 1 0 0 1-1-1v-1a1 1 0 0 0-1-1" }]], "Filter": [["path", { "d": "M22 3H2l8 9.46V19l4 2v-8.54z" }]], "LineChart": [["path", { "d": "M3 3v18h18" }], ["path", { "d": "M19 9l-5 5-4-4-3 3" }]], "Plus": [["path", { "d": "M5 12h14" }], ["path", { "d": "M12 5v14" }]], "Search": [["circle", { "cx": 11, "cy": 11, "r": 8 }], ["path", { "d": "M21 21l-4.3-4.3" }]], "Settings2": [["path", { "d": "M20 7h-9" }], ["path", { "d": "M14 17H5" }], ["circle", { "cx": 17, "cy": 17, "r": 3 }], ["circle", { "cx": 7, "cy": 7, "r": 3 }]], "Share2": [["circle", { "cx": 18, "cy": 5, "r": 3 }], ["circle", { "cx": 6, "cy": 12, "r": 3 }], ["circle", { "cx": 18, "cy": 19, "r": 3 }], ["path", { "d": "M8.59 13.51l6.83 3.98" }], ["path", { "d": "M15.41 6.51l-6.82 3.98" }]], "SlidersHorizontal": [["path", { "d": "M21 4h-7" }], ["path", { "d": "M10 4H3" }], ["path", { "d": "M21 12h-9" }], ["path", { "d": "M8 12H3" }], ["path", { "d": "M21 20h-5" }], ["path", { "d": "M12 20H3" }], ["path", { "d": "M14 2v4" }], ["path", { "d": "M8 10v4" }], ["path", { "d": "M16 18v4" }]], "Target": [["circle", { "cx": 12, "cy": 12, "r": 10 }], ["circle", { "cx": 12, "cy": 12, "r": 6 }], ["circle", { "cx": 12, "cy": 12, "r": 2 }]], "Trash2": [["path", { "d": "M3 6h18" }], ["path", { "d": "M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" }], ["path", { "d": "M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" }], ["path", { "d": "M10 11v6" }], ["path", { "d": "M14 11v6" }]], "TrendingDown": [["path", { "d": "M22 17l-8.5-8.5-5 5L2 7" }], ["path", { "d": "M16 17h6v-6" }]], "TrendingUp": [["path", { "d": "M22 7l-8.5 8.5-5-5L2 17" }], ["path", { "d": "M16 7h6v6" }]], "Upload": [["path", { "d": "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" }], ["path", { "d": "M17 8l-5-5-5 5" }], ["path", { "d": "M12 3v12" }]], "UserRound": [["circle", { "cx": 12, "cy": 8, "r": 5 }], ["path", { "d": "M20 21a8 8 0 0 0-16 0" }]], "Wallet": [["path", { "d": "M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1" }], ["path", { "d": "M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4" }]], "X": [["path", { "d": "M18 6L6 18" }], ["path", { "d": "M6 6l12 12" }]], "Zap": [["path", { "d": "M13 2L3 14h9l-1 8 10-12h-9l1-8z" }]] };
/* v5.17.30: ikon menu Account management dan tombol Perbarui kurs */
Object.assign(ICONS, {
    "AmUsers": [["path", { "d": "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" }], ["circle", { "cx": "9", "cy": "7", "r": "4" }], ["path", { "d": "M22 21v-2a4 4 0 0 0-3-3.87" }], ["path", { "d": "M16 3.13a4 4 0 0 1 0 7.75" }]],
    "AmPlus": [["circle", { "cx": "12", "cy": "12", "r": "10" }], ["path", { "d": "M8 12h8" }], ["path", { "d": "M12 8v8" }]],
    "AmSync": [["path", { "d": "M3 12a9 9 0 0 1 15-6.7L21 8" }], ["path", { "d": "M21 3v5h-5" }], ["path", { "d": "M21 12a9 9 0 0 1-15 6.7L3 16" }], ["path", { "d": "M3 21v-5h5" }]]
});
Object.assign(ICONS, {
    "CirclePlay": [["circle", { "cx": 12, "cy": 12, "r": 10 }], ["polygon", { "points": "10 8 16 12 10 16 10 8" }]],
    "ArrowUpDown": [["path", { "d": "m21 16-4 4-4-4" }], ["path", { "d": "M17 20V4" }], ["path", { "d": "m3 8 4-4 4 4" }], ["path", { "d": "M7 4v16" }]],
    "Calculator": [["rect", { "x": 4, "y": 2, "width": 16, "height": 20, "rx": 2 }], ["path", { "d": "M8 6h8" }], ["path", { "d": "M16 14v4" }], ["path", { "d": "M8 14h.01" }], ["path", { "d": "M12 14h.01" }], ["path", { "d": "M8 18h.01" }], ["path", { "d": "M12 18h.01" }]],
    "Sun": [["circle", {"cx": 12, "cy": 12, "r": 4}], ["path", {"d": "M12 2v2"}], ["path", {"d": "M12 20v2"}], ["path", {"d": "m4.93 4.93 1.41 1.41"}], ["path", {"d": "m17.66 17.66 1.41 1.41"}], ["path", {"d": "M2 12h2"}], ["path", {"d": "M20 12h2"}], ["path", {"d": "m6.34 17.66-1.41 1.41"}], ["path", {"d": "m19.07 4.93-1.41 1.41"}]],
    "Moon": [["path", {"d": "M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"}]],
    "Layers": [["path", {"d": "m12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z"}], ["path", {"d": "m22 17.65-9.17 4.16a2 2 0 0 1-1.66 0L2 17.65"}], ["path", {"d": "m22 12.65-9.17 4.16a2 2 0 0 1-1.66 0L2 12.65"}]],
    "Sparkles": [["path", {"d": "M9.94 14.06 8 20l-1.94-5.94L0 12l6.06-2.06L8 4l1.94 5.94L16 12z", "transform": "translate(3 0)"}], ["path", {"d": "M19 3v4"}], ["path", {"d": "M17 5h4"}], ["path", {"d": "M19 17v4"}], ["path", {"d": "M17 19h4"}]],
    "Palette": [["circle", {"cx": 13.5, "cy": 6.5, "r": 0.5}], ["circle", {"cx": 17.5, "cy": 10.5, "r": 0.5}], ["circle", {"cx": 8.5, "cy": 7.5, "r": 0.5}], ["circle", {"cx": 6.5, "cy": 12.5, "r": 0.5}], ["path", {"d": "M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z"}]],
    "TypeIcon": [["path", {"d": "M4 7V4h16v3"}], ["path", {"d": "M9 20h6"}], ["path", {"d": "M12 4v16"}]],
    "Contrast": [["circle", {"cx": 12, "cy": 12, "r": 10}], ["path", {"d": "M12 18a6 6 0 0 0 0-12v12z"}]],
    "Calendar": [["path", { "d": "M8 2v4" }], ["path", { "d": "M16 2v4" }], ["rect", { "x": 3, "y": 4, "width": 18, "height": 18, "rx": 2 }], ["path", { "d": "M3 10h18" }]],
    "CalendarRange": [["rect", { "x": 3, "y": 4, "width": 18, "height": 18, "rx": 2 }], ["path", { "d": "M16 2v4" }], ["path", { "d": "M3 10h18" }], ["path", { "d": "M8 2v4" }], ["path", { "d": "M17 14h-6" }], ["path", { "d": "M13 18H7" }], ["path", { "d": "M7 14h.01" }], ["path", { "d": "M17 18h.01" }]],
    "CalendarCheck": [["rect", { "x": 3, "y": 4, "width": 18, "height": 18, "rx": 2 }], ["path", { "d": "M16 2v4" }], ["path", { "d": "M8 2v4" }], ["path", { "d": "M3 10h18" }], ["path", { "d": "m9 16 2 2 4-4" }]],
    "Clock": [["circle", { "cx": 12, "cy": 12, "r": 10 }], ["polyline", { "points": "12 6 12 12 16 14" }]],
    "Trophy": [["path", { "d": "M6 9H4.5a2.5 2.5 0 0 1 0-5H6" }], ["path", { "d": "M18 9h1.5a2.5 2.5 0 0 0 0-5H18" }], ["path", { "d": "M4 22h16" }], ["path", { "d": "M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22" }], ["path", { "d": "M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22" }], ["path", { "d": "M18 2H6v7a6 6 0 0 0 12 0V2Z" }]],
    "ChartUp": [["path", { "d": "M12 16v5" }], ["path", { "d": "M16 14v7" }], ["path", { "d": "M20 10v11" }], ["path", { "d": "m22 3-8.646 8.646a.5.5 0 0 1-.708 0L9.354 8.354a.5.5 0 0 0-.707 0L2 15" }], ["path", { "d": "M4 18v3" }], ["path", { "d": "M8 14v7" }]],
    "ChartDown": [["path", { "d": "M4 12v9" }], ["path", { "d": "M8 15v6" }], ["path", { "d": "M12 17v4" }], ["path", { "d": "M16 19v2" }], ["path", { "d": "M20 20v1" }], ["path", { "d": "M2 3l6 5 4-2 10 8" }]],
    "Scale": [["path", { "d": "m16 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z" }], ["path", { "d": "m2 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z" }], ["path", { "d": "M7 21h10" }], ["path", { "d": "M12 3v18" }], ["path", { "d": "M3 7h2c2 0 5-1 7-2 2 1 5 2 7 2h2" }]],
    "Coins": [["circle", { "cx": 8, "cy": 8, "r": 6 }], ["path", { "d": "M18.09 10.37A6 6 0 1 1 10.34 18" }], ["path", { "d": "M7 6h1v4" }], ["path", { "d": "m16.71 13.88.7.71-2.82 2.82" }]],
    "ChartPie": [["path", { "d": "M21 12c.552 0 1.005-.449.95-.998a10 10 0 0 0-8.953-8.951c-.55-.055-.998.398-.998.95v8a1 1 0 0 0 1 1z" }], ["path", { "d": "M21.21 15.89A10 10 0 1 1 8 2.83" }]],
    "LockKeyhole": [["circle", { "cx": 12, "cy": 16, "r": 1 }], ["rect", { "x": 3, "y": 10, "width": 18, "height": 12, "rx": 2 }], ["path", { "d": "M7 10V7a5 5 0 0 1 10 0v3" }]],
    "ClipboardCheck": [["rect", { "x": 8, "y": 2, "width": 8, "height": 4, "rx": 1 }], ["path", { "d": "M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" }], ["path", { "d": "m9 14 2 2 4-4" }]],
    "FolderPlus": [["path", { "d": "M12 10v6" }], ["path", { "d": "M9 13h6" }], ["path", { "d": "M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z" }]],
    "LockKeyholeOpen": [["circle", { "cx": 12, "cy": 16, "r": 1 }], ["rect", { "x": 3, "y": 10, "width": 18, "height": 12, "rx": 2 }], ["path", { "d": "M7 10V7a5 5 0 0 1 9.9-1" }]]
});
/* Warna tetap tiap ikon (dipakai saat "Efek ikon" aktif; lihat css/20-effects.css). Ikon yang tidak terdaftar tetap mengikuti warna teks. */
const ICON_COLORS = {
    Database: '#3b82f6', Wallet: '#14b8a6', BarsFill: '#06b6d4', BarsThin: '#3b82f6', Calendar: '#f97316', CalendarDays: '#3b82f6', CalendarCheck: '#22c55e',
    Trophy: '#f59e0b', ClipboardCheck: '#f0b429', LineChart: '#22c55e', FileText: '#0ea5e9', Scale: '#84cc16', Target: '#ec4899', Star: '#eab308',
    Shield: '#ef4444', Activity: '#f97316', BarChart3: '#3b82f6', Share2: '#3b82f6', Infinity: '#22c55e', TrendingUp: '#22c55e', TrendingDown: '#ef4444',
    Coins: '#eab308', Leaf: '#22c55e', Pencil: '#3b82f6', Info: '#0ea5e9', UserRound: '#0ea5e9', User: '#0ea5e9', BookOpen: '#f59e0b', SlidersHorizontal: '#06b6d4', Cloud: '#0ea5e9', FileJson: '#f59e0b', Zap: '#eab308', Calculator: '#22c55e', Palette: '#ec4899', Paintbrush: '#ec4899', AlAlarm: '#f97316', FolderPlus: '#06b6d4'
};
function Icon({ name, size = 24, strokeWidth = 2, className, style }) {
    const node = ICONS[name] || [];
    const col = ICON_COLORS[name];
    return React.createElement("svg", { xmlns: "http://www.w3.org/2000/svg", width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: strokeWidth, strokeLinecap: "round", strokeLinejoin: "round", className: className, "data-i": name, style: col ? Object.assign({ '--ico': col }, style) : style }, node.map((n, i) => React.createElement(n[0], Object.assign({ key: i }, n[1]))));
}
const CandlePlus = (p) => React.createElement(Icon, { name: "CandlePlus", ...p });
const Activity = (p) => React.createElement(Icon, { name: "Activity", ...p });
const ArrowDownRight = (p) => React.createElement(Icon, { name: "ArrowDownRight", ...p });
const ArrowUpRight = (p) => React.createElement(Icon, { name: "ArrowUpRight", ...p });
const BarChart3 = (p) => React.createElement(Icon, { name: "BarChart3", ...p });
const BookOpen = (p) => React.createElement(Icon, { name: "BookOpen", ...p });
const CalendarDays = (p) => React.createElement(Icon, { name: "CalendarDays", ...p });
const Camera = (p) => React.createElement(Icon, { name: "Camera", ...p });
const ChevronDown = (p) => React.createElement(Icon, { name: "ChevronDown", ...p });
const ChevronLeft = (p) => React.createElement(Icon, { name: "ChevronLeft", ...p });
const ChevronRight = (p) => React.createElement(Icon, { name: "ChevronRight", ...p });
const CircleHelp = (p) => React.createElement(Icon, { name: "CircleHelp", ...p });
const ClipboardPaste = (p) => React.createElement(Icon, { name: "ClipboardPaste", ...p });
const Cloud = (p) => React.createElement(Icon, { name: "Cloud", ...p });
const Download = (p) => React.createElement(Icon, { name: "Download", ...p });
const FileJson = (p) => React.createElement(Icon, { name: "FileJson", ...p });
const Filter = (p) => React.createElement(Icon, { name: "Filter", ...p });
const LineChart = (p) => React.createElement(Icon, { name: "LineChart", ...p });
const Plus = (p) => React.createElement(Icon, { name: "Plus", ...p });
const Search = (p) => React.createElement(Icon, { name: "Search", ...p });
const Settings2 = (p) => React.createElement(Icon, { name: "Settings2", ...p });
const Share2 = (p) => React.createElement(Icon, { name: "Share2", ...p });
const SlidersHorizontal = (p) => React.createElement(Icon, { name: "SlidersHorizontal", ...p });
const Target = (p) => React.createElement(Icon, { name: "Target", ...p });
const Trash2 = (p) => React.createElement(Icon, { name: "Trash2", ...p });
const RotateCcw = (p) => React.createElement(Icon, { name: "RotateCcw", ...p });
const TrendingDown = (p) => React.createElement(Icon, { name: "TrendingDown", ...p });
const TrendingUp = (p) => React.createElement(Icon, { name: "TrendingUp", ...p });
const Upload = (p) => React.createElement(Icon, { name: "Upload", ...p });
const UserRound = (p) => React.createElement(Icon, { name: "UserRound", ...p });
const Wallet = (p) => React.createElement(Icon, { name: "Wallet", ...p });
const X = (p) => React.createElement(Icon, { name: "X", ...p });
const Zap = (p) => React.createElement(Icon, { name: "Zap", ...p });
const ArrowUpDown = (p) => React.createElement(Icon, { name: "ArrowUpDown", ...p });
const Calculator = (p) => React.createElement(Icon, { name: "Calculator", ...p });
const Sun = (p) => React.createElement(Icon, { name: "Sun", ...p });
const Moon = (p) => React.createElement(Icon, { name: "Moon", ...p });
const Palette = (p) => React.createElement(Icon, { name: "Palette", ...p });
const TypeIcon = (p) => React.createElement(Icon, { name: "TypeIcon", ...p });
const Contrast = (p) => React.createElement(Icon, { name: "Contrast", ...p });

const Sparkles = (p) => React.createElement(Icon, { name: "Sparkles", ...p });
const Layers = (p) => React.createElement(Icon, { name: "Layers", ...p });
ICONS.Image = [["rect", { "x": 3, "y": 3, "width": 18, "height": 18, "rx": 2 }], ["circle", { "cx": 9, "cy": 9, "r": 2 }], ["path", { "d": "m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" }]];

Object.assign(ICONS, {
    "Home": [["path", {"d": "M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"}], ["path", {"d": "M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"}]],
    "HomeFill": [["path", {"d": "M3.6 10.6 12 3.4l8.4 7.2V19a2 2 0 0 1-2 2H15v-6.5H9V21H5.6a2 2 0 0 1-2-2z", "fill": "currentColor"}]],
    "Database": [["ellipse", {"cx": 12, "cy": 5, "rx": 9, "ry": 3}], ["path", {"d": "M3 5v14a9 3 0 0 0 18 0V5"}], ["path", {"d": "M3 12a9 3 0 0 0 18 0"}]],
    "FileText": [["path", {"d": "M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"}], ["path", {"d": "M14 2v4a2 2 0 0 0 2 2h4"}], ["path", {"d": "M10 9H8"}], ["path", {"d": "M16 13H8"}], ["path", {"d": "M16 17H8"}]],
    "Infinity": [["path", {"d": "M6 16c5 0 7-8 12-8a4 4 0 0 1 0 8c-5 0-7-8-12-8a4 4 0 1 0 0 8"}]],
    "Star": [["polygon", {"points": "12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"}]],
    "Leaf": [["path", {"d": "M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"}], ["path", {"d": "M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"}]],
    "Pencil": [["path", {"d": "M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z"}], ["path", {"d": "m15 5 4 4"}]],
    "Info": [["circle", {"cx": 12, "cy": 12, "r": 10}], ["path", {"d": "M12 16v-4"}], ["path", {"d": "M12 8h.01"}]],
    "MoreHorizontal": [["circle", {"cx": 12, "cy": 12, "r": 1.2, "fill": "currentColor"}], ["circle", {"cx": 19, "cy": 12, "r": 1.2, "fill": "currentColor"}], ["circle", {"cx": 5, "cy": 12, "r": 1.2, "fill": "currentColor"}]],
    "Shield": [["path", {"d": "M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"}]],
    "BarsFill": [["rect", {"x": 3.5, "y": 11, "width": 4.4, "height": 9.5, "rx": 1.2, "fill": "currentColor"}], ["rect", {"x": 9.8, "y": 3.5, "width": 4.4, "height": 17, "rx": 1.2, "fill": "currentColor"}], ["rect", {"x": 16.1, "y": 8, "width": 4.4, "height": 12.5, "rx": 1.2, "fill": "currentColor"}]],
    "BarsBase": [["path", {"d": "M6.5 17.5v-6"}], ["path", {"d": "M10.5 17.5V5"}], ["path", {"d": "M14.5 17.5v-8"}], ["path", {"d": "M18.5 17.5V8"}], ["path", {"d": "M3 21h18", "strokeWidth": 3}]],
    "BarsThin": [["path", {"d": "M6 20v-6"}], ["path", {"d": "M12 20V9"}], ["path", {"d": "M18 20V4"}]],
    "Candles": [["path", {"d": "M7 2v3"}], ["rect", {"x": 4.5, "y": 5, "width": 5, "height": 11, "rx": 1.2}], ["path", {"d": "M7 16v5"}], ["path", {"d": "M17 6v3"}], ["rect", {"x": 14.5, "y": 9, "width": 5, "height": 9, "rx": 1.2}], ["path", {"d": "M17 18v3"}]],
    "Link2": [["path", {"d": "M9 17H7A5 5 0 0 1 7 7h2"}], ["path", {"d": "M15 7h2a5 5 0 1 1 0 10h-2"}], ["line", {"x1": 8, "x2": 16, "y1": 12, "y2": 12}]],
});
const Home = (p) => React.createElement(Icon, { name: "Home", ...p });
const HomeFill = (p) => React.createElement(Icon, { name: "HomeFill", ...p });
const Database = (p) => React.createElement(Icon, { name: "Database", ...p });
const FileText = (p) => React.createElement(Icon, { name: "FileText", ...p });
const InfinityIc = (p) => React.createElement(Icon, { name: "Infinity", ...p });
const Star = (p) => React.createElement(Icon, { name: "Star", ...p });
const Leaf = (p) => React.createElement(Icon, { name: "Leaf", ...p });
const Pencil = (p) => React.createElement(Icon, { name: "Pencil", ...p });
const Info = (p) => React.createElement(Icon, { name: "Info", ...p });
const MoreHorizontal = (p) => React.createElement(Icon, { name: "MoreHorizontal", ...p });
const Shield = (p) => React.createElement(Icon, { name: "Shield", ...p });
const CoinsIc = (p) => React.createElement(Icon, { name: "Coins", ...p });
Object.assign(ICONS, { "Image": [["rect", { "x": 3, "y": 3, "width": 18, "height": 18, "rx": 2 }], ["circle", { "cx": 9, "cy": 9, "r": 2 }], ["path", { "d": "m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" }]] });
