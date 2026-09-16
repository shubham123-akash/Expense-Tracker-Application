import Income from "../models/Income.js";
import mongoose from "mongoose";
import XLSX from "xlsx";
import getDateRange from "../utils/dataFilter.js";
import { processDueRecurring } from "../utils/recurringProcessor.js";



// add income
export const addIncome = async (req, res) => {
  try {
    const userId = req.user._id;
    const { amount, category, date, description } = req.body;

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

    const newIncome = new Income({
      userId,
      description,
      amount,
      category,
      date: new Date(date)
    });

    await newIncome.save();
    res.json({
      message: "Income added successfully",
      success: true
    })
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "server error", success: false });
  }
};




// to get income(all)
export const getAllIncome = async(req, res) => {
  try {
    const userId = req.user._id;
    await processDueRecurring(userId);
  
    const income = await Income.find({userId}).sort({date: -1});
    res.json(income);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "server error", success: false });
  }
}


// update an income
export const updateIncome = async(req, res) => {
  try {

    const {id} = req.params;
    const userId = req.user._id;

    const {description, amount} = req.body;

    const updatedIncome = await Income.findOneAndUpdate(
      {_id: id, userId},
      {description, amount},
      {new: true}
    );

    if(!updatedIncome){
      return res.status(404).json({
        message: "Income not found",
        success: false
      });
    }

    res.json({
      message: "Income updated successfully",
      success: true,
      data: updatedIncome
    });

  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "server error", success: false });
  }
}



// to delete an income
export const deleteIncome = async(req, res) => {
  try {
    const income = await Income.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id
    });
  
    if(!income){
      return res.status(404).json({
        message: "Income not found",
        success: false
      });
    }
  
    return res.json({
      message: "Income deleted successfully",
      success: true
    });

  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "server error", success: false });
  }
}



// to download the data in an excel sheet
export const downloadIncomeExcel = async(req, res) => {
  try {
    
    const userId = req.user._id;
    const income = await Income.find({userId}).sort({date: -1});

    const plainData = income.map((inc) => ({
      Description: inc.description,
      Amount: inc.amount,
      Category: inc.category,
      Date: new Date(inc.date).toLocaleDateString(),
    }));

    const worksheet = XLSX.utils.json_to_sheet(plainData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Income");
    XLSX.writeFile(workbook, "income_details.xlsx");
    
    res.download("income_details.xlsx");

  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "server error", success: false });
  }
}



// to get an overview
export const getIncomeOverview = async(req, res) => {
  try {

    const userId = req.user._id;
    const {range = "monthly"} = req.query;
    const {start, end} = getDateRange(range);

    const incomes = await Income.find({
      userId,
      date: {$gte: start, $lte: end},
    }).sort({date: -1});

    const totalIncome = incomes.reduce((acc, cur) => acc + cur.amount, 0);
    const averageIncome = incomes.length > 0 ? totalIncome / incomes.length : 0;
    const numberOfTransactions = incomes.length;

    const recentTransactions = incomes.slice(0, 5);

    res.json({
      success: true,
      data: {
        totalIncome,
        averageIncome,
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