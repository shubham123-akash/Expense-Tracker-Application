import express from "express";
import { isAuthenticated } from "../middlewares/authMiddleware.js";
import {
  setBudget,
  getBudgets,
  deleteBudget,
  getOverBudgetAlerts,
} from "../controllers/budgetController.js";

const router = express.Router();

router.route("/set").post(isAuthenticated, setBudget);
router.route("/get").get(isAuthenticated, getBudgets);
router.route("/alerts").get(isAuthenticated, getOverBudgetAlerts);
router.route("/delete/:id").delete(isAuthenticated, deleteBudget);

export default router;