'use strict';

const jwt = require('jsonwebtoken');
const { JWT_SECRET } = require('./authenticate');
const viewLocals = require('../utils/viewLocals');

// JWT для серверных представлений хранится в httpOnly-куке, недоступной JS.
const VIEW_COOKIE = 'view_token';

function readCookie(req, name) {
  const raw = req.headers && req.headers.cookie;
  if (!raw) return '';
  for (const part of raw.split(';')) {
    const index = part.indexOf('=');
    if (index === -1) continue;
    if (part.slice(0, index).trim() === name) {
      return decodeURIComponent(part.slice(index + 1).trim());
    }
  }
  return '';
}

function readViewUser(req) {
  const token = readCookie(req, VIEW_COOKIE);
  if (!token || !JWT_SECRET) return null;
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch (err) {
    return null;
  }
}

// Вызывается для всех /views-маршрутов: подставляет пользователя в req.user.
function attachViewUser(req, res, next) {
  req.user = readViewUser(req);
  return next();
}

// Серверная форма доступна только администратору, вошедшему через /views/login.
function requireAdminView(req, res, next) {
  if (!req.user) {
    const nextPath = encodeURIComponent(req.originalUrl || req.url || '/views/races/new');
    return res.redirect(302, `/views/login?next=${nextPath}`);
  }
  if (req.user.role !== 'ADMIN') {
    return res.status(403).render('access', viewLocals(req, {
      status: 403,
      title: 'Недостаточно прав',
      message: 'Серверная форма добавления гонки доступна только администратору.',
    }));
  }
  return next();
}

module.exports = { VIEW_COOKIE, readCookie, readViewUser, attachViewUser, requireAdminView };
