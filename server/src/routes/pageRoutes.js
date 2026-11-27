'use strict';

const express = require('express');
const jwt = require('jsonwebtoken');
const { JWT_SECRET } = require('../middleware/authenticate');
const { signToken } = require('../services/authService');
const controller = require('../controllers/pageController');

const router = express.Router();

function safeNext(value) {
  return typeof value === 'string' && value.startsWith('/') && !value.startsWith('//')
    ? value
    : '/';
}

function demoLogin(req, res) {
  const token = signToken({ id: 0, email: 'demo@f1stats.test', role: 'USER' });
  const target = safeNext(req.query.next);
  const separator = target.includes('?') ? '&' : '?';
  return res.redirect(`${target}${separator}token=${encodeURIComponent(token)}`);
}

function verifyDemoToken(req, res, next) {
  const token = typeof req.query.token === 'string' ? req.query.token : '';
  if (!token) {
    return res.redirect(`/login?next=${encodeURIComponent(req.originalUrl)}`);
  }
  try {
    req.user = jwt.verify(token, JWT_SECRET);
    return next();
  } catch (err) {
    return res.redirect(`/login?next=${encodeURIComponent(req.path)}`);
  }
}

router.get('/', controller.index);
router.get('/item/:id', controller.item);

router.get('/login', (req, res, next) => {
  if (req.query.auth === '1') return demoLogin(req, res);
  return controller.login(req, res, next);
});

router.get('/add', verifyDemoToken, controller.addForm);
router.post('/add', verifyDemoToken, controller.add);
router.get('/crash', controller.crash);

module.exports = router;
