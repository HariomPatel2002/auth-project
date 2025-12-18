const express = require('express');
const router = express.Router();
const {getTradeBetweenDates } = require('../controllers/tradeController');
const {identifier} = require('../middlewares/identification');

router.post('/trade-range',getTradeBetweenDates );

module.exports = router;