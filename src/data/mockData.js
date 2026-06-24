import { APP_STATE_VERSION } from "../utils/storage";

const PRODUCT_POOL = [
  "Coca-Cola",
  "Fanta",
  "Pepsi",
  "Suv 0.5L",
  "Sharbat",
  "Energetik",
  "Qahva",
  "Chips",
  "Shokolad",
  "Batonchik",
  "Saqich",
  "Pechenye",
];

const MACHINE_CONFIG = [
  {
    id: "VENDING-01",
    location: "Farg'ona davlat texnika universiteti",
    online: true,
    signalType: "Wi-Fi",
    temperature: 6.8,
    voltage: 221,
    totalBalance: 1450000,
    todaySales: 29,
    todayRevenue: 352000,
    totalSales: 4180,
    cashToday: 98000,
    qrToday: 161000,
    cardToday: 93000,
    signalStrength: 88,
    doorStatus: "Yopiq",
    dropStatus: "Ready",
  },
  {
    id: "VENDING-02",
    location: "Talabalar yotoqxonasi",
    online: true,
    signalType: "GSM",
    temperature: 8.2,
    voltage: 219,
    totalBalance: 1110000,
    todaySales: 23,
    todayRevenue: 284000,
    totalSales: 3502,
    cashToday: 87000,
    qrToday: 124000,
    cardToday: 73000,
    signalStrength: 72,
    doorStatus: "Yopiq",
    dropStatus: "Product dropped",
  },
  {
    id: "VENDING-03",
    location: "Savdo markazi",
    online: false,
    signalType: "Wi-Fi",
    temperature: 10.1,
    voltage: 214,
    totalBalance: 905000,
    todaySales: 11,
    todayRevenue: 126000,
    totalSales: 2890,
    cashToday: 33000,
    qrToday: 42000,
    cardToday: 51000,
    signalStrength: 24,
    doorStatus: "Yopiq",
    dropStatus: "Ready",
  },
  {
    id: "VENDING-04",
    location: "Vokzal hududi",
    online: true,
    signalType: "GSM",
    temperature: 7.3,
    voltage: 223,
    totalBalance: 1320000,
    todaySales: 26,
    todayRevenue: 308000,
    totalSales: 3955,
    cashToday: 76000,
    qrToday: 156000,
    cardToday: 76000,
    signalStrength: 67,
    doorStatus: "Yopiq",
    dropStatus: "Sensor blocked",
  },
];

function minutesAgo(value) {
  return new Date(Date.now() - value * 60_000).toISOString();
}

function createCell(machineIndex, machineId, index) {
  const number = String(index + 1).padStart(2, "0");
  const basePrice = 4000 + ((machineIndex * 7 + index) % 8) * 1000;
  const stock = Math.max(0, (index + machineIndex * 2) % 9);
  const productName = PRODUCT_POOL[(index + machineIndex) % PRODUCT_POOL.length];
  const disabled = (machineIndex === 1 && index === 34) || (machineIndex === 2 && index === 30);
  const fault = (machineIndex === 2 && index === 7) || (machineIndex === 3 && index === 19);

  return {
    id: `${machineId}-CELL-${number}`,
    number,
    productName,
    price: basePrice,
    basePrice,
    stock,
    motorStatus: fault ? "Xato" : "Tayyor",
    dropSensorResult: fault ? "Xato" : stock === 0 ? "Bo'sh" : "Tayyor",
    lastSaleTime: minutesAgo((index + 1) * (machineIndex + 2)),
    enabled: !disabled,
  };
}

export function getMachineErrorStatus(machine) {
  if (!machine.online) {
    return "Aloqa uzilgan";
  }

  if (machine.dropSensor.currentStatus === "Sensor blocked") {
    return "Drop sensor ogohlantirish";
  }

  const errorCells = machine.cells.filter(
    (cell) => cell.enabled && (cell.stock === 0 || cell.motorStatus === "Xato" || cell.dropSensorResult === "Xato"),
  ).length;

  if (errorCells > 0) {
    return "Texnik tekshiruv kerak";
  }

  const lowStockCells = machine.cells.filter((cell) => cell.enabled && cell.stock > 0 && cell.stock <= 2).length;

  if (lowStockCells >= 6) {
    return "Past zaxira";
  }

  return "Normal";
}

