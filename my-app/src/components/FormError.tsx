import "./FormError.css";

type FormErrorProps = {
  id: string;
  message?: string;
};

export function FormError({ id, message }: FormErrorProps) {
  if (!message) return null;

  return (
    <span id={id} className="form-error" role="alert">
      <span className="form-error-icon" aria-hidden="true">
        !
      </span>
      <span>{message}</span>
    </span>
  );
}
