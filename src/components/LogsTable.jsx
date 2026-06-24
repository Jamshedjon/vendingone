import { formatShortDate } from "../utils/formatters";

export default function LogsTable({ logs }) {
  return (
    <section className="content-stack">
      <div className="section-heading">
        <div>
          <p className="eyebrow">Faults and service logs</p>
          <h3>Operatsion loglar jadvali</h3>
        </div>
        <p className="muted-text">Admin harakati va vendingdagi hodisalar shu yerda saqlanadi.</p>
      </div>

      <article className="panel-card no-padding">
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Vaqt</th>
                <th>Machine ID</th>
                <th>Event type</th>
                <th>Tavsif</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {logs.map((log) => (
                <tr key={log.id}>
                  <td>{formatShortDate(log.time)}</td>
                  <td>{log.machineId}</td>
                  <td>{log.eventType}</td>
                  <td>{log.description}</td>
                  <td>
                    <span
                      className={`status-pill ${
                        log.status === "Xato" ? "danger" : log.status === "Ogohlantirish" ? "warning" : "success"
                      }`}
                    >
                      {log.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </article>
    </section>
  );
}
