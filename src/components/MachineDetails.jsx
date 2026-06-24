import { formatCount, formatCurrency, formatDateTime } from "../utils/formatters";

export default function MachineDetails({ machine, onToggleStatus }) {
  if (!machine) {
    return (
      <section className="empty-state">
        <h3>Vending tanlanmagan</h3>
        <p>Ro'yxat bo'limidan vending tanlang.</p>
      </section>
    );
  }

  const lowStockCount = machine.cells.filter((cell) => cell.enabled && cell.stock > 0 && cell.stock <= 2).length;
  const errorCount = machine.cells.filter(
    (cell) => cell.enabled && (cell.stock === 0 || cell.motorStatus === "Xato" || cell.dropSensorResult === "Xato"),
  ).length;

  return (
    <section className="content-stack">
      <div className="section-heading">
        <div>
          <p className="eyebrow">Selected vending details</p>
          <h3>{machine.id}</h3>
        </div>
        <button className="secondary-button" onClick={() => onToggleStatus(machine.id)} type="button">
          Online/Offline almashtirish
        </button>
      </div>

      <article className="hero-machine-card">
        <div>
          <h4>{machine.location}</h4>
          <p className="muted-text">
            ESP32 online monitoring, GSM zaxira, drop sensor nazorati va 36 motorli uyacha bilan ishlovchi vending kabinet prototipi.
          </p>
        </div>
        <div className="hero-badges">
          <span className={`status-pill ${machine.online ? "success" : "danger"}`}>{machine.online ? "Online" : "Offline"}</span>
          <span className="status-pill info">{machine.errorStatus}</span>
        </div>
      </article>

      <div className="detail-grid">
        <article className="panel-card">
          <div className="panel-header">
            <div>
              <p className="eyebrow">Asosiy ko'rsatkichlar</p>
              <h4>Moliyaviy va savdo holati</h4>
            </div>
          </div>
          <div className="detail-list">
            <div><span>Bugungi savdo</span><strong>{formatCount(machine.todaySales)}</strong></div>
            <div><span>Bugungi tushum</span><strong>{formatCurrency(machine.todayRevenue)}</strong></div>
            <div><span>Jami balans</span><strong>{formatCurrency(machine.totalBalance)}</strong></div>
            <div><span>Jami savdo</span><strong>{formatCount(machine.totalSales)}</strong></div>
            <div><span>Oxirgi aktivlik</span><strong>{formatDateTime(machine.lastActivityTime)}</strong></div>
            <div><span>Eshik holati</span><strong>{machine.doorStatus}</strong></div>
          </div>
        </article>

        <article className="panel-card">
          <div className="panel-header">
            <div>
              <p className="eyebrow">Modullar</p>
              <h4>Elektron bloklar holati</h4>
            </div>
          </div>
          <div className="detail-list">
            <div><span>ESP32</span><strong>{machine.esp32Status}</strong></div>
            <div><span>GSM modul</span><strong>{machine.gsmModuleStatus}</strong></div>
            <div><span>Signal turi</span><strong>{machine.signalType}</strong></div>
            <div><span>Kuchlanish</span><strong>{machine.powerVoltage} V</strong></div>
            <div><span>Harorat</span><strong>{machine.temperature} C</strong></div>
            <div><span>Drop sensor</span><strong>{machine.dropSensor.currentStatus}</strong></div>
          </div>
        </article>

        <article className="panel-card">
          <div className="panel-header">
            <div>
              <p className="eyebrow">Servis</p>
              <h4>Tezkor ogohlantirishlar</h4>
            </div>
          </div>
          <div className="detail-list">
            <div><span>Kam qolgan uyachalar</span><strong>{formatCount(lowStockCount)}</strong></div>
            <div><span>Xatoli uyachalar</span><strong>{formatCount(errorCount)}</strong></div>
            <div><span>Naqd pul tizimi</span><strong>{machine.paymentSystemStatus.cash}</strong></div>
            <div><span>QR to'lov</span><strong>{machine.paymentSystemStatus.qr}</strong></div>
            <div><span>Karta/NFC</span><strong>{machine.paymentSystemStatus.card}</strong></div>
            <div><span>Cloud status</span><strong>{machine.monitoring.cloudStatus}</strong></div>
          </div>
        </article>
      </div>
    </section>
  );
}
