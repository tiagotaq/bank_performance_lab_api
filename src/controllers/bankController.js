const { db, requireAccount, createAccount, deposit, withdraw, transfer, accountTransactions, summary, createError } = require('../services/bankService');
function getAccount(req, res) { res.json({ account: requireAccount(req.params.id) }); }
function balance(req, res) { const account = requireAccount(req.params.id); res.json({ accountId: account.id, accountNumber: account.accountNumber, balance: account.balance, updatedAt: new Date().toISOString() }); }
function create(req, res) { res.status(201).json({ account: createAccount(req.body, req.user.id) }); }
function update(req, res) { const account = requireAccount(req.params.id); const { name, document } = req.body; if (name) account.name = name; if (document) account.document = String(document); res.json({ account }); }
function listMovements(type) { return (req, res) => { requireAccount(req.params.id); res.json({ items: db.transactions.filter((transaction) => transaction.accountId === Number(req.params.id) && transaction.type === type).sort((a, b) => b.id - a.id) }); }; }
function makeDeposit(req, res) { res.status(201).json({ transaction: deposit(req.params.id, req.body.amount) }); }
function makeWithdrawal(req, res) { res.status(201).json({ transaction: withdraw(req.params.id, req.body.amount) }); }
function makeTransfer(req, res) { res.status(201).json({ transfer: transfer(req.body) }); }
function getTransfer(req, res) { const item = db.transfers.find((record) => record.id === Number(req.params.id)); if (!item) throw createError(404, 'Transfer not found'); res.json({ transfer: item }); }
function accountTransfers(req, res) { requireAccount(req.params.id); res.json({ items: db.transfers.filter((record) => record.sourceAccountId === Number(req.params.id) || record.destinationAccountId === Number(req.params.id)) }); }
function transactions(req, res) { res.json({ items: accountTransactions(req.params.id, req.query) }); }
function addBeneficiary(req, res) { requireAccount(req.params.id); const { name, bankCode, accountNumber } = req.body; if (!name || !bankCode || !accountNumber) throw createError(400, 'name, bankCode and accountNumber are required'); const beneficiary = { id: require('../store/database').nextId('beneficiaries'), accountId: Number(req.params.id), name, bankCode, accountNumber, createdAt: new Date().toISOString() }; db.beneficiaries.push(beneficiary); res.status(201).json({ beneficiary }); }
function beneficiaries(req, res) { requireAccount(req.params.id); res.json({ items: db.beneficiaries.filter((item) => item.accountId === Number(req.params.id)) }); }
function deleteBeneficiary(req, res) { requireAccount(req.params.id); const index = db.beneficiaries.findIndex((item) => item.id === Number(req.params.beneficiaryId) && item.accountId === Number(req.params.id)); if (index === -1) throw createError(404, 'Beneficiary not found'); db.beneficiaries.splice(index, 1); res.status(204).send(); }
function transferReport(req, res) { res.json({ report: summary(db.transfers) }); }
function transactionReport(req, res) { const byType = db.transactions.reduce((result, item) => { result[item.type] = (result[item.type] || 0) + 1; return result; }, {}); res.json({ report: { ...summary(db.transactions), byType } }); }
module.exports = { getAccount, balance, create, update, listMovements, makeDeposit, makeWithdrawal, makeTransfer, getTransfer, accountTransfers, transactions, addBeneficiary, beneficiaries, deleteBeneficiary, transferReport, transactionReport };
