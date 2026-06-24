import { useState } from "react";

export default function MotorTest({ machine, onRunTest }) {
  const [selectedCell, setSelectedCell] = useState("01");
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState("");

  if (!machine) {
    return (
      <section className="empty-state">
        <h3>Vending tanlanmagan</h3>
        <p>Motor test qilish uchun vending tanlang.</p>
      </section>
    );
  }

  async function handleRun() {
    setRunning(true);
    setResult("Motor ishga tushirilmoqda...");

    const response = await onRunTest(machine.id, selectedCell);

    setResult(response.message);
    setRunning(false);
  }

  return (
    <section className="content-stack">
      <div className="section-heading">
        <div>
          <p className="eyebrow">Motor test panel</p>
          <h3>{machine.id} servis sinovi</h3>
        </div>
      </div>

      <article className="panel-card">
        <div className="warning-banner">
          Motor test rejimi faqat servis vaqtida ishlatiladi.
        </div>

        <div className="motor-test-grid">
          <label className="field">
            <span>Uyacha raqami</span>
            <select value={selectedCell} onChange={(event) => setSelectedCell(event.target.value)}>
              {machine.cells.map((cell) => (
                <option key={cell.id} value={cell.number}>
                  {cell.number} - {cell.productName}
                </option>
              ))}
            </select>
          </label>

          <button className="primary-button large-button" disabled={running} onClick={handleRun} type="button">
            {running ? "Test davom etmoqda..." : "Motorni test qilish"}
          </button>
        </div>

        <div className="motor-result">
          <strong>Natija:</strong>
          <span>{result || "Motor test hali ishga tushirilmagan."}</span>
        </div>
      </article>
    </section>
  );
}
