import { clampPercent, formatDateTime, getSignalLabel } from "../utils/formatters";

export default function MonitoringPanel({ machine }) {
  if (!machine) {
    return (
      <section className="empty-state">
        <h3>Vending tanlanmagan</h3>
        <p>Online monitoringni ko'rish uchun vending tanlang.</p>
      </section>
    );
  }

  return (
    <section className="content-stack">
      <div className="section-heading">
        <div>
          <p className="eyebrow">Online monitoring</p>
          <h3>{machine.id} aloqa topologiyasi</h3>
        </div>
      </div>

      <div className="detail-grid">
        <article className="panel-card">
          <div className="panel-header">
            <div>
              <p className="eyebrow">Monitoring blok</p>
              <h4>Tarmoq va sinxronlash</h4>
            </div>
          </div>
          <div className="detail-list">
            <div><span>ESP32 Wi-Fi</span><strong>{machine.monitoring.wifiConnection}</strong></div>
            <div><span>GSM zaxira</span><strong>{machine.monitoring.gsmBackup}</strong></div>
            <div><span>Signal kuchi</span><strong>{getSignalLabel(machine.monitoring.signalStrength)}</strong></div>
            <div><span>Last sync</span><strong>{formatDateTime(machine.monitoring.lastSync)}</strong></div>
            <div><span>Cloud status</span><strong>{machine.monitoring.cloudStatus}</strong></div>
            <div><span>Raspberry Pi server</span><strong>{machine.monitoring.raspberryStatus}</strong></div>
          </div>
        </article>

        <article className="panel-card">
          <div className="panel-header">
            <div>
              <p className="eyebrow">Signal strength</p>
              <h4>Aloqa sifati</h4>
            </div>
          </div>
          <div className="signal-visual">
            {[25, 50, 75, 100].map((level) => (
              <div
                className={`signal-bar ${machine.monitoring.signalStrength >= level ? "active" : ""}`}
                key={level}
                style={{ height: `${20 + level / 2}px` }}
              />
            ))}
          </div>
          <div className="signal-progress">
            <div className="bar-track">
              <div className="bar-fill" style={{ width: `${clampPercent(machine.monitoring.signalStrength)}%` }} />
            </div>
            <span>{machine.monitoring.signalStrength}%</span>
          </div>
        </article>

        <article className="panel-card wide">
          <div className="panel-header">
            <div>
              <p className="eyebrow">Diagram</p>
              <h4>Vending monitoring oqimi</h4>
            </div>
          </div>
          <div className="architecture-flow">
            <div className="flow-box">Vending machine</div>
            <div className="flow-box">ESP32</div>
            <div className="flow-box">Internet / GSM</div>
            <div className="flow-box">Cloud monitoring</div>
            <div className="flow-box">Admin panel</div>
          </div>
        </article>
      </div>
    </section>
  );
}
