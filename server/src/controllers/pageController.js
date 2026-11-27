'use strict';

const demoRaces = require('../data/demoRaces');

function viewLocals(req, extra = {}) {
  return {
    title: 'Simply lovely',
    user: req.user || null,
    token: typeof req.query.token === 'string' ? req.query.token : '',
    ...extra,
  };
}

function index(req, res) {
  return res.render('index', viewLocals(req, {
    title: 'Календарь Гран-при',
    races: demoRaces.all(),
  }));
}

function item(req, res, next) {
  const race = demoRaces.find(req.params.id);
  if (!race) return next();
  return res.render('item', viewLocals(req, { title: race.name, race }));
}

function login(req, res) {
  const requested = req.query.next;
  const next = typeof requested === 'string' && requested.startsWith('/') && !requested.startsWith('//')
    ? requested
    : '/add';
  return res.render('login', viewLocals(req, { title: 'Вход', next }));
}

function addForm(req, res) {
  return res.render('add', viewLocals(req, {
    title: 'Добавить гонку',
    values: {},
    error: null,
  }));
}

function add(req, res) {
  const values = {
    name: String(req.body?.name || '').trim().slice(0, 120),
    circuit: String(req.body?.circuit || '').trim().slice(0, 120),
    country: String(req.body?.country || '').trim().slice(0, 120),
    date: String(req.body?.date || '').trim().slice(0, 10),
    round: String(req.body?.round || '').trim().slice(0, 4),
  };

  if (!values.name || !values.circuit || !values.date) {
    return res.status(400).render('add', viewLocals(req, {
      title: 'Добавить гонку',
      values,
      error: 'Укажите название, трассу и дату гонки.',
    }));
  }

  demoRaces.add(values);
  return res.redirect('/');
}

function crash(req, res, next) {
  return next(new Error('Демонстрационная ошибка 500'));
}

module.exports = { index, item, login, addForm, add, crash };
