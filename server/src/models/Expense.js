const mongoose = require('mongoose');
const { CATEGORIES } = require('../validators/expenseSchema');

const expenseSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 100 },
    amount: { type: Number, required: true, min: [0.01, 'Amount must be positive'] },
    category: { type: String, required: true, enum: CATEGORIES },
    date: { type: Date, required: true },
    note: { type: String, trim: true, maxlength: 500, default: '' },
  },
  { timestamps: true }
);

// Listing and summaries filter/sort by date and category.
expenseSchema.index({ date: -1 });
expenseSchema.index({ category: 1, date: -1 });

module.exports = mongoose.model('Expense', expenseSchema);
