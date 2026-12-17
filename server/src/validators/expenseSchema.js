const { z } = require('zod');

const CATEGORIES = ['Food', 'Transport', 'Housing', 'Health', 'Entertainment', 'Shopping', 'Other'];

// Used for both POST and PUT (full replacement).
const expenseBody = z
  .object({
    title: z.string().trim().min(1, 'Title is required').max(100),
    amount: z.coerce.number({ invalid_type_error: 'Amount must be a number' }).positive('Amount must be positive').max(1e9),
    category: z.enum(CATEGORIES),
    date: z.coerce.date({ invalid_type_error: 'Invalid date' }),
    note: z.string().trim().max(500).optional().default(''),
  })
  .strict();

const listQuery = z.object({
  category: z.enum(CATEGORIES).optional(),
  from: z.coerce.date().optional(),
  to: z.coerce.date().optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

module.exports = { CATEGORIES, expenseBody, listQuery };
