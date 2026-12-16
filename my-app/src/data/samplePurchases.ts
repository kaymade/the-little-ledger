import {
  getLocalDateString,
  getMonthlyStart,
  addDays,
} from "../utils/budgetPeriods";

export type Purchase = {
  id: number;
  category: string;
  amount: number;
  subcategory: string;
  date: string;
  notes: string;
};

const today = getLocalDateString(new Date());

const sampleBudgetStart = getMonthlyStart(today, 0, 1);

const previousPurchaseDate =
  today === sampleBudgetStart ? today : addDays(today, -1);

export const samplePurchases: Purchase[] = [
  {
    id: 0,
    category: "food-and-drink",
    amount: 50,
    subcategory: "groceries",
    date: today,
    notes: "",
  },
  {
    id: 1,
    category: "food-and-drink",
    amount: 10,
    subcategory: "coffee-tea",
    date: previousPurchaseDate,
    notes: "",
  },
];
