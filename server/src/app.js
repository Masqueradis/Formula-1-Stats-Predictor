const express = require('express');
const path = require('path');
const helmet = require('helmet');
const corsMiddleware = require('./middleware/cors');
const requestLogger = require('./middleware/requestLogger');
const routes = require('./routes');
const { notFound, errorHandler } = require('./middleware/errorHandler');
const { status: mongoStatus } = require('./config/mongo');
const cacheService = require('./cache/cacheService');

const app = express();

app.set('trust proxy', 1);
app.set('etag', false);
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(helmet({ crossOriginResourcePolicy: false }));
app.use(corsMiddleware);
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(express.static(path.join(__dirname, '..', 'public')));

app.use('/api', (req, res, next) => {
  res.set('Cache-Control', 'no-store');
  next();
});

app.use(requestLogger);

app.use('/views', require('./routes/ejsRoutes'));

app.get('/api/health', async (req, res) => {
  const redis = cacheService.isEnabled()
    ? ((await cacheService.ping()) ? 'up' : 'down')
    : 'disabled';

  res.json({
    success: true,
    data: {
      status: 'ok',
      uptime: process.uptime(),
      databases: { postgres: 'up', mongo: mongoStatus(), redis },
    },
  });
});

app.use('/api', routes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
