import { formatCurrency } from "../utils/formatCurrency";
import "./BudgetProgress.css";

type BudgetProgressProps = {
  label: string;
  spent: number;
  available: number;
};

export function BudgetProgress({ label, spent, available }: BudgetProgressProps) {
  const percentage =
    available > 0
      ? Math.min(100, Math.max(0, (spent / available) * 100))
      : spent > 0 || available < 0
        ? 100
        : 0;
  const spendingText = `${formatCurrency(spent)} of ${formatCurrency(available)} spent`;

  return (
    <div className="budget-progress">
      <meter
        min={0}
        max={100}
        value={percentage}
        aria-label={`${label} budget used`}
        aria-valuetext={spendingText}
      />
      <span className="budget-progress-track" aria-hidden="true">
        <span
          className="budget-progress-fill"
          style={{ width: `${percentage}%` }}
        />
      </span>
      <p>{spendingText}</p>
    </div>
  );
}
