import { useEffect, useState } from "react";
import { formatCurrency } from "../utils/formatters";

export default function CellEditor({ machineName, cell, onClose, onSave }) {
  const [form, setForm] = useState({
    productName: cell.productName,
    price: cell.price,
    stock: cell.stock,
    enabled: cell.enabled,
  });

  useEffect(() => {
    setForm({
      productName: cell.productName,
      price: cell.price,
      stock: cell.stock,
      enabled: cell.enabled,
    });
  }, [cell]);

  function updateField(key, value) {
    setForm((current) => ({
      ...current,
      [key]: value,
    }));
  }

  function handleSave() {
    onSave({
      ...cell,
      productName: form.productName.trim() || cell.productName,
      price: Math.max(0, Number(form.price) || 0),
      stock: Math.max(0, Number(form.stock) || 0),
      enabled: form.enabled,
    });
  }

  return (
    <div className="modal-overlay" role="presentation">
      <div className="modal-card" role="dialog" aria-modal="true" aria-labelledby="cell-editor-title">
        <div className="panel-header">
          <div>
            <p className="eyebrow">{machineName}</p>
            <h3 id="cell-editor-title">Uyacha {cell.number} sozlamalari</h3>
          </div>
          <button className="icon-button" onClick={onClose} type="button">
            X
          </button>
        </div>

        <div className="form-grid">
          <label className="field">
            <span>Mahsulot nomi</span>
            <input value={form.productName} onChange={(event) => updateField("productName", event.target.value)} />
          </label>

          <label className="field">
            <span>Narx (UZS)</span>
            <input min="0" type="number" value={form.price} onChange={(event) => updateField("price", event.target.value)} />
          </label>

          <label className="field">
            <span>Zaxira miqdori</span>
            <input min="0" type="number" value={form.stock} onChange={(event) => updateField("stock", event.target.value)} />
          </label>

          <label className="field checkbox-field">
            <input checked={form.enabled} onChange={(event) => updateField("enabled", event.target.checked)} type="checkbox" />
            <span>Uyacha faol</span>
          </label>
        </div>

        <div className="editor-summary">
          <span>Asl narx: {formatCurrency(cell.basePrice)}</span>
          <span>Oxirgi savdo: {cell.lastSaleTime ? "Yozilgan" : "Mavjud emas"}</span>
        </div>

        <div className="button-row">
          <button className="primary-button" onClick={handleSave} type="button">
            Save
          </button>
          <button className="secondary-button" onClick={onClose} type="button">
            Cancel
          </button>
          <button className="ghost-button" onClick={() => updateField("price", cell.basePrice)} type="button">
            Reset price
          </button>
          <button className="ghost-button danger" onClick={() => updateField("enabled", false)} type="button">
            Disable cell
          </button>
        </div>
      </div>
    </div>
  );
}
