const Expense = require('../models/Expense');
const { ApiError } = require('../middleware/errorHandler');

const buildFilter = ({ category, from, to }) => {
  const filter = {};
  if (category) filter.category = category;
  if (from || to) filter.date = { ...(from && { $gte: from }), ...(to && { $lte: to }) };
  return filter;
};

// Wraps async handlers so rejected promises reach the error middleware.
const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

exports.list = wrap(async (req, res) => {
  const q = req.valid.query;
  const filter = buildFilter(q);
  const [data, total] = await Promise.all([
    Expense.find(filter).sort({ date: -1, createdAt: -1 }).skip((q.page - 1) * q.limit).limit(q.limit),
    Expense.countDocuments(filter),
  ]);
  res.json({ data, meta: { total, page: q.page, limit: q.limit, pages: Math.ceil(total / q.limit) } });
});

exports.summary = wrap(async (req, res) => {
  const rows = await Expense.aggregate([
    { $match: buildFilter(req.valid.query) },
    { $group: { _id: '$category', total: { $sum: '$amount' }, count: { $sum: 1 } } },
    { $sort: { total: -1 } },
  ]);
  const byCategory = rows.map((r) => ({ category: r._id, total: Math.round(r.total * 100) / 100, count: r.count }));
  const total = Math.round(byCategory.reduce((s, r) => s + r.total, 0) * 100) / 100;
  res.json({ total, byCategory });
});

exports.getOne = wrap(async (req, res) => {
  const doc = await Expense.findById(req.params.id);
  if (!doc) throw new ApiError(404, 'Expense not found');
  res.json(doc);
});

exports.create = wrap(async (req, res) => {
  const doc = await Expense.create(req.valid.body);
  res.status(201).json(doc);
});

exports.update = wrap(async (req, res) => {
  const doc = await Expense.findByIdAndUpdate(req.params.id, req.valid.body, { new: true, runValidators: true });
  if (!doc) throw new ApiError(404, 'Expense not found');
  res.json(doc);
});

exports.remove = wrap(async (req, res) => {
  const doc = await Expense.findByIdAndDelete(req.params.id);
  if (!doc) throw new ApiError(404, 'Expense not found');
  res.status(204).end();
});
