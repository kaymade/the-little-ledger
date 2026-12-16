import { categoryLabels } from "../data/purchaseLabels";

export function CategoryOptions() {
  return Array.from(categoryLabels, ([value, label]) => (
    <option key={value} value={value}>
      {label}
    </option>
  ));
}
