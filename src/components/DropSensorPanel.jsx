import { formatDateTime } from "../utils/formatters";

const SENSOR_STATES = ["Ready", "Product dropped", "Sensor blocked", "Sensor error"];

export default function DropSensorPanel({ machine }) {
  if (!machine) {
    return (
      <section className="empty-state">
        <h3>Vending tanlanmagan</h3>
        <p>Drop sensor monitoringini ko'rish uchun vending tanlang.</p>
      </section>
    );
  }

  const isBlocked = machine.dropSensor.currentStatus === "Sensor blocked";

  return (
    <section className="content-stack">
      <div className="section-heading">
        <div>
          <p className="eyebrow">Drop sensor monitoring</p>
          <h3>{machine.id} sensor nazorati</h3>
        </div>
      </div>

      {isBlocked && (
        <div className="alert-banner">
          Drop sensor 20 soniya davomida faol holatda qoldi. Qurilma servis rejimiga o'tkazildi.
        </div>
      )}

      <div className="detail-grid">
        <article className="panel-card">
          <div className="panel-header">
            <div>
              <p className="eyebrow">Holatlar</p>
              <h4>Sensor statuslari</h4>
            </div>
          </div>
          <div className="state-pills">
            {SENSOR_STATES.map((state) => (
              <span
                className={`status-pill ${
                  state === machine.dropSensor.currentStatus
                    ? isBlocked
                      ? "danger"
                      : "success"
                    : "neutral"
                }`}
                key={state}
              >
                {state}
              </span>
            ))}
          </div>
          <p className="muted-text">
            Oxirgi alert: {machine.dropSensor.lastAlertAt ? formatDateTime(machine.dropSensor.lastAlertAt) : "Alert mavjud emas"}
          </p>
        </article>

        <article className="panel-card">
          <div className="panel-header">
            <div>
              <p className="eyebrow">Status history</p>
              <h4>Progress grafik</h4>
            </div>
          </div>
          <div className="history-bars">
            {machine.dropSensor.history.map((value, index) => (
              <div className="history-bar-wrap" key={`${value}-${index}`}>
                <div className={`history-bar ${value > 82 ? "danger" : value > 68 ? "warning" : "success"}`} style={{ height: `${value}%` }} />
              </div>
            ))}
          </div>
        </article>
      </div>
    </section>
  );
}
