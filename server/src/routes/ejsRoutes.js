'use strict';

const express = require('express');
const controller = require('../controllers/ejsController');
const normalizeRaceBody = require('../middleware/normalizeRaceBody');
const { requireAdminView } = require('../middleware/viewAuth');

const router = express.Router();

// Публичные серверные представления: данные берутся из PostgreSQL.
router.get('/races', controller.list);
router.get('/races/new', requireAdminView, controller.newForm);
router.get('/races/:id', controller.detail);

// Форма отправляется браузером: токен ADMIN — в скрытом поле req.body.token.
router.post('/races', requireAdminView, normalizeRaceBody, controller.create);

// Диагностический маршрут для проверки EJS-страницы 500.
router.get('/crash', controller.crash);

module.exports = router;
