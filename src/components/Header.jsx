import { formatCount, formatCurrency, formatDateTime } from "../utils/formatters";

export default function Header({ currentTime, totals }) {
  return (
    <header className="topbar">
      <div className="topbar-title">
        <p className="eyebrow">Monitoring markazi</p>
        <h2>VENDING ONE real-time paneli</h2>
      </div>

      <div className="topbar-clock">
        <span>Joriy vaqt</span>
        <strong>{formatDateTime(currentTime)}</strong>
      </div>

      <div className="header-metrics">
        <div className="metric-chip">
          <span>Jami</span>
          <strong>{formatCount(totals.machineCount)}</strong>
        </div>
        <div className="metric-chip success">
          <span>Online</span>
          <strong>{formatCount(totals.onlineCount)}</strong>
        </div>
        <div className="metric-chip">
          <span>Bugungi savdo</span>
          <strong>{formatCount(totals.todaySales)}</strong>
        </div>
        <div className="metric-chip">
          <span>Jami balans</span>
          <strong>{formatCurrency(totals.totalBalance)}</strong>
        </div>
      </div>
    </header>
  );
}
