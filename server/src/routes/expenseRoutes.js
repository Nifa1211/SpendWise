const router = require('express').Router();
const c = require('../controllers/expenseController');
const { validate, validateId } = require('../middleware/validate');
const { expenseBody, listQuery } = require('../validators/expenseSchema');

router.get('/', validate(listQuery, 'query'), c.list);
router.get('/summary', validate(listQuery, 'query'), c.summary); // must stay above '/:id'
router.post('/', validate(expenseBody), c.create);
router.get('/:id', validateId, c.getOne);
router.put('/:id', validateId, validate(expenseBody), c.update);
router.delete('/:id', validateId, c.remove);

module.exports = router;
