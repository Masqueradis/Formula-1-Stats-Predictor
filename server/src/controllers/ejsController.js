'use strict';

const authService = require('../services/authService');
const raceService = require('../services/raceService');
const viewLocals = require('../utils/viewLocals');
const { VIEW_COOKIE } = require('../middleware/viewAuth');

const EMPTY_VALUES = {
  name: '',
  circuit: '',
  country: '',
  date: '',
  season: '',
  round: '',
  status: 'scheduled',
  trackLatitude: '',
  trackLongitude: '',
  broadcastUrl: '',
};

// Возвращаем только локальные пути внутри серверных представлений:
// так параметр next не превращается в открытый редирект.
function safeNext(value) {
  if (typeof value !== 'string' || !value.startsWith('/views/') || value.startsWith('//')) return '';
  return value;
}

function cookieOptions() {
  return {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/views',
  };
}

function loginForm(req, res) {
  return res.render('login', viewLocals(req, {
    title: 'Вход',
    email: '',
    error: '',
    next: safeNext(req.query && req.query.next),
  }));
}

// Независимый вход для EJS-страниц: реальный authService.login и JWT в cookie.
async function login(req, res, next) {
  const body = req.body || {};
  const email = typeof body.email === 'string' ? body.email.trim() : '';
  const password = typeof body.password === 'string' ? body.password : '';
  const returnTo = safeNext(body.next);

  try {
    const result = await authService.login({ email, password });
    if (result.error) {
      return res.status(result.status || 401).render('login', viewLocals(req, {
        title: 'Вход',
        email,
        error: result.error,
        next: returnTo,
      }));
    }

    res.cookie(VIEW_COOKIE, result.data.token, cookieOptions());
    return res.redirect(303, returnTo || '/views/races');
  } catch (err) {
    return next(err);
  }
}

function logout(req, res) {
  res.clearCookie(VIEW_COOKIE, cookieOptions());
  return res.redirect(303, '/views/login');
}

// HTML-версия календаря строится на данных PostgreSQL через тот же сервис,
// что и JSON-ответ /api/races.
async function list(req, res, next) {
  const season = typeof req.query.season === 'string' && req.query.season ? req.query.season : 'current';
  try {
    const races = await raceService.getAll({ season });
    return res.render('races', viewLocals(req, {
      title: 'Календарь (HTML)',
      races,
      season,
    }));
  } catch (err) {
    return next(err);
  }
}

async function detail(req, res, next) {
  try {
    const race = await raceService.getById(req.params.id);
    if (!race || race.error) {
      return res.status(404).render('404', viewLocals(req, {
        title: 'Гонка не найдена',
        message: `Гонка с идентификатором «${req.params.id}» не найдена.`,
      }));
    }
    return res.render('race', viewLocals(req, {
      title: `${race.name} — печатная карточка`,
      race,
    }));
  } catch (err) {
    return next(err);
  }
}

function newForm(req, res) {
  return res.render('race-form', viewLocals(req, {
    title: 'Добавить гонку',
    values: { ...EMPTY_VALUES },
    error: '',
  }));
}

async function create(req, res) {
  const body = req.body || {};
  // В базу попадают только поля гонки: cookie и служебные поля не нужны.
  const payload = {
    name: body.name,
    circuit: body.circuit,
    country: body.country,
    date: body.date,
    season: body.season,
    round: body.round,
    status: body.status,
    trackLatitude: body.trackLatitude,
    trackLongitude: body.trackLongitude,
    broadcastUrl: body.broadcastUrl,
  };

  try {
    await raceService.create(payload);
    return res.redirect(303, '/views/races');
  } catch (err) {
    return res.status(err.status || 400).render('race-form', viewLocals(req, {
      title: 'Добавить гонку',
      values: { ...EMPTY_VALUES, ...payload },
      error: err.message || 'Не удалось добавить гонку',
    }));
  }
}

function crash(req, res, next) {
  return next(new Error('Диагностическая ошибка серверного представления'));
}

module.exports = { loginForm, login, logout, list, detail, newForm, create, crash };
