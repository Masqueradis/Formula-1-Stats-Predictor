'use strict';

const request = require('supertest');
const app = require('../src/app');
const logger = require('../src/utils/logger');
const { signToken } = require('../src/services/authService');

describe('EJS pages (практическое занятие 1p)', () => {
  let errorSpy;

  beforeAll(() => {
    errorSpy = jest.spyOn(logger, 'error').mockImplementation(() => {});
  });

  afterAll(() => {
    errorSpy.mockRestore();
  });

  const token = signToken({ id: 0, email: 'demo@f1stats.test', role: 'USER' });

  test('GET / → HTML со списком гонок из массива', async () => {
    const res = await request(app).get('/').set('Accept', 'text/html').expect(200);
    expect(res.headers['content-type']).toMatch(/text\/html/);
    expect(res.text).toContain('Календарь Гран-при');
    expect(res.text).toContain('Australian Grand Prix');
  });

  test('GET /item/1 → детальная страница', async () => {
    const res = await request(app).get('/item/1').set('Accept', 'text/html').expect(200);
    expect(res.text).toContain('Albert Park Grand Prix Circuit');
    expect(res.text).toContain('2026-03-08');
  });

  test('GET /item/999 → 404.ejs', async () => {
    const res = await request(app).get('/item/999').set('Accept', 'text/html').expect(404);
    expect(res.text).toContain('404 — страница не найдена');
  });

  test('GET /missing → 404.ejs для браузера', async () => {
    const res = await request(app).get('/missing').set('Accept', 'text/html').expect(404);
    expect(res.text).toContain('404 — страница не найдена');
  });

  test('GET /crash → 500.ejs и лог ошибки', async () => {
    const res = await request(app).get('/crash').set('Accept', 'text/html').expect(500);
    expect(res.text).toContain('500 — ошибка сервера');
    expect(errorSpy).toHaveBeenCalledWith('http.error', expect.objectContaining({ message: expect.any(String) }));
  });

  test('GET /add без токена → редирект на /login', async () => {
    const res = await request(app).get('/add').expect(302);
    expect(res.headers.location).toMatch(/^\/login\?next=/);
  });

  test('GET /login?auth=1 → демо-JWT в редиректе', async () => {
    const res = await request(app).get('/login?auth=1&next=%2Fadd').expect(302);
    expect(res.headers.location).toMatch(/^\/add\?token=/);
  });

  test('GET /add?token=... → форма добавления', async () => {
    const res = await request(app).get(`/add?token=${token}`).expect(200);
    expect(res.text).toContain('<form');
    expect(res.text).toContain('name="name"');
    expect(res.text).toContain('demo@f1stats.test');
  });

  test('POST /add?token=... → добавление в массив и редирект', async () => {
    const res = await request(app)
      .post(`/add?token=${token}`)
      .type('form')
      .send({ name: 'Test GP', circuit: 'Test Circuit', country: 'Test', date: '2026-11-01', round: '99' })
      .expect(302);
    expect(res.headers.location).toBe('/');

    const list = await request(app).get('/').set('Accept', 'text/html').expect(200);
    expect(list.text).toContain('Test GP');
  });

  test('GET /api/missing остаётся JSON 404', async () => {
    const res = await request(app).get('/api/missing').expect(404);
    expect(res.body).toEqual({ success: false, error: expect.stringContaining('not found') });
  });
});
