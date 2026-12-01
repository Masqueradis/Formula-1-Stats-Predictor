'use strict';

const jwt = require('jsonwebtoken');
const { JWT_SECRET } = require('./authenticate');
const viewLocals = require('../utils/viewLocals');

function tokenFrom(req) {
  const header = req.headers.authorization;
  if (header && header.startsWith('Bearer ')) return header.slice(7);
  if (req.query && typeof req.query.token === 'string') return req.query.token;
  if (req.body && typeof req.body.token === 'string') return req.body.token;
  return '';
}

function renderAccess(req, res, status, title, message) {
  return res.status(status).render('access', viewLocals(req, { status, title, message }));
}

// Авторизация для серверных представлений: браузерная форма не может выставить
// заголовок Authorization, поэтому токен принимается также из query/скрытого поля.
function requireAdminView(req, res, next) {
  const token = tokenFrom(req);
  if (!token) {
    return renderAccess(req, res, 401, 'Требуется вход', 'Войдите в приложение под учётной записью ADMIN, чтобы открыть серверную форму.');
  }
  if (!JWT_SECRET) {
    return next(new Error('JWT_SECRET is not configured'));
  }
  try {
    req.user = jwt.verify(token, JWT_SECRET);
  } catch (err) {
    return renderAccess(req, res, 401, 'Токен недействителен', 'Срок действия токена истёк или подпись не совпадает. Войдите в приложение снова.');
  }
  if (req.user.role !== 'ADMIN') {
    return renderAccess(req, res, 403, 'Недостаточно прав', 'Серверная форма добавления гонки доступна только администратору.');
  }
  return next();
}

module.exports = { requireAdminView };
