'use strict';

// Route-scoped middleware: приводим поля формы гонки к одному виду до контроллера.
// Ставится после express.json()/express.urlencoded() и до обработчика маршрута.
const RACE_FIELDS = [
  'name',
  'circuit',
  'country',
  'date',
  'season',
  'round',
  'status',
  'trackLatitude',
  'trackLongitude',
  'broadcastUrl',
];

function normalizeRaceBody(req, res, next) {
  if (req.body && typeof req.body === 'object' && !Array.isArray(req.body)) {
    for (const field of RACE_FIELDS) {
      if (typeof req.body[field] === 'string') {
        req.body[field] = req.body[field].trim();
      }
    }
  }
  next();
}

module.exports = normalizeRaceBody;
