import Budget from "../models/Budget.js";
import Expense from "../models/Expense.js";

// normalizes any date to the 1st of that month at midnight, so
// "2026-09-15" and "2026-09-01" both map to the same budget period
const startOfMonth = (dateInput) => {
  const d = dateInput ? new Date(dateInput) : new Date();
  return new Date(d.getFullYear(), d.getMonth(), 1);
};

const endOfMonth = (monthDate) => {
  return new Date(monthDate.getFullYear(), monthDate.getMonth() + 1, 0, 23, 59, 59, 999);
};

// create a budget, or update the limit if one already exists
// for this user + category + month (upsert)
export const setBudget = async (req, res) => {
  try {
    const userId = req.user._id;
    const { category, limit, month, alertThreshold } = req.body;

    if (!category || limit === undefined || limit === null) {
      return res.status(400).json({
        message: "Category and limit are required",
        success: false,
      });
    }

    const numericLimit = Number(limit);
    if (Number.isNaN(numericLimit) || numericLimit < 0) {
      return res.status(400).json({
        message: "Limit must be a positive number",
        success: false,
      });
    }

    const monthStart = startOfMonth(month);

    const budget = await Budget.findOneAndUpdate(
      { userId, category, month: monthStart },
      {
        userId,
        category,
        month: monthStart,
        limit: numericLimit,
        ...(alertThreshold ? { alertThreshold: Number(alertThreshold) } : {}),
      },
      { new: true, upsert: true, runValidators: true }
    );

    res.status(200).json({
      message: "Budget saved successfully",
      success: true,
      data: budget,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "server error", success: false });
  }
};

// get all budgets for a given month, each annotated with how much
// has actually been spent in that category so far this month
export const getBudgets = async (req, res) => {
  try {
    const userId = req.user._id;
    const monthStart = startOfMonth(req.query.month);
    const monthEnd = endOfMonth(monthStart);

    const budgets = await Budget.find({ userId, month: monthStart }).lean();

    // pull every expense in this month once, then group by category
    // in memory, rather than running a query per budget
    const expenses = await Expense.find({
      userId,
      date: { $gte: monthStart, $lte: monthEnd },
    }).lean();

    const spentByCategory = {};
    for (const exp of expenses) {
      const cat = exp.category || "Other";
      spentByCategory[cat] = (spentByCategory[cat] || 0) + Number(exp.amount || 0);
    }

    const data = budgets.map((b) => {
      const spent = spentByCategory[b.category] || 0;
      const percentUsed = b.limit === 0 ? 0 : Math.round((spent / b.limit) * 100);

      return {
        ...b,
        spent,
        remaining: b.limit - spent,
        percentUsed,
        isOverBudget: spent > b.limit,
        isNearLimit: !((spent > b.limit)) && percentUsed >= (b.alertThreshold || 80),
      };
    });

    res.json({ success: true, data });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "server error", success: false });
  }
};

// delete a budget
export const deleteBudget = async (req, res) => {
  try {
    const budget = await Budget.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!budget) {
      return res.status(404).json({
        message: "Budget not found",
        success: false,
      });
    }

    res.json({ message: "Budget deleted successfully", success: true });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "server error", success: false });
  }
};

// lightweight endpoint the frontend can poll (e.g. on dashboard load)
// to know which categories are currently over budget, for banner alerts
export const getOverBudgetAlerts = async (req, res) => {
  try {
    const userId = req.user._id;
    const monthStart = startOfMonth();
    const monthEnd = endOfMonth(monthStart);

    const [budgets, expenses] = await Promise.all([
      Budget.find({ userId, month: monthStart }).lean(),
      Expense.find({ userId, date: { $gte: monthStart, $lte: monthEnd } }).lean(),
    ]);

    const spentByCategory = {};
    for (const exp of expenses) {
      const cat = exp.category || "Other";
      spentByCategory[cat] = (spentByCategory[cat] || 0) + Number(exp.amount || 0);
    }

    const alerts = budgets
      .map((b) => {
        const spent = spentByCategory[b.category] || 0;
        return {
          category: b.category,
          limit: b.limit,
          spent,
          overBy: spent - b.limit,
          percentUsed: b.limit === 0 ? 0 : Math.round((spent / b.limit) * 100),
        };
      })
      .filter((b) => b.spent > b.limit);

    res.json({ success: true, data: alerts });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "server error", success: false });
  }
};