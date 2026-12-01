'use strict';

const request = require('supertest');
const jwt = require('jsonwebtoken');

jest.mock('../src/services/raceService', () => ({
  getAll: jest.fn(),
  getById: jest.fn(),
  create: jest.fn(),
}));

const raceService = require('../src/services/raceService');
const app = require('../src/app');
const logger = require('../src/utils/logger');

const secret = process.env.JWT_SECRET;
const adminToken = jwt.sign({ id: 1, email: 'admin@f1.test', role: 'ADMIN' }, secret);
const userToken = jwt.sign({ id: 2, email: 'user@f1.test', role: 'USER' }, secret);

const sampleRace = {
  id: 7,
  name: 'Test Grand Prix',
  circuit: 'Test Circuit',
  country: 'Test Country',
  date: '2026-11-01',
  season: 2026,
  round: 99,
  status: 'scheduled',
  winner: null,
  results: [],
};

describe('EJS-представления в существующем приложении', () => {
  let errorSpy;

  beforeAll(() => {
    errorSpy = jest.spyOn(logger, 'error').mockImplementation(() => {});
  });

  afterAll(() => {
    errorSpy.mockRestore();
  });

  beforeEach(() => {
    jest.clearAllMocks();
    raceService.getAll.mockResolvedValue([sampleRace]);
    raceService.getById.mockResolvedValue(sampleRace);
    raceService.create.mockResolvedValue({ id: 8, ...sampleRace });
  });

  test('GET /views/races — HTML-календарь на данных PostgreSQL', async () => {
    const res = await request(app).get('/views/races').set('Accept', 'text/html').expect(200);
    expect(res.headers['content-type']).toMatch(/text\/html/);
    expect(res.text).toContain('Test Grand Prix');
    expect(res.text).toContain('raceService');
    expect(raceService.getAll).toHaveBeenCalledWith({ season: 'current' });
  });

  test('GET /views/races/:id — печатная карточка гонки', async () => {
    const res = await request(app).get('/views/races/7').expect(200);
    expect(res.text).toContain('Test Circuit');
    expect(res.text).toContain('Печатная карточка');
    expect(raceService.getById).toHaveBeenCalledWith('7');
  });

  test('GET /views/races/:id — 404.ejs для неизвестной гонки', async () => {
    raceService.getById.mockResolvedValue({ error: 'Гонка не найдена', status: 404 });
    const res = await request(app).get('/views/races/999').set('Accept', 'text/html').expect(404);
    expect(res.text).toContain('404 — Гонка не найдена');
  });

  test('GET /views/missing — 404.ejs для браузера', async () => {
    const res = await request(app).get('/views/missing').set('Accept', 'text/html').expect(404);
    expect(res.text).toContain('404 — Страница не найдена');
  });

  test('GET /views/crash — 500.ejs и запись в лог', async () => {
    const res = await request(app).get('/views/crash').set('Accept', 'text/html').expect(500);
    expect(res.text).toContain('500 — Ошибка сервера');
    expect(errorSpy).toHaveBeenCalledWith('http.error', expect.objectContaining({ message: expect.any(String) }));
  });

  test('GET /views/races/new без токена — 401', async () => {
    const res = await request(app).get('/views/races/new').expect(401);
    expect(res.text).toContain('Требуется вход');
  });

  test('GET /views/races/new с токеном USER — 403', async () => {
    const res = await request(app).get('/views/races/new?token=' + userToken).expect(403);
    expect(res.text).toContain('Недостаточно прав');
  });

  test('GET /views/races/new с токеном ADMIN — форма со скрытым токеном', async () => {
    const res = await request(app).get('/views/races/new?token=' + adminToken).expect(200);
    expect(res.text).toContain('<form');
    expect(res.text).toContain('name="name"');
    expect(res.text).toContain(`value="${adminToken}"`);
  });

  test('POST /views/races без токена — 401, сервис не вызван', async () => {
    await request(app).post('/views/races').type('form').send({ name: 'Test GP' }).expect(401);
    expect(raceService.create).not.toHaveBeenCalled();
  });

  test('POST /views/races с ADMIN — нормализация req.body и редирект', async () => {
    const res = await request(app)
      .post('/views/races')
      .type('form')
      .send({
        token: adminToken,
        name: '  Test GP  ',
        circuit: '  Test Circuit  ',
        country: '  Test Country  ',
        date: '2026-11-01',
        season: '2026',
        round: '99',
        status: 'scheduled',
      })
      .expect(303);
    expect(res.headers.location).toBe('/views/races');
    expect(raceService.create).toHaveBeenCalledWith(expect.objectContaining({
      name: 'Test GP',
      circuit: 'Test Circuit',
      country: 'Test Country',
      season: '2026',
    }));
    expect(raceService.create.mock.calls[0][0]).not.toHaveProperty('token');
  });

  test('POST /views/races при ошибке сервиса — форма с сообщением', async () => {
    raceService.create.mockRejectedValue(Object.assign(new Error('Некорректные данные'), { status: 400 }));
    const res = await request(app)
      .post('/views/races')
      .type('form')
      .send({ token: adminToken, name: '  Broken GP  ', circuit: 'C', season: '2026', round: '1' })
      .expect(400);
    expect(res.text).toContain('Некорректные данные');
    expect(res.text).toContain('Broken GP');
  });

  test('POST /api/races — тот же middleware нормализует JSON', async () => {
    const res = await request(app)
      .post('/api/races')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ name: '  API GP  ', circuit: '  API Circuit  ', season: 2026, round: 1, status: 'scheduled' })
      .expect(201);
    expect(res.body.success).toBe(true);
    expect(raceService.create).toHaveBeenCalledWith(expect.objectContaining({ name: 'API GP', circuit: 'API Circuit' }));
  });

  test('GET /api/missing — JSON 404 без изменений', async () => {
    const res = await request(app).get('/api/missing').expect(404);
    expect(res.body).toEqual({ success: false, error: expect.stringContaining('not found') });
  });

  test('GET /views.css — статический файл серверных представлений', async () => {
    const res = await request(app).get('/views.css').expect(200);
    expect(res.headers['content-type']).toMatch(/text\/css/);
  });
});
