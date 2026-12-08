const router = require('express').Router();
const c = require('../controllers/parcelController');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const validateParcel = require('../middleware/validateParcel');

router.get('/track/:trackingId', c.trackParcel);

router.post('/', authGuard, authorize('customer'), validateParcel, c.createParcel);
router.get('/my', authGuard, authorize('customer'), c.myParcels);
router.get('/', authGuard, authorize('agent', 'admin'), c.allParcels);
router.patch('/:id/cancel', authGuard, c.cancelParcel); // ownership checked in controller
router.patch('/:id/status', authGuard, authorize('agent'), c.updateStatus);

module.exports = router;
