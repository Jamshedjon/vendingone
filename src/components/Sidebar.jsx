const NAV_ITEMS = [
  { id: "dashboard", label: "Dashboard" },
  { id: "machines", label: "Vending ro'yxati" },
  { id: "machine-details", label: "Tanlangan vending" },
  { id: "prices", label: "Narx boshqaruvi" },
  { id: "inventory", label: "Inventar nazorati" },
  { id: "motor", label: "Motor testi" },
  { id: "payments", label: "To'lov monitoring" },
  { id: "monitoring", label: "Online monitoring" },
  { id: "drop-sensor", label: "Drop sensor" },
  { id: "logs", label: "Xatolar va loglar" },
  { id: "settings", label: "Sozlamalar" },
];

export default function Sidebar({ activeSection, onSectionChange, selectedMachine, onlineCount, machineCount }) {
  return (
    <aside className="sidebar">
      <div className="brand-card">
        <div className="brand-monogram">V1</div>
        <div>
          <p className="eyebrow">Admin monitoring panel</p>
          <h1>VENDING ONE</h1>
          
        </div>
        <p className="muted-text">45-22 E va A guruh talabasi Xasanjonov Jamshedjon</p>
      </div>

      <div className="sidebar-stats">
        <div className="sidebar-stat">
          <span>Jami vending</span>
          <strong>{machineCount}</strong>
        </div>
        <div className="sidebar-stat">
          <span>Online</span>
          <strong>{onlineCount}</strong>
        </div>
      </div>

      <nav className="sidebar-nav">
        {NAV_ITEMS.map((item) => (
          <button
            key={item.id}
            className={`nav-item ${item.id === activeSection ? "active" : ""}`}
            onClick={() => onSectionChange(item.id)}
            type="button"
          >
            <span>{item.label}</span>
          </button>
        ))}
      </nav>

      <div className="selected-machine-card">
        <p className="eyebrow">Tanlangan vending</p>
        <h2>{selectedMachine?.id || "Tanlanmagan"}</h2>
        <p>{selectedMachine?.location || "Ro'yxatdan vending tanlang."}</p>
      </div>
    </aside>
  );
}
