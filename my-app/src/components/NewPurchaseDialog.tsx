import type { RefObject, SubmitEvent } from "react";
import { subcategoryLabels } from "../data/purchaseLabels";
import { CategoryOptions } from "./CategoryOptions";
import { PipOpenBook } from "./PipOpenBook";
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

  return (
    <dialog id="new-expense-dialog" ref={dialogRef}>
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

      <form method="post" onSubmit={onSubmit} className="purchase-dialog-form">
        <div className="purchase-field-pair">
          <label>
            Amount of Purchase:
            <span className="purchase-amount-input">
              <span aria-hidden="true">$</span>
              <input
                type="number"
                name="amount"
                placeholder="0.00"
                step="0.01"
                min="0.01"
                required
              />
            </span>
          </label>

          <label>
            Purchase Date:
            <input type="date" name="date" required />
          </label>
        </div>
        <label>
          Category:
          <span className="purchase-category-control">
            <select
              name="categories"
              id="category-select"
              value={selectedValue}
              onChange={(event) => onCategoryChange(event.target.value)}
              required
            >
              <option value="">Please select a category.</option>
              <CategoryOptions />
            </select>
          </span>
        </label>

        {subcategories && (
          <label id={`${selectedValue}-sub`}>
            Subcategory:
            <span className="purchase-category-control">
              <select
                name={`${selectedValue}-sub`}
                id={`${selectedValue}-select`}
                value={selectedSubValue}
                onChange={(event) => onSubcategoryChange(event.target.value)}
              >
                <option value="">No subcategory currently selected.</option>
                {Array.from(subcategories, ([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </span>
          </label>
        )}

        <label>
          Notes:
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
