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
import { FormError } from "./FormError";
import { useFormErrors } from "../utils/useFormErrors";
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
  const { errors, errorId, clearError, clearErrors, showErrors, fieldProps } =
    useFormErrors();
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

    const form = event.currentTarget;
    const price = Number(draftAmount);

    const amountInput = form.querySelector<HTMLInputElement>(
      '[data-field="amount"]',
    );

    const nextErrors: Record<string, string> = {};

    if (!categoryLabels.has(draftCategory)) {
      nextErrors.category = "Select a category to continue.";
    }

    if (!Number.isFinite(price) || price < 0.01) {
      nextErrors.amount = "Enter an amount greater than zero.";
    } else if (amountInput?.validity.stepMismatch) {
      nextErrors.amount = "Use no more than two decimal places.";
    }

    if (!draftStartDate) {
      nextErrors.startDate = "Select a start date.";
    }

    if (!draftDuration) {
      nextErrors.duration = "Select a budget duration.";
    }

    if (draftDuration === "custom") {
      if (!draftCustomEndDate) {
        nextErrors.endDate = "Select a closing date.";
      } else if (draftStartDate && draftCustomEndDate < draftStartDate) {
        nextErrors.endDate =
          "Choose a closing date on or after the start date.";
      } else if (maxCustomEndDate && draftCustomEndDate > maxCustomEndDate) {
        nextErrors.endDate = `Choose a closing date on or before ${maxCustomEndDate}.`;
      }
    }

    if (
      draftStartDate &&
      draftDuration &&
      draftDuration !== "custom" &&
      !canShowPreview
    ) {
      nextErrors.startDate = "Choose a valid start date for this budget.";
    }

    if (
      Object.keys(nextErrors).length > 0 ||
      !draftDuration ||
      !canShowPreview
    ) {
      showErrors(nextErrors, form);
      return;
    }

    clearErrors();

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
    <form className="budget-form" onSubmit={handleSubmit} noValidate>
      <label>
        Category
        <select
          value={draftCategory}
          required
          {...fieldProps("category")}
          onChange={(event) => {
            const value = event.currentTarget.value;

            setDraftCategory(value);

            if (value) clearError("category");
          }}
        >
          <option value="">Select a category</option>
          <CategoryOptions />
        </select>
        <FormError id={errorId("category")} message={errors.category} />
      </label>

      <label>
        Amount
        <input
          type="number"
          value={draftAmount}
          min="0.01"
          step="0.01"
          required
          {...fieldProps("amount")}
          onChange={(event) => {
            setDraftAmount(event.currentTarget.value);

            if (event.currentTarget.validity.valid) {
              clearError("amount");
            }
          }}
        />
        <FormError id={errorId("amount")} message={errors.amount} />
      </label>

      <label>
        Start date
        <input
          type="date"
          value={draftStartDate}
          required
          {...fieldProps("startDate")}
          onChange={(event) => {
            const value = event.currentTarget.value;

            setDraftStartDate(value);

            if (value) clearError("startDate");

            clearError("endDate");
          }}
        />
        <FormError id={errorId("startDate")} message={errors.startDate} />
      </label>

      <label>
        Duration
        <select
          value={draftDuration}
          required
          {...fieldProps("duration")}
          onChange={(event) => {
            const value = event.currentTarget.value;

            const selectedOption = durationOptions.find(
              (entry) => entry.value === value,
            );

            setDraftDuration(selectedOption?.value ?? "");

            if (selectedOption) clearError("duration");

            clearError("endDate");
          }}
        >
          <option value="">Select a duration</option>

          {durationOptions.map((entry) => (
            <option key={entry.value} value={entry.value}>
              {entry.label}
            </option>
          ))}
        </select>
        <FormError id={errorId("duration")} message={errors.duration} />
      </label>

      {draftDuration === "custom" && (
        <label>
          Closing date
          <input
            type="date"
            min={draftStartDate || undefined}
            max={maxCustomEndDate || undefined}
            value={draftCustomEndDate}
            required
            {...fieldProps("endDate")}
            onChange={(event) => {
              setDraftCustomEndDate(event.currentTarget.value);

              if (event.currentTarget.validity.valid) {
                clearError("endDate");
              }
            }}
          />
          <FormError id={errorId("endDate")} message={errors.endDate} />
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
      <button type="submit">SAVE</button>
      <button type="button" onClick={onCancel}>
        CANCEL
      </button>
    </form>
  );
}
