import { PurchaseHistory } from "./components/PurchaseHistory";
import { Settings } from "./components/Settings";
import "./components/Buttons.css";
import "./App.css";
import { samplePurchases } from "./data/samplePurchases";
import { useEffect, useState } from "react";
import {
  sampleBudget,
  rolloverOptions,
  type RolloverMode,
  type Budget,
  type BudgetFormValues,
} from "./data/sampleBudget";
import { getPurchaseLabel } from "./data/purchaseLabels";
import { BudgetForm } from "./components/BudgetForm";
import { BudgetProgress } from "./components/BudgetProgress";
import { getBudgetTotals, renewBudget } from "./utils/budgetRenewal";
import { getLocalDateString } from "./utils/budgetPeriods";
import { formatCurrency } from "./utils/formatCurrency";
import { dateFormatter } from "./utils/dateFormatter";

function App() {
  const [budgets, setBudgets] = useState(sampleBudget);
  const [selectedBudgetId, setSelectedBudgetId] = useState<number | null>(null);
  const [budgetFormMode, setBudgetFormMode] = useState<"add" | "edit" | null>(
    null,
  );
  const [purchaseHistory, setPurchaseHistory] = useState(samplePurchases);
  const [defaultRolloverMode, setDefaultRolloverMode] = useState<RolloverMode>(
    () => {
      const saved = localStorage.getItem("little-ledger.default-rollover-mode");

      return (
        rolloverOptions.find((option) => option.value === saved)?.value ?? "off"
      );
    },
  );

  const [showSettings, setShowSettings] = useState(false);
  const [fullDate, setFullDate] = useState(
    () => localStorage.getItem("little-ledger.full-date") === "true",
  );

  const [today, setToday] = useState(() => getLocalDateString(new Date()));

  const [darkMode, setDarkMode] = useState(() => {
    const saved = localStorage.getItem("little-ledger.dark-mode");
    return saved === null
      ? window.matchMedia("(prefers-color-scheme: dark)").matches
      : saved === "true";
  });

  useEffect(() => {
    localStorage.setItem("little-ledger.full-date", String(fullDate));
  }, [fullDate]);

  useEffect(() => {
    document.documentElement.dataset.theme = darkMode ? "dark" : "light";
    localStorage.setItem("little-ledger.dark-mode", String(darkMode));
  }, [darkMode]);

  useEffect(() => {
    localStorage.setItem(
      "little-ledger.default-rollover-mode",
      defaultRolloverMode,
    );
  }, [defaultRolloverMode]);

  useEffect(() => {
    if (budgetFormMode !== null) return;

    function checkBudgetRenewals() {
      const day = getLocalDateString(new Date());
      setToday(day);

      setBudgets((current) => {
        const next = current.map((budgets) =>
          renewBudget(budgets, purchaseHistory, day),
        );

        const changed = next.some((budget, index) => budget !== current[index]);

        return changed ? next : current;
      });
    }

    const firstCheck = window.setTimeout(checkBudgetRenewals, 0);
    const interval = window.setInterval(checkBudgetRenewals, 60_000);

    window.addEventListener("focus", checkBudgetRenewals);

    return () => {
      window.clearTimeout(firstCheck);
      window.clearInterval(interval);
      window.removeEventListener("focus", checkBudgetRenewals);
    };
  }, [purchaseHistory, budgetFormMode]);

  const featuredBudget = budgets.find(
    (budget) => budget.id === selectedBudgetId,
  );

  function describeBudget(budget: Budget) {
    const startDate = new Date(`${budget.startdate}T00:00:00Z`);
    const endDate = new Date(`${budget.enddate}T00:00:00Z`);

    const budgetDates = dateFormatter.formatRange(startDate, endDate);

    const totals = getBudgetTotals(budget, purchaseHistory);

    return { budgetDates, ...totals };
  }

  const budgetSummary = featuredBudget ? describeBudget(featuredBudget) : null;

  const activeBudgets = budgets.filter(
    (budget) => budget.startdate <= today && budget.enddate >= today,
  );

  return (
    <>
      <section id="center">
        <div>
          <h1>the little ledger.</h1>
        </div>
        {!showSettings && (
          <button
            type="button"
            onClick={() => setShowSettings(true)}
            className="ledger-button ledger-button--secondary settings-nav-button settings-open-button"
          >
            Settings
          </button>
        )}
      </section>
      {!showSettings && !budgetFormMode && !featuredBudget && (
        <section id="active-budget">
          <div className="budget-section-header">
            <h2>Active Budgets</h2>
            <button
              type="button"
              className="ledger-button ledger-button--primary"
              onClick={() => setBudgetFormMode("add")}
            >
              Add New Budget
            </button>
          </div>
          <ul className="budget-list">
            {activeBudgets.map((budget) => {
              const label = getPurchaseLabel(budget.category, "");
              const { totalSpending, availableAmount } = getBudgetTotals(
                budget,
                purchaseHistory,
              );

              return (
                <li key={budget.id} className="budget-card">
                  <button
                    type="button"
                    className="budget-card-open"
                    aria-label={label}
                    onClick={() => setSelectedBudgetId(budget.id)}
                  />
                  <span aria-hidden="true">{label}</span>
                  <BudgetProgress
                    label={label}
                    spent={totalSpending}
                    available={availableAmount}
                  />
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {!showSettings && !budgetFormMode && featuredBudget && budgetSummary && (
        <section id="current-budget">
          <div className="budget-summary">
            <div className="budget-summary-nav">
              <button
                type="button"
                className="ledger-button ledger-button--secondary"
                onClick={() => setSelectedBudgetId(null)}
              >
                BACK
              </button>
              <button
                type="button"
                className="ledger-button ledger-button--primary"
                onClick={() => setBudgetFormMode("edit")}
              >
                Edit Budget
              </button>
            </div>
            <p className="budget-range">{budgetSummary.budgetDates}</p>
            <h2>{getPurchaseLabel(featuredBudget.category, "")}</h2>
            <p className="budget-amount">
              {formatCurrency(budgetSummary.availableAmount)}
            </p>
            <BudgetProgress
              label={getPurchaseLabel(featuredBudget.category, "")}
              spent={budgetSummary.totalSpending}
              available={budgetSummary.availableAmount}
            />
            <p className="budget-balance">
              {budgetSummary.budgetBalance < 0
                ? `Your current balance is ${formatCurrency(budgetSummary.budgetBalance)}. This means you have exceeded your monthly spending allotment.`
                : `You have ${formatCurrency(budgetSummary.budgetBalance)} remaining in your budget.`}
            </p>
          </div>
          <div className="purchase-history">
            <PurchaseHistory
              purchaseHistory={purchaseHistory}
              visiblePurchases={budgetSummary.budgetPurchases}
              fullDate={fullDate}
              setPurchaseHistory={setPurchaseHistory}
            />
          </div>
        </section>
      )}
      {budgetFormMode && (
        <section hidden={showSettings}>
          <BudgetForm
            initialBudget={
              budgetFormMode === "edit" ? featuredBudget : undefined
            }
            onSave={handleBudgetSave}
            onCancel={() => setBudgetFormMode(null)}
            defaultRolloverMode={defaultRolloverMode}
          />
        </section>
      )}
      {showSettings && (
        <Settings
          fullDate={fullDate}
          onFullDateChange={setFullDate}
          darkMode={darkMode}
          onDarkModeChange={setDarkMode}
          onBack={() => setShowSettings(false)}
          defaultRolloverMode={defaultRolloverMode}
          setDefaultRolloverMode={setDefaultRolloverMode}
        />
      )}
    </>
  );

  function withBudgetSchedule(
    fields: BudgetFormValues,
    previousBudget: Budget | undefined,
  ) {
    const openingDay = Number(fields.startdate.slice(-2));

    const sameMonthlyStart =
      previousBudget?.duration === "month" &&
      previousBudget?.startdate === fields.startdate;

    const monthlyAnchorDay =
      fields.duration === "month"
        ? ((sameMonthlyStart ? previousBudget.monthlyAnchorDay : null) ??
          openingDay)
        : null;

    return {
      ...fields,
      rolloverAmount: previousBudget?.rolloverAmount ?? 0,
      monthlyAnchorDay,
    };
  }

  function handleBudgetSave(fields: BudgetFormValues) {
    if (budgetFormMode === "add") {
      const newId = Math.max(0, ...budgets.map((budget) => budget.id)) + 1;
      const newBudget = {
        ...withBudgetSchedule(fields, undefined),
        id: newId,
      };

      setBudgets((current) => [...current, newBudget]);

      setSelectedBudgetId(newId);
    } else if (budgetFormMode === "edit" && selectedBudgetId !== null) {
      setBudgets((current) =>
        current.map((budget) =>
          budget.id === selectedBudgetId
            ? { ...budget, ...withBudgetSchedule(fields, budget) }
            : budget,
        ),
      );
    }

    setBudgetFormMode(null);
  }
}

export default App;
