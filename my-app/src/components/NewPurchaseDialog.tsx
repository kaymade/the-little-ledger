import type { RefObject, SubmitEvent } from "react";
import { categoryLabels, subcategoryLabels } from "../data/purchaseLabels";
import { Dropdown } from "./Dropdown";
import { PipOpenBook } from "./PipOpenBook";
import { FormError } from "./FormError";
import { useFormErrors } from "../utils/useFormErrors";
import "./PurchaseDialogs.css";

type NewPurchaseDialogProps = {
  dialogRef: RefObject<HTMLDialogElement | null>;
  selectedValue: string;
  selectedSubValue: string;
  addExpenseTextAreaId: string;
  onCategoryChange: (category: string) => void;
  onSubcategoryChange: (subcategory: string) => void;
  onSubmit: (event: SubmitEvent<HTMLFormElement>) => void;
  onRequestClose: () => void;
};

export function NewPurchaseDialog({
  dialogRef,
  selectedValue,
  selectedSubValue,
  addExpenseTextAreaId,
  onCategoryChange,
  onSubcategoryChange,
  onSubmit,
  onRequestClose,
}: NewPurchaseDialogProps) {
  const subcategories = subcategoryLabels.get(selectedValue);

  const { errors, errorId, clearError, clearErrors, showErrors, fieldProps } =
    useFormErrors();

  function handleValidatedSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();

    const form = event.currentTarget;
    const formData = new FormData(form);

    const amount = Number(formData.get("amount"));
    const date = formData.get("date");

    const amountInput = form.querySelector<HTMLInputElement>('[name="amount"]');

    const nextErrors: Record<string, string> = {};

    if (!Number.isFinite(amount) || amount < 0.01) {
      nextErrors.amount = "Enter an amount greater than zero.";
    } else if (amountInput?.validity.stepMismatch) {
      nextErrors.amount = "Use no more than two decimal places.";
    }

    if (!date) {
      nextErrors.date = "Select a purchase date.";
    }

    if (!selectedValue) {
      nextErrors.category = "Select a category to continue.";
    }

    if (Object.keys(nextErrors).length > 0) {
      showErrors(nextErrors, form);
      return;
    }

    clearErrors();
    onSubmit(event);
  }

  return (
    <dialog id="new-expense-dialog" ref={dialogRef} onClose={clearErrors}>
      <div className="purchase-dialog-header">
        <PipOpenBook />
        <h2>Log a New Expense</h2>
        <button
          type="button"
          id="close-btn"
          className="purchase-dialog-close"
          aria-label="Close dialog"
          onClick={onRequestClose}
        >
          ✖
        </button>
      </div>

      <form
        method="post"
        onSubmit={handleValidatedSubmit}
        className="purchase-dialog-form"
        noValidate
      >
        <div className="purchase-field-pair">
          <label>
            Amount of purchase
            <span className="purchase-amount-input">
              <span aria-hidden="true">$</span>

              <input
                type="number"
                name="amount"
                placeholder="0.00"
                step="0.01"
                min="0.01"
                required
                {...fieldProps("amount")}
                onChange={(event) => {
                  if (event.currentTarget.validity.valid) {
                    clearError("amount");
                  }
                }}
              />
            </span>
            <FormError id={errorId("amount")} message={errors.amount} />
          </label>

          <label>
            Purchase date
            <input
              type="date"
              name="date"
              required
              {...fieldProps("date")}
              onChange={(event) => {
                if (event.currentTarget.validity.valid) {
                  clearError("date");
                }
              }}
            />
            <FormError id={errorId("date")} message={errors.date} />
          </label>
        </div>
        <div className="purchase-category-field">
          <label id="category-label" htmlFor="category-select">
            Category
          </label>

          <Dropdown
            id="category-select"
            name="categories"
            labelId="category-label"
            options={categoryLabels}
            selectedValue={selectedValue}
            onChange={(category) => {
              onCategoryChange(category);
              clearError("category");
            }}
            placeholder="Select a category"
            variant="sage"
            showIcons
            required
            field="category"
            invalid={Boolean(errors.category)}
            errorId={errorId("category")}
          />

          <FormError id={errorId("category")} message={errors.category} />
        </div>

        {subcategories && (
          <div className="purchase-category-field">
            <label id="subcategory-label" htmlFor="subcategory-select">
              Subcategory (optional)
            </label>

            <Dropdown
              key={selectedValue}
              id="subcategory-select"
              name={`${selectedValue}-sub`}
              labelId="subcategory-label"
              options={subcategories}
              selectedValue={selectedSubValue}
              onChange={onSubcategoryChange}
              placeholder="Select a subcategory"
              variant="vanilla"
              clearable
            />
          </div>
        )}

        <label>
          Notes (optional)
          <textarea
            id={addExpenseTextAreaId}
            name="expenseNotes"
            placeholder="Add a note"
            rows={4}
            cols={40}
          />
        </label>

        <div className="purchase-dialog-actions">
          <button
            type="submit"
            id="expense-submit"
            className="ledger-button ledger-button--primary receipt-primary-btns"
          >
            SAVE EXPENSE
          </button>
        </div>
      </form>
    </dialog>
  );
}
