'use strict';

const express = require('express');
const controller = require('../controllers/ejsController');
const normalizeRaceBody = require('../middleware/normalizeRaceBody');
const { attachViewUser, requireAdminView } = require('../middleware/viewAuth');

const router = express.Router();

// Пользователь серверных представлений берётся из httpOnly-куки.
router.use(attachViewUser);

// Независимый вход EJS-страниц: реальный authService.login и JWT в cookie.
router.get('/login', controller.loginForm);
router.post('/login', controller.login);
router.get('/logout', controller.logout);

// Публичные серверные представления: данные берутся из PostgreSQL.
router.get('/races', controller.list);
router.get('/races/new', requireAdminView, controller.newForm);
router.get('/races/:id', controller.detail);

// Форма отправляется браузером; доступ проверяется по cookie с ролью ADMIN.
router.post('/races', requireAdminView, normalizeRaceBody, controller.create);

// Диагностический маршрут для проверки EJS-страницы 500.
router.get('/crash', controller.crash);

module.exports = router;
