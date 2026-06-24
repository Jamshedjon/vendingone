import { useEffect, useRef, useState } from "react";
import CellEditor from "./components/CellEditor";
import CellGrid from "./components/CellGrid";
import Dashboard from "./components/Dashboard";
import DropSensorPanel from "./components/DropSensorPanel";
import Header from "./components/Header";
import LogsTable from "./components/LogsTable";
import MachineDetails from "./components/MachineDetails";
import MachineList from "./components/MachineList";
import MonitoringPanel from "./components/MonitoringPanel";
import MotorTest from "./components/MotorTest";
import PaymentPanel from "./components/PaymentPanel";
import Settings from "./components/Settings";
import Sidebar from "./components/Sidebar";
import { createInitialState, getMachineErrorStatus } from "./data/mockData";
import { clearState, loadState, saveState } from "./utils/storage";

const PAYMENT_STEPS = [
  "Mahsulot tanlandi",
  "QR yaratildi",
  "To'lov kutilmoqda",
  "To'lov tasdiqlandi",
  "Motor faollashdi",
];

function addLog(logs, { machineId, eventType, description, status, time }) {
  return [
    {
      id: `${Date.now()}-${Math.random().toString(16).slice(2, 8)}`,
      machineId,
      eventType,
      description,
      status,
      time: time || new Date().toISOString(),
    },
    ...logs,
  ].slice(0, 80);
}

function buildTotals(machines) {
  const cells = machines.flatMap((machine) => machine.cells);
  const lowStockCells = cells.filter((cell) => cell.enabled && cell.stock > 0 && cell.stock <= 2).length;
  const errorCells = cells.filter(
    (cell) => cell.enabled && (cell.stock === 0 || cell.motorStatus === "Xato" || cell.dropSensorResult === "Xato"),
  ).length;
  const disabledCells = cells.filter((cell) => !cell.enabled).length;

  return {
    machineCount: machines.length,
    onlineCount: machines.filter((machine) => machine.online).length,
    offlineCount: machines.filter((machine) => !machine.online).length,
    todaySales: machines.reduce((sum, machine) => sum + machine.todaySales, 0),
    todayRevenue: machines.reduce((sum, machine) => sum + machine.todayRevenue, 0),
    totalBalance: machines.reduce((sum, machine) => sum + machine.totalBalance, 0),
    lowStockCells,
    errorCells,
    disabledCells,
    normalCells: cells.length - lowStockCells - errorCells - disabledCells,
    cashPayments: machines.reduce((sum, machine) => sum + machine.payments.cashToday, 0),
    qrPayments: machines.reduce((sum, machine) => sum + machine.payments.qrToday, 0),
    cardPayments: machines.reduce((sum, machine) => sum + machine.payments.cardToday, 0),
  };
}

function getPaymentTarget(machine) {
  return machine.cells.find((cell) => cell.enabled && cell.stock > 0) || machine.cells[0];
}

