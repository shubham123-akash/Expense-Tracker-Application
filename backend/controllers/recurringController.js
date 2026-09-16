import RecurringTransaction from "../models/RecurringTransaction.js";
import { processDueRecurring } from "../utils/recurringProcessor.js";

export const addRecurring = async (req, res) => {
  try {
    const userId = req.user._id;
    const { type, description, amount, category, frequency, startDate, endDate } = req.body;

    if (!type || !description || !amount || !category || !frequency || !startDate) {
      return res.status(400).json({
        message: "All fields are required",
        success: false,
      });
    }

    if (!["income", "expense"].includes(type)) {
      return res.status(400).json({ message: "Invalid type", success: false });
    }

    if (!["daily", "weekly", "monthly", "yearly"].includes(frequency)) {
      return res.status(400).json({ message: "Invalid frequency", success: false });
    }

    const start = new Date(startDate);

    const rule = await RecurringTransaction.create({
      userId,
      type,
      description,
      amount: Number(amount),
      category,
      frequency,
      startDate: start,
      endDate: endDate ? new Date(endDate) : null,
      nextDueDate: start,
    });

    // if the start date is today or in the past, generate the first
    // occurrence(s) immediately rather than waiting for the next fetch
    await processDueRecurring(userId);

    res.status(201).json({
      message: "Recurring transaction created",
      success: true,
      data: rule,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "server error", success: false });
  }
};

export const getAllRecurring = async (req, res) => {
  try {
    const userId = req.user._id;
    await processDueRecurring(userId);

    const rules = await RecurringTransaction.find({ userId }).sort({ nextDueDate: 1 });
    res.json({ success: true, data: rules });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "server error", success: false });
  }
};

export const updateRecurring = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;
    const { description, amount, category, isActive, endDate } = req.body;

    const update = {};
    if (description !== undefined) update.description = description;
    if (amount !== undefined) update.amount = Number(amount);
    if (category !== undefined) update.category = category;
    if (isActive !== undefined) update.isActive = isActive;
    if (endDate !== undefined) update.endDate = endDate ? new Date(endDate) : null;

    const rule = await RecurringTransaction.findOneAndUpdate(
      { _id: id, userId },
      update,
      { new: true, runValidators: true }
    );

    if (!rule) {
      return res.status(404).json({ message: "Recurring transaction not found", success: false });
    }

    res.json({ message: "Recurring transaction updated", success: true, data: rule });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "server error", success: false });
  }
};

export const deleteRecurring = async (req, res) => {
  try {
    const rule = await RecurringTransaction.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!rule) {
      return res.status(404).json({ message: "Recurring transaction not found", success: false });
    }

    res.json({ message: "Recurring transaction deleted", success: true });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "server error", success: false });
  }
};