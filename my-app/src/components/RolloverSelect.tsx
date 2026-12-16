import { rolloverOptions, type RolloverMode } from "../data/sampleBudget";

type RolloverSelectProps = {
  value: RolloverMode;
  onChange: (value: RolloverMode) => void;
  disabled?: boolean;
};

export function RolloverSelect({ value, onChange, disabled }: RolloverSelectProps) {
  return (
    <select
      value={value}
      disabled={disabled}
      onChange={(event) => {
        const option = rolloverOptions.find(
          (entry) => entry.value === event.currentTarget.value,
        );
        if (option) onChange(option.value);
      }}
    >
      {rolloverOptions.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  );
}