export default function App() {
  const [data, setData] = useState(() => loadState(createInitialState));
  const [activeSection, setActiveSection] = useState("dashboard");
  const [selectedMachineId, setSelectedMachineId] = useState(null);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [editingTarget, setEditingTarget] = useState(null);
  const timersRef = useRef([]);

  useEffect(() => {
    saveState(data);
  }, [data]);

  useEffect(() => {
    const intervalId = window.setInterval(() => setCurrentTime(new Date()), 1000);
    return () => window.clearInterval(intervalId);
  }, []);

  useEffect(() => {
    if (!selectedMachineId || !data.machines.some((machine) => machine.id === selectedMachineId)) {
      setSelectedMachineId(data.machines[0]?.id || null);
    }
  }, [data.machines, selectedMachineId]);

  useEffect(() => {
    return () => {
      timersRef.current.forEach((timerId) => window.clearTimeout(timerId));
    };
  }, []);

  const selectedMachine = data.machines.find((machine) => machine.id === selectedMachineId) || data.machines[0] || null;
  const editingMachine = editingTarget ? data.machines.find((machine) => machine.id === editingTarget.machineId) : null;
  const editingCell =
    editingTarget && editingMachine ? editingMachine.cells.find((cell) => cell.id === editingTarget.cellId) : null;

  const totals = buildTotals(data.machines);

  function openMachine(machineId, nextSection = "machine-details") {
    setSelectedMachineId(machineId);
    setActiveSection(nextSection);
  }

  function handleToggleStatus(machineId) {
    setData((current) => {
      const time = new Date().toISOString();
      const machines = current.machines.map((machine) => {
        if (machine.id !== machineId) {
          return machine;
        }

        const online = !machine.online;
        const updatedMachine = {
          ...machine,
          online,
          esp32Status: online ? "Faol" : "Uzilgan",
          gsmModuleStatus: online ? "Tayyor" : "Zaxira kutmoqda",
          monitoring: {
            ...machine.monitoring,
            cloudStatus: online ? "Synced" : "Offline",
            lastSync: time,
          },
          lastActivityTime: time,
        };

        return {
          ...updatedMachine,
          errorStatus: getMachineErrorStatus(updatedMachine),
        };
      });

      return {
        ...current,
        updatedAt: time,
        machines,
        logs: addLog(current.logs, {
          machineId,
          eventType: "Status",
          description: `Vending statusi ${machines.find((item) => item.id === machineId)?.online ? "online" : "offline"} holatga o'tdi.`,
          status: machines.find((item) => item.id === machineId)?.online ? "OK" : "Ogohlantirish",
          time,
        }),
      };
    });
  }

  function handleOpenCell(machineId, cellId) {
    setSelectedMachineId(machineId);
    setEditingTarget({ machineId, cellId });
  }

  function handleSaveCell(updatedCell) {
    if (!editingTarget) {
      return;
    }

    setData((current) => {
      const time = new Date().toISOString();
      const originalMachine = current.machines.find((machine) => machine.id === editingTarget.machineId);

      if (!originalMachine) {
        return current;
      }

      const previousCell = originalMachine.cells.find((cell) => cell.id === updatedCell.id);

      if (!previousCell) {
        return current;
      }

      const cells = originalMachine.cells.map((cell) => (cell.id === updatedCell.id ? updatedCell : cell));
      const refreshedMachine = {
        ...originalMachine,
        cells,
        lastActivityTime: time,
      };
      const machine = {
        ...refreshedMachine,
        errorStatus: getMachineErrorStatus(refreshedMachine),
      };
      const machines = current.machines.map((item) => (item.id === machine.id ? machine : item));

      let description = `Uyacha ${updatedCell.number} parametrlari yangilandi.`;

      if (previousCell.price !== updatedCell.price) {
        description = `Uyacha ${updatedCell.number} narxi ${previousCell.price} UZS dan ${updatedCell.price} UZS ga o'zgardi.`;
      } else if (previousCell.stock !== updatedCell.stock) {
        description = `Uyacha ${updatedCell.number} zaxirasi ${updatedCell.stock} dona qilib yangilandi.`;
      } else if (previousCell.enabled !== updatedCell.enabled) {
        description = updatedCell.enabled
          ? `Uyacha ${updatedCell.number} qayta faollashtirildi.`
          : `Uyacha ${updatedCell.number} vaqtincha o'chirildi.`;
      }

      return {
        ...current,
        updatedAt: time,
        machines,
        logs: addLog(current.logs, {
          machineId: machine.id,
          eventType: "Narx",
          description,
          status: "OK",
          time,
        }),
      };
    });

    setEditingTarget(null);
  }

  function handleRunMotorTest(machineId, cellNumber) {
    return new Promise((resolve) => {
      const startTime = new Date().toISOString();

      setData((current) => {
        const machines = current.machines.map((machine) => {
          if (machine.id !== machineId) {
            return machine;
          }

          const cells = machine.cells.map((cell) =>
            cell.number === cellNumber
              ? {
                  ...cell,
                  motorStatus: "Sinovda",
                }
              : cell,
          );
          const updatedMachine = {
            ...machine,
            cells,
            lastActivityTime: startTime,
          };

          return {
            ...updatedMachine,
            errorStatus: getMachineErrorStatus(updatedMachine),
          };
        });

        return {
          ...current,
          updatedAt: startTime,
          machines,
        };
      });

      const timeoutId = window.setTimeout(() => {
        setData((current) => {
          const machine = current.machines.find((item) => item.id === machineId);
          const targetCell = machine?.cells.find((cell) => cell.number === cellNumber);
          const isSuccess = Boolean(machine?.online && targetCell?.enabled && Number(cellNumber) % 7 !== 0);
          const time = new Date().toISOString();

          const machines = current.machines.map((item) => {
            if (item.id !== machineId) {
              return item;
            }

            const cells = item.cells.map((cell) =>
              cell.number === cellNumber
                ? {
                    ...cell,
                    motorStatus: isSuccess ? "Ishladi" : "Xato",
                    dropSensorResult: isSuccess ? "Mahsulot tushdi" : "Xato",
                  }
                : cell,
            );
            const updatedMachine = {
              ...item,
              cells,
              lastActivityTime: time,
            };

            return {
              ...updatedMachine,
              errorStatus: getMachineErrorStatus(updatedMachine),
            };
          });

          resolve({
            ok: isSuccess,
            message: isSuccess ? "Motor ishladi. Drop sensor: success." : "Motor testida xato. Drop sensor: fail.",
          });

          return {
            ...current,
            updatedAt: time,
            machines,
            logs: addLog(current.logs, {
              machineId,
              eventType: "Motor testi",
              description: `Uyacha ${cellNumber} uchun motor test bajarildi: ${isSuccess ? "Motor ishladi" : "Fail qaytdi"}.`,
              status: isSuccess ? "OK" : "Xato",
              time,
            }),
          };
        });
      }, 2000);

      timersRef.current.push(timeoutId);
    });
  }

  function schedulePaymentStep(machineId, nextStep) {
    const timeoutId = window.setTimeout(() => {
      if (nextStep < PAYMENT_STEPS.length - 1) {
        setData((current) => {
          const time = new Date().toISOString();

          return {
            ...current,
            updatedAt: time,
            machines: current.machines.map((machine) =>
              machine.id === machineId
                ? {
                    ...machine,
                    paymentFlow: {
                      ...machine.paymentFlow,
                      running: true,
                      stepIndex: nextStep,
                    },
                    lastActivityTime: time,
                  }
                : machine,
            ),
          };
        });

        schedulePaymentStep(machineId, nextStep + 1);
        return;
      }

      setData((current) => {
        const time = new Date().toISOString();
        const machines = current.machines.map((machine) => {
          if (machine.id !== machineId) {
            return machine;
          }

          const targetCell =
            machine.cells.find((cell) => cell.number === machine.paymentFlow.selectedCellNumber) || getPaymentTarget(machine);

          const cells = machine.cells.map((cell) =>
            cell.id === targetCell.id
              ? {
                  ...cell,
                  stock: Math.max(0, cell.stock - 1),
                  lastSaleTime: time,
                  dropSensorResult: "Mahsulot tushdi",
                  motorStatus: "Ishladi",
                }
              : cell,
          );

          const refreshedMachine = {
            ...machine,
            cells,
            todaySales: machine.todaySales + 1,
            todayRevenue: machine.todayRevenue + targetCell.price,
            totalSales: machine.totalSales + 1,
            totalBalance: machine.totalBalance + targetCell.price,
            payments: {
              ...machine.payments,
              qrToday: machine.payments.qrToday + targetCell.price,
              totalAmount: machine.payments.totalAmount + targetCell.price,
            },
            paymentFlow: {
              ...machine.paymentFlow,
              running: false,
              stepIndex: nextStep,
            },
            lastActivityTime: time,
          };

          return {
            ...refreshedMachine,
            errorStatus: getMachineErrorStatus(refreshedMachine),
          };
        });

        const machine = machines.find((item) => item.id === machineId);

        return {
          ...current,
          updatedAt: time,
          machines,
          logs: addLog(current.logs, {
            machineId,
            eventType: "QR",
            description: `QR to'lov tasdiqlandi, uyacha ${machine?.paymentFlow.selectedCellNumber} uchun motor faollashdi.`,
            status: "OK",
            time,
          }),
        };
      });
    }, 900);

    timersRef.current.push(timeoutId);
  }

  function handleSimulatePayment(machineId) {
    setData((current) => {
      const machine = current.machines.find((item) => item.id === machineId);

      if (!machine || machine.paymentFlow.running) {
        return current;
      }

      const targetCell = getPaymentTarget(machine);
      const time = new Date().toISOString();

      return {
        ...current,
        updatedAt: time,
        machines: current.machines.map((item) =>
          item.id === machineId
            ? {
                ...item,
                paymentFlow: {
                  running: true,
                  stepIndex: 0,
                  selectedCellNumber: targetCell.number,
                  amount: targetCell.price,
                },
                lastActivityTime: time,
              }
            : item,
        ),
      };
    });

    schedulePaymentStep(machineId, 1);
  }

  function handleToggleSetting(key) {
    setData((current) => {
      const time = new Date().toISOString();
      const nextValue = !current.settings[key];

      return {
        ...current,
        updatedAt: time,
        settings: {
          ...current.settings,
          [key]: nextValue,
        },
        logs: addLog(current.logs, {
          machineId: "SYSTEM",
          eventType: "Sozlama",
          description: `${key} ${nextValue ? "yoqildi" : "o'chirildi"}.`,
          status: "OK",
          time,
        }),
      };
    });
  }

  function handleResetData() {
    const accepted = window.confirm("Barcha ma'lumotlar tiklansinmi?");

    if (!accepted) {
      return;
    }

    timersRef.current.forEach((timerId) => window.clearTimeout(timerId));
    timersRef.current = [];
    clearState();
    const nextState = createInitialState();
    setData(nextState);
    setSelectedMachineId(nextState.machines[0]?.id || null);
    setActiveSection("dashboard");
    setEditingTarget(null);
  }

  function renderSection() {
    switch (activeSection) {
      case "dashboard":
        return <Dashboard machines={data.machines} totals={totals} onSelectMachine={(machineId) => openMachine(machineId)} />;
      case "machines":
        return (
          <MachineList
            machines={data.machines}
            selectedMachineId={selectedMachine?.id}
            onSelectMachine={(machineId) => openMachine(machineId)}
            onToggleStatus={handleToggleStatus}
          />
        );
      case "machine-details":
        return <MachineDetails machine={selectedMachine} onToggleStatus={handleToggleStatus} />;
      case "prices":
        return (
          <CellGrid
            machine={selectedMachine}
            onCellClick={handleOpenCell}
            title="Product price management"
            description="Uyachani bosib mahsulot nomi, narxi, stock va faol holatini tahrir qiling."
          />
        );
      case "inventory":
        return (
          <CellGrid
            machine={selectedMachine}
            onCellClick={handleOpenCell}
            title="Inventory / cell monitoring"
            description="6x6 grid orqali zaxira miqdori, bo'sh uyachalar va servis uchun o'chirilgan slotlar ko'rsatiladi."
          />
        );
      case "motor":
        return <MotorTest machine={selectedMachine} onRunTest={handleRunMotorTest} />;
      case "payments":
        return <PaymentPanel machine={selectedMachine} onSimulatePayment={handleSimulatePayment} />;
      case "monitoring":
        return <MonitoringPanel machine={selectedMachine} />;
      case "drop-sensor":
        return <DropSensorPanel machine={selectedMachine} />;
      case "logs":
        return <LogsTable logs={data.logs} />;
      case "settings":
        return <Settings settings={data.settings} onToggleSetting={handleToggleSetting} onResetData={handleResetData} />;
      default:
        return <Dashboard machines={data.machines} totals={totals} onSelectMachine={(machineId) => openMachine(machineId)} />;
    }
  }

  return (
    <div className="app-shell">
      <Sidebar
        activeSection={activeSection}
        onSectionChange={setActiveSection}
        selectedMachine={selectedMachine}
        onlineCount={totals.onlineCount}
        machineCount={totals.machineCount}
      />

      <main className="main-shell">
        <Header currentTime={currentTime} totals={totals} />
        {renderSection()}
      </main>

      {editingCell && editingMachine && (
        <CellEditor
          cell={editingCell}
          machineName={editingMachine.id}
          onClose={() => setEditingTarget(null)}
          onSave={handleSaveCell}
        />
      )}
    </div>
  );
}
