import { formatCurrency } from "../utils/formatters";

const FLOW_STEPS = [
  "Mahsulot tanlandi",
  "QR yaratildi",
  "To'lov kutilmoqda",
  "To'lov tasdiqlandi",
  "Motor faollashdi",
];

function PaymentStatusCard({ label, value, tone = "success" }) {
  return (
    <div className={`summary-card tone-${tone}`}>
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

export default function PaymentPanel({ machine, onSimulatePayment }) {
  if (!machine) {
    return (
      <section className="empty-state">
        <h3>Vending tanlanmagan</h3>
        <p>To'lov monitoringini ko'rish uchun vending tanlang.</p>
      </section>
    );
  }

  return (
    <section className="content-stack">
      <div className="section-heading">
        <div>
          <p className="eyebrow">Payment monitoring</p>
          <h3>{machine.id} to'lov tizimlari</h3>
        </div>
        <button className="primary-button" disabled={machine.paymentFlow.running} onClick={() => onSimulatePayment(machine.id)} type="button">
          {machine.paymentFlow.running ? "Jarayon ketmoqda..." : "QR to'lovni ishga tushirish"}
        </button>
      </div>

      <div className="summary-grid compact">
        <PaymentStatusCard label="Bill acceptor" value={machine.paymentSystemStatus.cash} />
        <PaymentStatusCard label="QR payment" value={machine.paymentSystemStatus.qr} />
        <PaymentStatusCard label="Card / NFC" value={machine.paymentSystemStatus.card} />
        <PaymentStatusCard label="GSM backup" value={machine.paymentSystemStatus.gsmBackup} />
      </div>

      <div className="detail-grid">
        <article className="panel-card">
          <div className="panel-header">
            <div>
              <p className="eyebrow">Bugungi tushum</p>
              <h4>To'lov kanallari bo'yicha summa</h4>
            </div>
          </div>
          <div className="detail-list">
            <div><span>Naqd pul</span><strong>{formatCurrency(machine.payments.cashToday)}</strong></div>
            <div><span>QR to'lov</span><strong>{formatCurrency(machine.payments.qrToday)}</strong></div>
            <div><span>Karta/NFC</span><strong>{formatCurrency(machine.payments.cardToday)}</strong></div>
            <div><span>Jami</span><strong>{formatCurrency(machine.payments.totalAmount)}</strong></div>
          </div>
        </article>

        <article className="panel-card">
          <div className="panel-header">
            <div>
              <p className="eyebrow">Fake QR flow</p>
              <h4>To'lov ketma-ketligi</h4>
            </div>
          </div>
          <div className="timeline">
            {FLOW_STEPS.map((step, index) => {
              const completed = index <= machine.paymentFlow.stepIndex;
              const active = machine.paymentFlow.running && index === machine.paymentFlow.stepIndex;

              return (
                <div className={`timeline-step ${completed ? "completed" : ""} ${active ? "active" : ""}`} key={step}>
                  <span className="timeline-index">{index + 1}</span>
                  <div>
                    <strong>{step}</strong>
                    {index === 0 && (
                      <p>
                        Uyacha {machine.paymentFlow.selectedCellNumber} - {formatCurrency(machine.paymentFlow.amount)}
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </article>
      </div>
    </section>
  );
}
