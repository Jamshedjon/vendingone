import { formatCurrency, formatDateTime } from "../utils/formatters";

export default function MachineList({ machines, selectedMachineId, onSelectMachine, onToggleStatus }) {
  return (
    <section className="content-stack">
      <div className="section-heading">
        <div>
          <p className="eyebrow">Vending machines list</p>
          <h3>4 ta vending kabinet bo'yicha holat</h3>
        </div>
        <p className="muted-text">Tanlangan vending keyingi bo'limlarda narx, inventar va servis nazoratiga ulanadi.</p>
      </div>

      <div className="machine-grid">
        {machines.map((machine) => (
          <article className={`machine-card ${machine.id === selectedMachineId ? "selected" : ""}`} key={machine.id}>
            <div className="machine-card-top">
              <div>
                <p className="eyebrow">{machine.id}</p>
                <h4>{machine.location}</h4>
              </div>
              <span className={`status-pill ${machine.online ? "success" : "danger"}`}>{machine.online ? "Online" : "Offline"}</span>
            </div>

            <div className="machine-meta-grid">
              <div>
                <span>Signal</span>
                <strong>{machine.signalType}</strong>
              </div>
              <div>
                <span>ESP32</span>
                <strong>{machine.esp32Status}</strong>
              </div>
              <div>
                <span>Harorat</span>
                <strong>{machine.temperature} C</strong>
              </div>
              <div>
                <span>Kuchlanish</span>
                <strong>{machine.powerVoltage} V</strong>
              </div>
              <div>
                <span>Bugungi tushum</span>
                <strong>{formatCurrency(machine.todayRevenue)}</strong>
              </div>
              <div>
                <span>Oxirgi aktivlik</span>
                <strong>{formatDateTime(machine.lastActivityTime)}</strong>
              </div>
            </div>

            <div className="machine-card-actions">
              <button className="primary-button" onClick={() => onSelectMachine(machine.id)} type="button">
                Batafsil ko'rish
              </button>
              <button className="secondary-button" onClick={() => onToggleStatus(machine.id)} type="button">
                Statusni almashtirish
              </button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
