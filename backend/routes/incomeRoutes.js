import express from "express";
import { isAuthenticated } from "../middlewares/authMiddleware.js";
import { addIncome, deleteIncome, downloadIncomeExcel, getAllIncome, getIncomeOverview, updateIncome } from "../controllers/incomeController.js";

const router = express.Router();

router.route("/add").post(isAuthenticated, addIncome);
router.route("/get").get(isAuthenticated, getAllIncome);

router.route("/update/:id").put(isAuthenticated, updateIncome);
router.route("/dowmloadexcel").get(isAuthenticated, downloadIncomeExcel);

router.route("/delete/:id").delete(isAuthenticated, deleteIncome);
router.route("/overview").get(isAuthenticated, getIncomeOverview);

export default router;