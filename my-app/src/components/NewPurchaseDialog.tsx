import type { RefObject, SubmitEvent } from "react";
import { subcategoryLabels } from "../data/purchaseLabels";
import { CategoryDropdown } from "./CategoryDropdown";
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
              />
            </span>
          </label>

          <label>
            Purchase date
            <input type="date" name="date" required />
          </label>
        </div>
        <div className="purchase-category-field">
          <label id="category-label" htmlFor="category-select">
            Category
          </label>

          <CategoryDropdown
            selectedValue={selectedValue}
            onCategoryChange={onCategoryChange}
          />
        </div>

        {subcategories && (
          <label id={`${selectedValue}-sub`}>
            Subcategory (optional)
            <span className="purchase-category-control">
              <select
                name={`${selectedValue}-sub`}
                id={`${selectedValue}-select`}
                value={selectedSubValue}
                onChange={(event) => onSubcategoryChange(event.target.value)}
              >
                <option value="">Select a subcategory</option>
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
