'use strict';

const raceService = require('../services/raceService');
const viewLocals = require('../utils/viewLocals');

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
  try {
    const payload = { ...req.body };
    // Токен нужен только middleware авторизации, в базу он не попадает.
    delete payload.token;
    await raceService.create(payload);
    return res.redirect(303, '/views/races');
  } catch (err) {
    return res.status(err.status || 400).render('race-form', viewLocals(req, {
      title: 'Добавить гонку',
      values: { ...EMPTY_VALUES, ...req.body },
      error: err.message || 'Не удалось добавить гонку',
    }));
  }
}

function crash(req, res, next) {
  return next(new Error('Диагностическая ошибка серверного представления'));
}

module.exports = { list, detail, newForm, create, crash };
