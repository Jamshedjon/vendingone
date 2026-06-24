const MONTHS = [
  "yanvar",
  "fevral",
  "mart",
  "aprel",
  "may",
  "iyun",
  "iyul",
  "avgust",
  "sentyabr",
  "oktyabr",
  "noyabr",
  "dekabr",
];

export function formatCurrency(value) {
  return `${new Intl.NumberFormat("uz-UZ").format(Math.round(value || 0))} UZS`;
}

export function formatCount(value) {
  return new Intl.NumberFormat("uz-UZ").format(Math.round(value || 0));
}

export function formatDateTime(value) {
  if (!value) {
    return "-";
  }

  const date = new Date(value);
  const day = String(date.getDate()).padStart(2, "0");
  const month = MONTHS[date.getMonth()];
  const year = date.getFullYear();
  const hour = String(date.getHours()).padStart(2, "0");
  const minute = String(date.getMinutes()).padStart(2, "0");
  const second = String(date.getSeconds()).padStart(2, "0");

  return `${day}-${month} ${year}, ${hour}:${minute}:${second}`;
}

export function formatShortDate(value) {
  if (!value) {
    return "-";
  }

  const date = new Date(value);
  const day = String(date.getDate()).padStart(2, "0");
  const hour = String(date.getHours()).padStart(2, "0");
  const minute = String(date.getMinutes()).padStart(2, "0");

  return `${day}-${MONTHS[date.getMonth()].slice(0, 3)} ${hour}:${minute}`;
}

export function getCellTone(cell) {
  if (!cell.enabled) {
    return "neutral";
  }

  if (cell.stock === 0 || cell.motorStatus === "Xato" || cell.dropSensorResult === "Xato") {
    return "danger";
  }

  if (cell.stock <= 2) {
    return "warning";
  }

  return "success";
}

export function getCellStateLabel(cell) {
  const tone = getCellTone(cell);

  if (tone === "neutral") {
    return "O'chirilgan";
  }

  if (tone === "danger") {
    return "Xato yoki bo'sh";
  }

  if (tone === "warning") {
    return "Kam qoldi";
  }

  return "Normal";
}

export function getSignalLabel(strength) {
  if (strength >= 80) {
    return "Kuchli";
  }

  if (strength >= 55) {
    return "Barqaror";
  }

  if (strength >= 30) {
    return "Zaif";
  }

  return "Kuchsiz";
}

export function clampPercent(value) {
  return Math.max(0, Math.min(100, value || 0));
}
