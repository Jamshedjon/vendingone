export default function Settings({ settings, onToggleSetting, onResetData }) {
  const items = [
    { key: "qrPayment", label: "Enable QR payment" },
    { key: "cardPayment", label: "Enable card payment" },
    { key: "billAcceptor", label: "Enable bill acceptor" },
    { key: "gsmBackup", label: "Enable GSM backup" },
    { key: "esp32Monitoring", label: "Enable ESP32 monitoring" },
    { key: "soundAlert", label: "Enable sound alert" },
  ];

  return (
    <section className="content-stack">
      <div className="section-heading">
        <div>
          <p className="eyebrow">Settings</p>
          <h3>Prototip boshqaruv sozlamalari</h3>
        </div>
      </div>

      <div className="settings-grid">
        {items.map((item) => (
          <article className="panel-card" key={item.key}>
            <div className="settings-card">
              <div>
                <h4>{item.label}</h4>
                <p className="muted-text">Bu sozlama localStorage ichida saqlanadi.</p>
              </div>
              <button className={`toggle-button ${settings[item.key] ? "enabled" : ""}`} onClick={() => onToggleSetting(item.key)} type="button">
                <span />
              </button>
            </div>
          </article>
        ))}
      </div>

      <article className="panel-card">
        <div className="settings-reset">
          <div>
            <p className="eyebrow">Reset all data</p>
            <h4>Barcha ma'lumotlarni tiklash</h4>
            <p className="muted-text">Vendinglar, narxlar, zaxira va loglar dastlabki holatga qaytadi.</p>
          </div>
          <button className="ghost-button danger" onClick={onResetData} type="button">
            Reset all data
          </button>
        </div>
      </article>
    </section>
  );
}
