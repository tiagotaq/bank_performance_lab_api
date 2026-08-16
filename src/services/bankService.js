const { db, nextId } = require('../store/database');

const findAccount = (id) => db.accounts.find((account) => account.id === Number(id));
const requireAccount = (id) => { const account = findAccount(id); if (!account) throw createError(404, 'Account not found'); return account; };
const createError = (status, message) => Object.assign(new Error(message), { status });
const validAmount = (amount) => Number.isFinite(Number(amount)) && Number(amount) > 0;

function createTransaction(accountId, type, direction, amount, extra = {}) {
  const transaction = { id: nextId('transactions'), accountId, type, direction, amount: Number(amount), createdAt: new Date().toISOString(), ...extra };
  db.transactions.push(transaction);
  return transaction;
}
function createAccount(data, userId) {
  if (!data.name || !data.document) throw createError(400, 'name and document are required');
  const id = nextId('accounts');
  const account = { id, userId, name: data.name, document: String(data.document), accountNumber: `0001-${String(id).padStart(6, '0')}`, balance: 0, createdAt: new Date().toISOString() };
  db.accounts.push(account); return account;
}
function deposit(accountId, amount) { if (!validAmount(amount)) throw createError(400, 'amount must be positive'); const account = requireAccount(accountId); account.balance += Number(amount); return createTransaction(account.id, 'DEPOSIT', 'CREDIT', amount); }
function withdraw(accountId, amount) { if (!validAmount(amount)) throw createError(400, 'amount must be positive'); const account = requireAccount(accountId); if (account.balance < Number(amount)) throw createError(422, 'Insufficient balance'); account.balance -= Number(amount); return createTransaction(account.id, 'WITHDRAWAL', 'DEBIT', amount); }
function transfer(data) {
  const { sourceAccountId, destinationAccountId, amount } = data;
  if (!validAmount(amount)) throw createError(400, 'amount must be positive');
  if (Number(sourceAccountId) === Number(destinationAccountId)) throw createError(400, 'Source and destination accounts must differ');
  const source = requireAccount(sourceAccountId); const destination = requireAccount(destinationAccountId);
  if (source.balance < Number(amount)) throw createError(422, 'Insufficient balance');
  source.balance -= Number(amount); destination.balance += Number(amount);
  const record = { id: nextId('transfers'), sourceAccountId: source.id, destinationAccountId: destination.id, amount: Number(amount), createdAt: new Date().toISOString() };
  db.transfers.push(record); createTransaction(source.id, 'TRANSFER', 'DEBIT', amount, { transferId: record.id }); createTransaction(destination.id, 'TRANSFER', 'CREDIT', amount, { transferId: record.id }); return record;
}
function accountTransactions(accountId, filters) {
  requireAccount(accountId); let records = db.transactions.filter((transaction) => transaction.accountId === Number(accountId));
  if (filters.type) records = records.filter((transaction) => transaction.type === filters.type.toUpperCase());
  if (filters.startDate) records = records.filter((transaction) => transaction.createdAt >= new Date(filters.startDate).toISOString());
  if (filters.endDate) records = records.filter((transaction) => transaction.createdAt <= new Date(filters.endDate).toISOString());
  const limit = Math.min(Math.max(Number(filters.limit) || 50, 1), 1000); return records.sort((a, b) => b.id - a.id).slice(0, limit);
}
function summary(records, amountField = 'amount') { const amounts = records.map((record) => record[amountField]); const total = amounts.reduce((sum, value) => sum + value, 0); return { count: records.length, total, average: records.length ? total / records.length : 0, highest: records.length ? Math.max(...amounts) : 0, lowest: records.length ? Math.min(...amounts) : 0 }; }
module.exports = { db, createError, findAccount, requireAccount, createAccount, deposit, withdraw, transfer, accountTransactions, summary };
