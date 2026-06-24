import { clampPercent, formatCount, formatCurrency } from "../utils/formatters";

function SummaryCard({ label, value, tone = "default" }) {
  return (
    <div className={`summary-card tone-${tone}`}>
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

export default function Dashboard({ machines, totals, onSelectMachine }) {
  const maxRevenue = Math.max(...machines.map((machine) => machine.todayRevenue), 1);
  const paymentTotal = totals.cashPayments + totals.qrPayments + totals.cardPayments || 1;
  const stockSegments = [
    { label: "Normal", value: totals.normalCells, tone: "success" },
    { label: "Kam qoldi", value: totals.lowStockCells, tone: "warning" },
    { label: "Xato yoki bo'sh", value: totals.errorCells, tone: "danger" },
    { label: "O'chirilgan", value: totals.disabledCells, tone: "neutral" },
  ];

  return (
    <section className="content-stack">
      <div className="section-heading">
        <div>
          <p className="eyebrow">Dashboard</p>
          <h3>Vending kabinetlar bo'yicha umumiy nazorat</h3>
        </div>
        <p className="muted-text">Bugungi savdo, to'lov kanallari, zaxira va xatoliklar bir sahifada jamlangan.</p>
      </div>

      <div className="summary-grid">
        <SummaryCard label="Jami vending" value={formatCount(totals.machineCount)} />
        <SummaryCard label="Online" value={formatCount(totals.onlineCount)} tone="success" />
        <SummaryCard label="Offline" value={formatCount(totals.offlineCount)} tone="danger" />
        <SummaryCard label="Bugungi savdo" value={formatCount(totals.todaySales)} />
        <SummaryCard label="Bugungi tushum" value={formatCurrency(totals.todayRevenue)} />
        <SummaryCard label="Kam qolgan uyachalar" value={formatCount(totals.lowStockCells)} tone="warning" />
        <SummaryCard label="Xatoli uyachalar" value={formatCount(totals.errorCells)} tone="danger" />
        <SummaryCard label="Naqd to'lov" value={formatCurrency(totals.cashPayments)} />
        <SummaryCard label="QR to'lov" value={formatCurrency(totals.qrPayments)} />
        <SummaryCard label="Karta to'lov" value={formatCurrency(totals.cardPayments)} />
      </div>

      <div className="dashboard-grid">
        <article className="panel-card">
          <div className="panel-header">
            <div>
              <p className="eyebrow">Grafik</p>
              <h4>Vendinglar bo'yicha bugungi tushum</h4>
            </div>
          </div>

          <div className="bar-list">
            {machines.map((machine) => (
              <button key={machine.id} className="bar-row interactive-row" onClick={() => onSelectMachine(machine.id)} type="button">
                <div className="bar-meta">
                  <strong>{machine.id}</strong>
                  <span>{machine.location}</span>
                </div>
                <div className="bar-track">
                  <div className="bar-fill" style={{ width: `${clampPercent((machine.todayRevenue / maxRevenue) * 100)}%` }} />
                </div>
                <span className="bar-value">{formatCurrency(machine.todayRevenue)}</span>
              </button>
            ))}
          </div>
        </article>

        <article className="panel-card">
          <div className="panel-header">
            <div>
              <p className="eyebrow">To'lov turlari</p>
              <h4>Payment distribution</h4>
            </div>
          </div>

          <div className="distribution-bar">
            <div className="segment cash" style={{ width: `${clampPercent((totals.cashPayments / paymentTotal) * 100)}%` }} />
            <div className="segment qr" style={{ width: `${clampPercent((totals.qrPayments / paymentTotal) * 100)}%` }} />
            <div className="segment card" style={{ width: `${clampPercent((totals.cardPayments / paymentTotal) * 100)}%` }} />
          </div>

          <div className="legend-list">
            <div className="legend-item">
              <span className="legend-dot cash" />
              <span>Naqd pul</span>
              <strong>{formatCurrency(totals.cashPayments)}</strong>
            </div>
            <div className="legend-item">
              <span className="legend-dot qr" />
              <span>QR to'lov</span>
              <strong>{formatCurrency(totals.qrPayments)}</strong>
            </div>
            <div className="legend-item">
              <span className="legend-dot card" />
              <span>Karta/NFC</span>
              <strong>{formatCurrency(totals.cardPayments)}</strong>
            </div>
          </div>
        </article>

        <article className="panel-card">
          <div className="panel-header">
            <div>
              <p className="eyebrow">Inventar</p>
              <h4>36 uyacha bo'yicha holat</h4>
            </div>
          </div>

          <div className="stock-ring-grid">
            {stockSegments.map((segment) => (
              <div className={`stock-segment tone-${segment.tone}`} key={segment.label}>
                <span>{segment.label}</span>
                <strong>{formatCount(segment.value)}</strong>
              </div>
            ))}
          </div>
        </article>

        <article className="panel-card">
          <div className="panel-header">
            <div>
              <p className="eyebrow">Xatolar</p>
              <h4>Har bir vending bo'yicha nosozliklar</h4>
            </div>
          </div>

          <div className="error-grid">
            {machines.map((machine) => {
              const machineErrors = machine.cells.filter(
                (cell) => cell.enabled && (cell.stock === 0 || cell.motorStatus === "Xato" || cell.dropSensorResult === "Xato"),
              ).length;

              return (
                <div key={machine.id} className="error-card">
                  <div>
                    <strong>{machine.id}</strong>
                    <p>{machine.errorStatus}</p>
                  </div>
                  <span className={`status-pill ${machineErrors > 0 || !machine.online ? "danger" : "success"}`}>
                    {machineErrors > 0 || !machine.online ? `${machineErrors || 1} muammo` : "Barqaror"}
                  </span>
                </div>
              );
            })}
          </div>
        </article>

        <article className="panel-card wide">
          <div className="panel-header">
            <div>
              <p className="eyebrow">Arxitektura</p>
              <h4>System architecture</h4>
            </div>
          </div>

          <div className="architecture-flow">
            <div className="flow-box">Vending kabineti</div>
            <div className="flow-box">ESP32 / GSM</div>
            <div className="flow-box">Cloud monitoring</div>
            <div className="flow-box">Admin panel</div>
          </div>

          <div className="chip-cloud">
            {machines[0].hardware.map((item) => (
              <span className="tech-chip" key={item}>
                {item}
              </span>
            ))}
          </div>
        </article>
      </div>
    </section>
  );
}
