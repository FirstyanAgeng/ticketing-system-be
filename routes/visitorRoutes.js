const express = require('express');
const router = express.Router();
const visitorController = require('../controllers/visitorController');

router.get('/', visitorController.getVisitors);
router.get('/stats', visitorController.getStats);
router.get('/export', visitorController.exportVisitors);
router.get('/ticket/:code', visitorController.getTicketByCode);
router.post('/register', visitorController.registerVisitor);
router.delete('/:id', visitorController.deleteVisitor);

module.exports = router;
