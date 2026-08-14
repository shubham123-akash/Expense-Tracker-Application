import Expense from "../models/Expense.js";
import getDateRange from "../utils/dataFilter.js";
import XLSX from "xlsx";


// add expense
export const addExpense = async(req, res) => {
    try {

      const userId = req.user._id;
      const { description, amount, category, date } = req.body;

      if(!description || !amount || !category || !date){
          return res.status(400).json({
            message: "All fields are required",
            success: false
          });
      }

      const parsedDate = new Date(date);

      if (isNaN(parsedDate.getTime())) {
        return res.status(400).json({
          success: false,
          message: "Invalid date"
        });
      }

      const newExpense = new Expense({
        userId,
        description,
        amount,
        category,
        date: new Date(date)
      });
  
      await newExpense.save();
      res.json({
        message: "Expense added successfully",
        success: true
      })
        
    } catch (error) {
      console.log(error);
      res.status(500).json({ message: "server error", success: false });
    }
}



// get all expense
export const getAllExpense = async(req, res) => {
    try {
      const userId = req.user._id;
  
      const expense = await Expense.find({userId}).sort({date: -1});
      res.json(expense);
    } catch (error) {
      console.log(error);
      res.status(500).json({ message: "server error", success: false });
    }
}




// update an expense
export const updateExpense = async(req, res) => {
  try {

    const {id} = req.params;
    const userId = req.user._id;

    const {description, amount} = req.body;

    const updatedExpense = await Expense.findOneAndUpdate(
      {_id: id, userId},
      {description, amount},
      {new: true}
    );

    if(!updatedExpense){
      return res.status(404).json({
        message: "Expense not found",
        success: false
      });
    }

    res.json({
      message: "Expense updated successfully",
      success: true,
      data: updatedExpense
    });

  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "server error", success: false });
  }
}




// to delete an expense
export const deleteExpense = async(req, res) => {
  try {

    const expense = await Expense.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id
    });
  
    if(!expense){
      return res.status(404).json({
        message: "Expense not found",
        success: false
      });
    }
  
    return res.json({
      message: "Expense deleted successfully",
      success: true
    });

  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "server error", success: false });
  }
}





// to download the data in an excel sheet
export const downloadExpenseExcel = async(req, res) => {
  try {
    
    const userId = req.user._id;
    const expense = await Expense.find({ userId }).sort({ date: -1 });
    const plainData = expense.map((exp) => ({
      Description: exp.description,
      Amount: exp.amount,
      Category: exp.category,
      Date: new Date(exp.date).toLocaleDateString(),
    }));

    const worksheet = XLSX.utils.json_to_sheet(plainData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Expense");
    XLSX.writeFile(workbook, "expense_details.xlsx");
    
    res.download("expense_details.xlsx");

  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "server error", success: false });
  }
}



// to get an overview
export const getExpenseOverview = async(req, res) => {
  try {

    const userId = req.user._id;
    const {range = "monthly"} = req.query;
    const {start, end} = getDateRange(range);

    const expense = await Expense.find({
      userId,
      date: {$gte: start, $lte: end},
    }).sort({date: -1});

    const totalExpense = expense.reduce((acc, cur) => acc + cur.amount, 0);
    const averageExpense = expense.length > 0 ? totalExpense / expense.length : 0;
    const numberOfTransactions = expense.length;

    const recentTransactions = expense.slice(0, 5);

    res.json({
      success: true,
      data: {
        totalExpense,
        averageExpense,
        numberOfTransactions,
        recentTransactions,
        range
      }
    });
    
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "server error", success: false });
  }
}