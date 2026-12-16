import { useState, type SubmitEvent } from "react";
import {
  type Budget,
  type BudgetDuration,
  type BudgetFormValues,
  type RolloverMode,
} from "../data/sampleBudget";
import { categoryLabels } from "../data/purchaseLabels";
import { getBudgetEndDate, getMonthlyStart } from "../utils/budgetPeriods";
import { CategoryOptions } from "./CategoryOptions";
import { RolloverSelect } from "./RolloverSelect";
import "./BudgetForm.css";

type BudgetFormProps = {
  initialBudget: Budget | undefined;
  onSave: (fields: BudgetFormValues) => void;
  defaultRolloverMode: RolloverMode;
  onCancel: () => void;
};

const durationOptions: { value: BudgetDuration; label: string }[] = [
  { value: "week", label: "One week" },
  { value: "two-weeks", label: "Two weeks" },
  { value: "three-weeks", label: "Three weeks" },
  { value: "month", label: "One calendar month" },
  { value: "custom", label: "Custom date range" },
];

export function BudgetForm({
  initialBudget,
  onSave,
  defaultRolloverMode,
  onCancel,
}: BudgetFormProps) {
  const [draftCategory, setDraftCategory] = useState(
    initialBudget?.category ?? "",
  );
  const [draftAmount, setDraftAmount] = useState(
    initialBudget ? String(initialBudget.amount) : "",
  );
  const [draftStartDate, setDraftStartDate] = useState(
    initialBudget?.startdate ?? "",
  );
  const [draftDuration, setDraftDuration] = useState<BudgetDuration | "">(
    initialBudget?.duration ?? "",
  );
  const [draftCustomEndDate, setDraftCustomEndDate] = useState(
    initialBudget?.duration === "custom" ? initialBudget.enddate : "",
  );
  const [draftRepeat, setDraftRepeat] = useState(
    initialBudget?.repeat ?? false,
  );
  const [draftRolloverMode, setDraftRolloverMode] = useState<RolloverMode>(
    initialBudget?.rolloverMode ?? defaultRolloverMode,
  );
  const [formError, setFormError] = useState("");
  const sameMonthlyStart =
    initialBudget?.duration === "month" &&
    draftDuration === "month" &&
    initialBudget.startdate === draftStartDate;

  const previewAnchor = sameMonthlyStart
    ? (initialBudget.monthlyAnchorDay ?? undefined)
    : undefined;

  const previewEndDate =
    draftStartDate && draftDuration
      ? getBudgetEndDate(
          draftStartDate,
          draftDuration,
          draftCustomEndDate,
          previewAnchor,
        )
      : "";

  const oneYearEndDate = draftStartDate
    ? getMonthlyStart(draftStartDate, 12, Number(draftStartDate.slice(-2)))
    : "";

  const savedCustomEndDate =
    initialBudget?.duration === "custom" &&
    draftDuration === "custom" &&
    initialBudget.startdate === draftStartDate
      ? initialBudget.enddate
      : "";

  const maxCustomEndDate =
    savedCustomEndDate > oneYearEndDate ? savedCustomEndDate : oneYearEndDate;

  const canShowPreview =
    draftStartDate !== "" &&
    previewEndDate !== "" &&
    previewEndDate >= draftStartDate &&
    (draftDuration !== "custom" || previewEndDate <= maxCustomEndDate);

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();

    const price = Number(draftAmount);

    if (
      !categoryLabels.has(draftCategory) ||
      !Number.isFinite(price) ||
      price < 0.01 ||
      !draftStartDate ||
      !draftDuration ||
      !canShowPreview
    ) {
      setFormError("Enter a valid end date.");
      return;
    }

    onSave({
      amount: price,
      category: draftCategory,
      startdate: draftStartDate,
      enddate: previewEndDate,
      duration: draftDuration,
      repeat: draftRepeat,
      rolloverMode: draftRolloverMode,
    });
  }

  return (
    <form className="budget-form" onSubmit={handleSubmit}>
      <label>
        Category
        <select
          value={draftCategory}
          onChange={(event) => setDraftCategory(event.currentTarget.value)}
        >
          <option value="">Select a category</option>
          <CategoryOptions />
        </select>
      </label>
      <label>
        Amount
        <input
          type="number"
          value={draftAmount}
          onChange={(event) => setDraftAmount(event.currentTarget.value)}
          min="0.01"
          step="0.01"
        />
      </label>
      <label>
        Start Date
        <input
          type="date"
          value={draftStartDate}
          onChange={(event) => setDraftStartDate(event.currentTarget.value)}
        />
      </label>
      <label>
        Duration
        <select
          value={draftDuration}
          onChange={(event) => {
            const value = event.currentTarget.value;
            const selectedOption = durationOptions.find(
              (entry) => entry.value === value,
            );
            setDraftDuration(selectedOption?.value ?? "");
          }}
        >
          <option value="">Select a duration</option>
          {durationOptions.map((entry) => (
            <option key={entry.value} value={entry.value}>
              {entry.label}
            </option>
          ))}
        </select>
      </label>
      {draftDuration === "custom" && (
        <label>
          Closing Date
          <input
            type="date"
            min={draftStartDate || undefined}
            max={maxCustomEndDate || undefined}
            value={draftCustomEndDate}
            onChange={(event) =>
              setDraftCustomEndDate(event.currentTarget.value)
            }
          />
        </label>
      )}
      {canShowPreview && (
        <p>
          {draftStartDate} through {previewEndDate}
        </p>
      )}
      <label>
        <input
          type="checkbox"
          checked={draftRepeat}
          onChange={(event) => setDraftRepeat(event.currentTarget.checked)}
        />
        Repeat Budget
      </label>

      <label className="budget-rollover-field">
        Budget Rollover
        <RolloverSelect
          value={draftRolloverMode}
          disabled={!draftRepeat}
          onChange={setDraftRolloverMode}
        />
      </label>
      {formError && <p role="alert">{formError}</p>}
      <button type="submit">SAVE</button>
      <button type="button" onClick={onCancel}>
        CANCEL
      </button>
    </form>
  );
}
