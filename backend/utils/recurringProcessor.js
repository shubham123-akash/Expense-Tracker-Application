import RecurringTransaction from "../models/RecurringTransaction.js";
import Income from "../models/Income.js";
import Expense from "../models/Expense.js";

export const advanceDate = (date, frequency) => {
  const next = new Date(date);
  switch (frequency) {
    case "daily":
      next.setDate(next.getDate() + 1);
      break;
    case "weekly":
      next.setDate(next.getDate() + 7);
      break;
    case "monthly":
      next.setMonth(next.getMonth() + 1);
      break;
    case "yearly":
      next.setFullYear(next.getFullYear() + 1);
      break;
    default:
      next.setMonth(next.getMonth() + 1);
  }
  return next;
};

// Finds every active recurring rule whose nextDueDate has arrived,
// generates the real Income/Expense record(s) for it - catching up on
// any missed periods - and advances nextDueDate past "now". Capped at
// 60 iterations per rule so an old rule can't spin forever.
export const processDueRecurring = async (userId) => {
  const now = new Date();

  const dueRules = await RecurringTransaction.find({
    userId,
    isActive: true,
    nextDueDate: { $lte: now },
  });

  for (const rule of dueRules) {
    let iterations = 0;

    while (rule.nextDueDate <= now && iterations < 60) {
      if (rule.endDate && rule.nextDueDate > rule.endDate) {
        rule.isActive = false;
        break;
      }

      const Model = rule.type === "income" ? Income : Expense;
      await Model.create({
        userId,
        amount: rule.amount,
        category: rule.category,
        description: `${rule.description} (auto-generated)`,
        date: rule.nextDueDate,
      });

      rule.lastProcessedDate = rule.nextDueDate;
      rule.nextDueDate = advanceDate(rule.nextDueDate, rule.frequency);
      iterations += 1;
    }

    await rule.save();
  }
};