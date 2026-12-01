'use strict';

// Общие переменные для всех серверных EJS-представлений.
function viewLocals(req, extra = {}) {
  const queryToken = req.query && typeof req.query.token === 'string' ? req.query.token : '';
  const bodyToken = req.body && typeof req.body.token === 'string' ? req.body.token : '';
  return {
    user: req.user || null,
    token: queryToken || bodyToken,
    ...extra,
  };
}

module.exports = viewLocals;
