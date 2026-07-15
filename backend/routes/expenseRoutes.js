import express from "express";
import { isAuthenticated } from "../middlewares/authMiddleware.js";
import { addExpense, deleteExpense, downloadExpenseExcel, getAllExpense, getExpenseOverview, updateExpense } from "../controllers/expenseController.js";


const router = express.Router();

router.route("/add").post(isAuthenticated, addExpense);
router.route("/get").get(isAuthenticated, getAllExpense);

router.route("/update/:id").put(isAuthenticated, updateExpense);
router.route("/downloadexcel").get(isAuthenticated, downloadExpenseExcel);

router.route("/delete/:id").delete(isAuthenticated, deleteExpense);
router.route("/overview").get(isAuthenticated, getExpenseOverview);

export default router;