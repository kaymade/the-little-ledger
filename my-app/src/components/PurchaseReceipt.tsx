import type { RefObject, SubmitEvent } from "react";
import { getPurchaseLabel } from "../data/purchaseLabels";
import type { Purchase } from "../data/samplePurchases";
import { formatPurchaseDate } from "../utils/formatPurchaseDate";
import { formatCurrency } from "../utils/formatCurrency";
import { CategoryOptions } from "./CategoryOptions";
import { FormError } from "./FormError";
import { useFormErrors } from "../utils/useFormErrors";
import "./PurchaseDialogs.css";

type PurchaseReceiptProps = {
  dialogRef: RefObject<HTMLDialogElement | null>;
  selectedPurchase: Purchase | undefined;
  edit: boolean;
  onEdit: () => void;
  onSave: (event: SubmitEvent<HTMLFormElement>) => void;
  onRequestClose: () => void;
  onClose: () => void;
  onDelete: () => void;
  fullDate: boolean;
};

function ReceiptDetailRow({ label, value }: { label: string; value: string }) {
  return (
    <p className="receipt-detail-row">
      <span className="receipt-detail-label">{label}</span>
      <span className="receipt-detail-value">{value}</span>
    </p>
  );
}

export function PurchaseReceipt({
  dialogRef,
  selectedPurchase,
  edit,
  onEdit,
  onSave,
  onRequestClose,
  onClose,
  onDelete,
  fullDate,
}: PurchaseReceiptProps) {
  const { errors, errorId, clearError, clearErrors, showErrors, fieldProps } =
    useFormErrors();

  function handleValidatedSave(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();

    const form = event.currentTarget;
    const formData = new FormData(form);

    const amount = Number(formData.get("purchase-amount"));
    const date = formData.get("date");
    const category = formData.get("categories");

    const amountInput = form.querySelector<HTMLInputElement>(
      '[name="purchase-amount"]',
    );

    const nextErrors: Record<string, string> = {};

    if (!Number.isFinite(amount) || amount < 0.01) {
      nextErrors.amount = "Enter an amount greater than zero.";
    } else if (amountInput?.validity.stepMismatch) {
      nextErrors.amount = "Use no more than two decimal places.";
    }

    if (!date) {
      nextErrors.date = "Select a purchase date.";
    }

    if (!category) {
      nextErrors.category = "Select a category to continue.";
    }

    if (Object.keys(nextErrors).length > 0) {
      showErrors(nextErrors, form);
      return;
    }

    clearErrors();
    onSave(event);
  }

  return (
    <dialog
      id="purchase-details-dialog"
      ref={dialogRef}
      onClose={() => {
        clearErrors();
        onClose();
      }}
    >
      <div className="purchase-dialog-header">
        <h2>Purchase Details</h2>
        <button
          type="button"
          onClick={onRequestClose}
          className="purchase-dialog-close"
          aria-label="Close dialog"
        >
          ✖
        </button>
      </div>
      <hr className="purchase-dialog-divider" />
      <form
        method="post"
        onSubmit={handleValidatedSave}
        noValidate
        className={
          edit
            ? "purchase-dialog-form purchase-dialog-form--edit"
            : "purchase-dialog-form"
        }
      >
        {selectedPurchase &&
          (edit ? (
            <>
              <label>
                Amount of purchase
                <input
                  type="number"
                  name="purchase-amount"
                  defaultValue={selectedPurchase.amount}
                  required
                  min="0.01"
                  step="0.01"
                  {...fieldProps("amount")}
                  onChange={(event) => {
                    if (event.currentTarget.validity.valid) {
                      clearError("amount");
                    }
                  }}
                />
                <FormError id={errorId("amount")} message={errors.amount} />
              </label>

              <label>
                Purchase date
                <input
                  type="date"
                  name="date"
                  defaultValue={selectedPurchase.date}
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

              <label className="purchase-field-full">
                Category
                <select
                  name="categories"
                  id="category-select-edit"
                  defaultValue={selectedPurchase.category}
                  required
                  {...fieldProps("category")}
                  onChange={(event) => {
                    if (event.currentTarget.value) {
                      clearError("category");
                    }
                  }}
                >
                  <option value="">Select a category</option>
                  <CategoryOptions />
                </select>
                <FormError id={errorId("category")} message={errors.category} />
              </label>
              <label className="purchase-field-full">
                Notes (optional)
                <textarea
                  name="notes"
                  placeholder="Add a note"
                  defaultValue={selectedPurchase.notes}
                  rows={3}
                />
              </label>
            </>
          ) : (
            <>
              <p className="receipt-amount">
                <span className="receipt-amount-label">Amount of purchase</span>
                <span className="receipt-amount-value">
                  {formatCurrency(selectedPurchase.amount)}
                </span>
              </p>
              <ReceiptDetailRow
                label="Purchase date"
                value={formatPurchaseDate(selectedPurchase.date, fullDate)}
              />
              <ReceiptDetailRow
                label="Category"
                value={getPurchaseLabel(selectedPurchase.category, "")}
              />
              <ReceiptDetailRow label="Notes" value={selectedPurchase.notes} />
            </>
          ))}
        <div className="purchase-dialog-actions">
          {edit ? (
            <button
              type="submit"
              id="save-edits"
              className="ledger-button ledger-button--primary receipt-primary-btns"
            >
              SAVE
            </button>
          ) : (
            <button
              onClick={(event) => {
                // Edit becomes Save during this click, so prevent an accidental submit.
                event.preventDefault();
                onEdit();
              }}
              type="button"
              className="ledger-button ledger-button--primary receipt-primary-btns"
            >
              EDIT
            </button>
          )}
          <button
            type="button"
            onClick={onDelete}
            className="ledger-button ledger-button--secondary receipt-secondary-btns"
          >
            DELETE
          </button>
        </div>
      </form>
    </dialog>
  );
}
