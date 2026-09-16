import express from "express";
import dotenv from "dotenv";
import connectDB from "./config/db.js";
import cors from "cors";
import cookieParser from "cookie-parser";
import userRouter from "./routes/authRoutes.js";
import incomeRouter from "./routes/incomeRoutes.js";
import expenseRouter from "./routes/expenseRoutes.js";
import dashboardRouter from "./routes/dashboardRoutes.js";
import budgetRouter from "./routes/budgetRoutes.js";
import recurringRouter from "./routes/recurringRoutes.js";


dotenv.config({
    path: ".env"
})

const app = express();

connectDB();





const corsOption = {
    origin: "http://localhost:5173",
    credentials: true
}

app.use(cors(corsOption));


app.use(express.urlencoded({extended: true}));
app.use(express.json());
app.use(cookieParser());

app.use("/api/v1/user", userRouter);
app.use("/api/v1/income", incomeRouter);
app.use("/api/v1/expense", expenseRouter);
app.use("/api/v1/dashboard", dashboardRouter);
app.use("/api/v1/budget", budgetRouter);
app.use("/api/v1/recurring", recurringRouter);


app.listen(process.env.PORT, () => {
    console.log(`server started at port: ${process.env.PORT}`);
})