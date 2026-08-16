const bcrypt = require('bcryptjs');

const passwordHash = bcrypt.hashSync('123456', 10);

const db = { users: [], accounts: [], transactions: [], transfers: [], beneficiaries: [], counters: {} };

function nextId(collection) {
  db.counters[collection] = (db.counters[collection] || 0) + 1;
  return db.counters[collection];
}

function resetDatabase() {
  Object.keys(db).forEach((key) => {
    if (Array.isArray(db[key])) db[key].length = 0;
  });
  db.counters = {};

  for (let index = 1; index <= 100; index += 1) {
    const user = {
      id: nextId('users'),
      name: index === 1 ? 'Administrator' : `Seed User ${index}`,
      email: index === 1 ? 'admin@bank.local' : `user${index}@bank.local`,
      passwordHash,
      createdAt: new Date(Date.now() - index * 86400000).toISOString()
    };
    db.users.push(user);
    db.accounts.push({ id: nextId('accounts'), userId: user.id, name: user.name, document: String(10000000000 + index), accountNumber: `0001-${String(index).padStart(6, '0')}`, balance: 100000, createdAt: user.createdAt });
  }

  // Five thousand transfers generate a sufficiently large account history.
  for (let index = 0; index < 5000; index += 1) {
    const sourceAccountId = (index % 100) + 1;
    const destinationAccountId = ((index + 37) % 100) + 1;
    const amount = 10 + (index % 990);
    const createdAt = new Date(Date.now() - index * 60000).toISOString();
    const transfer = { id: nextId('transfers'), sourceAccountId, destinationAccountId, amount, createdAt };
    db.transfers.push(transfer);
    db.transactions.push({ id: nextId('transactions'), accountId: sourceAccountId, type: 'TRANSFER', direction: 'DEBIT', amount, transferId: transfer.id, createdAt });
    db.transactions.push({ id: nextId('transactions'), accountId: destinationAccountId, type: 'TRANSFER', direction: 'CREDIT', amount, transferId: transfer.id, createdAt });
  }
  for (let index = 0; index < 200; index += 1) {
    const account = db.accounts[index % 100];
    const amount = 100 + index;
    const createdAt = new Date(Date.now() - index * 3600000).toISOString();
    account.balance += amount;
    db.transactions.push({ id: nextId('transactions'), accountId: account.id, type: 'DEPOSIT', direction: 'CREDIT', amount, createdAt });
  }
  for (let index = 0; index < 200; index += 1) {
    const account = db.accounts[(index + 25) % 100];
    const amount = 50 + index;
    const createdAt = new Date(Date.now() - index * 7200000).toISOString();
    account.balance -= amount;
    db.transactions.push({ id: nextId('transactions'), accountId: account.id, type: 'WITHDRAWAL', direction: 'DEBIT', amount, createdAt });
  }
  for (let index = 1; index <= 100; index += 1) db.beneficiaries.push({ id: nextId('beneficiaries'), accountId: index, name: `Beneficiary ${index}`, bankCode: '001', accountNumber: `0001-${String((index % 100) + 1).padStart(6, '0')}`, createdAt: new Date().toISOString() });
}

resetDatabase();
module.exports = { db, nextId, resetDatabase };
