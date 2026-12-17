const request = require('supertest');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const createApp = require('../src/app');
const Expense = require('../src/models/Expense');

let mongod;
let app;
const valid = { title: 'Lunch', amount: 12.5, category: 'Food', date: '2026-01-15', note: 'team' };

beforeAll(async () => {
  mongod = await MongoMemoryServer.create();
  await mongoose.connect(mongod.getUri());
  app = createApp();
});
afterAll(async () => {
  await mongoose.disconnect();
  await mongod.stop();
});
beforeEach(() => Expense.deleteMany({}));

describe('POST /api/expenses', () => {
  it('creates an expense and persists it', async () => {
    const res = await request(app).post('/api/expenses').send(valid);
    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({ title: 'Lunch', amount: 12.5, category: 'Food' });
    expect(await Expense.countDocuments()).toBe(1);
  });

  it.each([
    ['missing title', { ...valid, title: '' }],
    ['negative amount', { ...valid, amount: -5 }],
    ['non-numeric amount', { ...valid, amount: 'abc' }],
    ['bad category', { ...valid, category: 'Pets' }],
    ['bad date', { ...valid, date: 'not-a-date' }],
    ['unknown field', { ...valid, hacker: true }],
  ])('rejects %s with 400', async (_, body) => {
    const res = await request(app).post('/api/expenses').send(body);
    expect(res.status).toBe(400);
    expect(res.body.error).toBeDefined();
    expect(await Expense.countDocuments()).toBe(0);
  });

  it('returns 400 for malformed JSON', async () => {
    const res = await request(app).post('/api/expenses').set('Content-Type', 'application/json').send('{bad');
    expect(res.status).toBe(400);
  });
});

describe('GET /api/expenses', () => {
  beforeEach(() =>
    Expense.insertMany([
      { ...valid, date: '2026-01-10' },
      { ...valid, title: 'Bus', category: 'Transport', amount: 3, date: '2026-02-01' },
      { ...valid, title: 'Rent', category: 'Housing', amount: 500, date: '2026-02-05' },
    ])
  );

  it('lists newest first with pagination meta', async () => {
    const res = await request(app).get('/api/expenses?limit=2');
    expect(res.status).toBe(200);
    expect(res.body.data.map((e) => e.title)).toEqual(['Rent', 'Bus']);
    expect(res.body.meta).toMatchObject({ total: 3, pages: 2, page: 1 });
  });

  it('filters by category and date range', async () => {
    const byCat = await request(app).get('/api/expenses?category=Transport');
    expect(byCat.body.data).toHaveLength(1);
    const byDate = await request(app).get('/api/expenses?from=2026-02-01&to=2026-02-28');
    expect(byDate.body.data).toHaveLength(2);
  });

  it('rejects invalid query params', async () => {
    expect((await request(app).get('/api/expenses?category=Nope')).status).toBe(400);
    expect((await request(app).get('/api/expenses?limit=1000')).status).toBe(400);
  });

  it('summarises totals per category', async () => {
    const res = await request(app).get('/api/expenses/summary');
    expect(res.status).toBe(200);
    expect(res.body.total).toBe(515.5);
    expect(res.body.byCategory[0]).toMatchObject({ category: 'Housing', total: 500, count: 1 });
  });
});

describe('GET/PUT/DELETE /api/expenses/:id', () => {
  it('reads, updates and deletes', async () => {
    const { body: created } = await request(app).post('/api/expenses').send(valid);

    expect((await request(app).get(`/api/expenses/${created._id}`)).status).toBe(200);

    const upd = await request(app).put(`/api/expenses/${created._id}`).send({ ...valid, amount: 20 });
    expect(upd.status).toBe(200);
    expect(upd.body.amount).toBe(20);

    expect((await request(app).delete(`/api/expenses/${created._id}`)).status).toBe(204);
    expect((await request(app).get(`/api/expenses/${created._id}`)).status).toBe(404);
  });

  it('returns 400 for an invalid id and 404 for a missing one', async () => {
    expect((await request(app).get('/api/expenses/123')).status).toBe(400);
    expect((await request(app).get(`/api/expenses/${new mongoose.Types.ObjectId()}`)).status).toBe(404);
    expect((await request(app).put(`/api/expenses/${new mongoose.Types.ObjectId()}`).send(valid)).status).toBe(404);
  });
});

it('returns 404 JSON for unknown routes', async () => {
  const res = await request(app).get('/api/nope');
  expect(res.status).toBe(404);
  expect(res.body.error).toMatch(/not found/i);
});
