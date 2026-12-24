/* Kalender trade (v5.17.46: tampilan bersama CalView, kartu hanya di kalender) */
"use strict";
function CalendarModal({ trades, account, onClose, onSelectDate }) {
    const [cursor, setCursor] = useState(new Date());
    const year = cursor.getFullYear(), month = cursor.getMonth();
    const mk = `${year}-${String(month + 1).padStart(2, '0')}`;
    const monthPnl = trades.reduce((a, t) => a + (t.status === 'closed' && String(dateOnly(t.date)).startsWith(mk) ? (Number(t.pnl) || 0) : 0), 0);
    return React.createElement("div", { className: "calendar-page" },
        React.createElement(SubHead, { title: "Kalender", sub: 'Aktivitas dan hasil per hari', onBack: onClose }),
        React.createElement(CalView, { y: year, m: month, trades: trades, account: account, onMonth: (yy, mm) => setCursor(new Date(yy, mm, 1)), onSelectDate: onSelectDate }));
}
