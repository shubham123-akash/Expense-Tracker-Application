import express from "express";
import { isAuthenticated } from "../middlewares/authMiddleware.js";
import {
  addRecurring,
  getAllRecurring,
  updateRecurring,
  deleteRecurring,
} from "../controllers/recurringController.js";

const router = express.Router();

router.route("/add").post(isAuthenticated, addRecurring);
router.route("/get").get(isAuthenticated, getAllRecurring);
router.route("/update/:id").put(isAuthenticated, updateRecurring);
router.route("/delete/:id").delete(isAuthenticated, deleteRecurring);

export default router;