function createMachine(config, machineIndex) {
  const cells = Array.from({ length: 36 }, (_, index) => createCell(machineIndex, config.id, index));

  const machine = {
    id: config.id,
    name: config.id,
    location: config.location,
    online: config.online,
    signalType: config.signalType,
    esp32Status: config.online ? "Faol" : "Uzilgan",
    gsmModuleStatus: config.online ? "Tayyor" : "Zaxira kutmoqda",
    doorStatus: config.doorStatus,
    temperature: config.temperature,
    powerVoltage: config.voltage,
    totalBalance: config.totalBalance,
    todaySales: config.todaySales,
    todayRevenue: config.todayRevenue,
    totalSales: config.totalSales,
    lastActivityTime: minutesAgo(10 + machineIndex * 6),
    cells,
    paymentSystemStatus: {
      cash: "Faol",
      qr: "Faol",
      card: "Faol",
      gsmBackup: "Faol",
    },
    payments: {
      cashToday: config.cashToday,
      qrToday: config.qrToday,
      cardToday: config.cardToday,
      totalAmount: config.cashToday + config.qrToday + config.cardToday,
    },
    paymentFlow: {
      running: false,
      stepIndex: -1,
      selectedCellNumber: "01",
      amount: cells[0].price,
    },
    monitoring: {
      wifiConnection: config.signalType === "Wi-Fi" ? "Ulangan" : "Kutish",
      gsmBackup: "Tayyor",
      signalStrength: config.signalStrength,
      lastSync: minutesAgo(3 + machineIndex),
      cloudStatus: config.online ? "Synced" : "Offline",
      raspberryStatus: "Kelajak integratsiyasi",
    },
    dropSensor: {
      currentStatus: config.dropStatus,
      history: Array.from({ length: 8 }, (_, index) => 54 + ((machineIndex * 17 + index * 9) % 36)),
      lastAlertAt: config.dropStatus === "Sensor blocked" ? minutesAgo(15) : null,
    },
    hardware: [
      "Arduino Mega Pro Mini",
      "36 motorli cell blok",
      "5V relay matrix",
      "Bill acceptor",
      "LCD 20x4 I2C",
      "4x4 keypad",
      "Drop sensor",
      "ESP32 monitoring",
      "GSM backup",
      "QR to'lov",
      "NFC terminal",
      "Raspberry Pi future server",
    ],
  };

  return {
    ...machine,
    errorStatus: getMachineErrorStatus(machine),
  };
}

function createInitialLogs() {
  return [
    {
      id: "log-01",
      time: minutesAgo(4),
      machineId: "VENDING-01",
      eventType: "Savdo",
      description: "Uyacha 04 dan mahsulot sotildi.",
      status: "OK",
    },
    {
      id: "log-02",
      time: minutesAgo(12),
      machineId: "VENDING-04",
      eventType: "Drop sensor",
      description: "Drop sensor 20 soniya faol qoldi, servis rejimi yoqildi.",
      status: "Ogohlantirish",
    },
    {
      id: "log-03",
      time: minutesAgo(22),
      machineId: "VENDING-02",
      eventType: "Narx",
      description: "Uyacha 12 narxi yangilandi.",
      status: "OK",
    },
    {
      id: "log-04",
      time: minutesAgo(38),
      machineId: "VENDING-03",
      eventType: "Tarmoq",
      description: "GSM zaxira kanali faollashtirildi.",
      status: "Ogohlantirish",
    },
    {
      id: "log-05",
      time: minutesAgo(59),
      machineId: "VENDING-01",
      eventType: "QR",
      description: "QR to'lov tasdiqlandi va motor ishga tushdi.",
      status: "OK",
    },
    {
      id: "log-06",
      time: minutesAgo(86),
      machineId: "VENDING-02",
      eventType: "Eshik",
      description: "Servis eshigi qisqa vaqtga ochildi.",
      status: "OK",
    },
    {
      id: "log-07",
      time: minutesAgo(115),
      machineId: "VENDING-04",
      eventType: "Zaxira",
      description: "Kam qolgan uyachalar bo'yicha ogohlantirish yuborildi.",
      status: "Ogohlantirish",
    },
    {
      id: "log-08",
      time: minutesAgo(144),
      machineId: "VENDING-03",
      eventType: "ESP32",
      description: "ESP32 monitoring aloqasi uzildi.",
      status: "Xato",
    },
  ];
}

export function createInitialState() {
  return {
    version: APP_STATE_VERSION,
    updatedAt: new Date().toISOString(),
    settings: {
      qrPayment: true,
      cardPayment: true,
      billAcceptor: true,
      gsmBackup: true,
      esp32Monitoring: true,
      soundAlert: true,
    },
    machines: MACHINE_CONFIG.map(createMachine),
    logs: createInitialLogs(),
  };
}
