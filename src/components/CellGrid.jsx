import { formatCurrency, getCellStateLabel, getCellTone } from "../utils/formatters";

export default function CellGrid({ machine, onCellClick, title, description }) {
  if (!machine) {
    return (
      <section className="empty-state">
        <h3>Vending tanlanmagan</h3>
        <p>Uyachalarni ko'rish uchun vending tanlang.</p>
      </section>
    );
  }

  return (
    <section className="content-stack">
      <div className="section-heading">
        <div>
          <p className="eyebrow">{title}</p>
          <h3>{machine.id} - 6x6 cell monitoring</h3>
        </div>
        <p className="muted-text">{description}</p>
      </div>

      <div className="cell-grid">
        {machine.cells.map((cell) => {
          const tone = getCellTone(cell);

          return (
            <button className={`cell-card tone-${tone}`} key={cell.id} onClick={() => onCellClick(machine.id, cell.id)} type="button">
              <div className="cell-card-top">
                <strong>{cell.number}</strong>
                <span>{getCellStateLabel(cell)}</span>
              </div>
              <h4>{cell.productName}</h4>
              <div className="cell-card-body">
                <span>Narx: {formatCurrency(cell.price)}</span>
                <span>Stock: {cell.stock} dona</span>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
