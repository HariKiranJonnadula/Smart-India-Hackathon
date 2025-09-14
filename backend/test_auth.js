const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../src/app');

describe('Auth API', () => {
  it('should register a new user', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Test User', email: 'testuser@example.com', password: 'password123', role: 'student' });
    expect(res.statusCode).toBe(201);
    expect(res.body.message).toBe('User registered successfully');
  });

  it('should not register duplicate user', async () => {
    await request(app)
      .post('/api/auth/register')
      .send({ name: 'Test User', email: 'testuser@example.com', password: 'password123', role: 'student' });
    const res = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Test User', email: 'testuser@example.com', password: 'password123', role: 'student' });
    expect(res.statusCode).toBe(400);
  });

  it('should login with valid credentials', async () => {
    await request(app)
      .post('/api/auth/register')
      .send({ name: 'Test User2', email: 'testuser2@example.com', password: 'password123', role: 'student' });
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'testuser2@example.com', password: 'password123' });
    expect(res.statusCode).toBe(200);
    expect(res.body.token).toBeDefined();
  });

  afterAll(async () => {
    await mongoose.connection.close();
  });
});
