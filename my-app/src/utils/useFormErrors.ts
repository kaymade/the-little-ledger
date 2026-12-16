import { useId, useState } from "react";

type FormErrors = Record<string, string>;

export function useFormErrors() {
  const [errors, setErrors] = useState<FormErrors>({});
  const formId = useId();

  function errorId(field: string) {
    return `${formId}-${field}-error`;
  }

  function clearError(field: string) {
    setErrors((previous) => {
      if (!previous[field]) return previous;

      const updated = { ...previous };
      delete updated[field];

      return updated;
    });
  }

  function clearErrors() {
    setErrors({});
  }

  function showErrors(nextErrors: FormErrors, form: HTMLFormElement) {
    setErrors(nextErrors);

    const firstField = Object.keys(nextErrors)[0];

    if (!firstField) return;

    const target = form.querySelector<HTMLElement>(
      `[data-field="${firstField}]`,
    );

    target?.focus();
  }

  function fieldProps(field: string) {
    return {
      "data-field": field,
      "aria-invalid": Boolean(errors[field]),
      "aria-describedby": errors[field] ? errorId(field) : undefined,
    };
  }

  return {
    errors,
    errorId,
    clearError,
    clearErrors,
    showErrors,
    fieldProps,
  };
}
