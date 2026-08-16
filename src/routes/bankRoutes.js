const router = require('express').Router(); const c = require('../controllers/bankController'); const { authenticate } = require('../middlewares/auth'); const { gradualLatency, abruptLatency, gradualErrors } = require('../middlewares/loadBehavior');
router.use(authenticate);
router.post('/accounts', c.create); router.get('/accounts/:id', c.getAccount); router.patch('/accounts/:id', c.update); router.get('/accounts/:id/balance', c.balance);
router.post('/accounts/:id/deposits', c.makeDeposit); router.get('/accounts/:id/deposits', c.listMovements('DEPOSIT')); router.post('/accounts/:id/withdrawals', c.makeWithdrawal); router.get('/accounts/:id/withdrawals', c.listMovements('WITHDRAWAL'));
router.post('/transfers', c.makeTransfer); router.get('/transfers/:id', c.getTransfer); router.get('/accounts/:id/transfers', c.accountTransfers);
router.get('/accounts/:id/transactions', gradualLatency, c.transactions);
router.post('/accounts/:id/beneficiaries', c.addBeneficiary); router.get('/accounts/:id/beneficiaries', gradualErrors, c.beneficiaries); router.delete('/accounts/:id/beneficiaries/:beneficiaryId', c.deleteBeneficiary);
router.get('/reports/transfers', abruptLatency, c.transferReport); router.get('/reports/transactions', c.transactionReport);
module.exports = router;
