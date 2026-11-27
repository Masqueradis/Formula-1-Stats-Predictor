const logger = require('../utils/logger');

function wantsHtml(req) {
  if (req.path === '/api' || req.path.startsWith('/api/')) return false;
  return String(req.headers.accept || '').includes('text/html');
}

function viewLocals(req, extra = {}) {
  return {
    user: req.user || null,
    token: typeof req.query.token === 'string' ? req.query.token : '',
    ...extra,
  };
}

function notFound(req, res, next) {
  if (wantsHtml(req)) {
    return res.status(404).render('404', viewLocals(req, { title: 'Страница не найдена' }));
  }
  return res.status(404).json({
    success: false,
    error: `Route ${req.method} ${req.originalUrl} not found`,
  });
}

function errorHandler(err, req, res, next) {
  logger.error('http.error', { message: err.message, stack: err.stack });

  if (wantsHtml(req)) {
    return res.status(err.status || 500).render(
      '500',
      viewLocals(req, {
        title: 'Ошибка сервера',
        message: err.message || 'Internal Server Error',
      }),
    );
  }

  if (err.name === 'SequelizeForeignKeyConstraintError') {
    return res.status(409).json({
      success: false,
      error: 'Operation violates a foreign key constraint',
      details: err.message,
    });
  }

  if (err.name === 'SequelizeValidationError') {
    return res.status(400).json({
      success: false,
      error: 'Invalid data',
      details: err.message,
    });
  }

  res.status(err.status || 500).json({
    success: false,
    error: err.message || 'Internal Server Error',
  });
}

module.exports = { notFound, errorHandler };
