'use strict';

// Общие переменные для всех серверных EJS-представлений.
// Пользователь приходит из httpOnly-куки через middleware attachViewUser.
function viewLocals(req, extra = {}) {
  return {
    user: req.user || null,
    ...extra,
  };
}

module.exports = viewLocals;
