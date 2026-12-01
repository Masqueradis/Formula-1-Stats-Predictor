const router = require('express').Router();
const ctrl = require('../controllers/raceController');
const { authenticate } = require('../middleware/authenticate');
const { isAdmin } = require('../middleware/authorize');
const normalizeRaceBody = require('../middleware/normalizeRaceBody');

router.get('/', ctrl.getAll);
router.get('/:id/weather', ctrl.getWeather);
router.get('/:id', ctrl.getById);
router.post('/', authenticate, isAdmin, normalizeRaceBody, ctrl.create);
router.put('/:id', authenticate, isAdmin, normalizeRaceBody, ctrl.update);
router.delete('/:id', authenticate, isAdmin, ctrl.remove);

module.exports = router;
