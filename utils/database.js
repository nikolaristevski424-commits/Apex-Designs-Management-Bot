const fs = require('fs');
const path = require('path');

const dataDir = path.join(__dirname, '../data');
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });

class Database {
  constructor() {
    this.economyPath = path.join(dataDir, 'economy.json');
    this.logsPath = path.join(dataDir, 'logs.json');
    this.ticketsPath = path.join(dataDir, 'tickets.json');
    this.ensureFiles();
  }

  ensureFiles() {
    if (!fs.existsSync(this.economyPath)) this.write(this.economyPath, { users: {}, transactions: [] });
    if (!fs.existsSync(this.logsPath)) this.write(this.logsPath, []);
    if (!fs.existsSync(this.ticketsPath)) this.write(this.ticketsPath, { tickets: {}, messages: {} });
  }

  read(filePath) {
    try {
      return JSON.parse(fs.readFileSync(filePath, 'utf8'));
    } catch (e) {
      return null;
    }
  }

  write(filePath, data) {
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
  }

  // Economy methods
  getBalance(userId) {
    const economy = this.read(this.economyPath);
    return economy.users[userId] || { userId, balance: 0, earned: 0, spent: 0 };
  }

  addBalance(userId, amount, reason, staffId) {
    const economy = this.read(this.economyPath);
    const user = economy.users[userId] || { userId, balance: 0, earned: 0, spent: 0 };
    
    user.balance += amount;
    if (amount > 0) user.earned += amount;
    else user.spent += Math.abs(amount);
    
    economy.users[userId] = user;
    economy.transactions.push({
      userId,
      amount,
      reason,
      staffId,
      timestamp: new Date().toISOString()
    });

    this.write(this.economyPath, economy);
    this.log('info', `Balance adjusted for ${userId}`, 'BALANCE_ADJUSTED', staffId, userId, null, 
      JSON.stringify({ amount, reason }));

    return user.balance;
  }

  // Logging methods
  log(level, message, action, staffId = null, userId = null, ticketId = null, metadata = null) {
    const logs = this.read(this.logsPath);
    logs.push({
      level,
      message,
      action,
      staffId,
      userId,
      ticketId,
      metadata,
      timestamp: new Date().toISOString()
    });
    this.write(this.logsPath, logs);
  }

  // Ticket methods
  createTicket(ticketData) {
    const tickets = this.read(this.ticketsPath);
    tickets.tickets[ticketData.ticketId] = {
      ...ticketData,
      createdAt: new Date().toISOString(),
      status: 'open'
    };
    this.write(this.ticketsPath, tickets);
  }

  getTicket(ticketId) {
    const tickets = this.read(this.ticketsPath);
    return tickets.tickets[ticketId];
  }

  updateTicketStatus(ticketId, status) {
    const tickets = this.read(this.ticketsPath);
    if (tickets.tickets[ticketId]) {
      tickets.tickets[ticketId].status = status;
      this.write(this.ticketsPath, tickets);
    }
  }

  claimTicket(ticketId, staffId) {
    const tickets = this.read(this.ticketsPath);
    if (tickets.tickets[ticketId]) {
      tickets.tickets[ticketId].claimedBy = staffId;
      this.write(this.ticketsPath, tickets);
    }
  }

  closeTicket(ticketId) {
    const tickets = this.read(this.ticketsPath);
    if (tickets.tickets[ticketId]) {
      tickets.tickets[ticketId].status = 'closed';
      tickets.tickets[ticketId].closedAt = new Date().toISOString();
      this.write(this.ticketsPath, tickets);
    }
  }

  completeTicket(ticketId) {
    const tickets = this.read(this.ticketsPath);
    if (tickets.tickets[ticketId]) {
      tickets.tickets[ticketId].status = 'completed';
      tickets.tickets[ticketId].completedAt = new Date().toISOString();
      this.write(this.ticketsPath, tickets);
    }
  }
}

module.exports = new Database();
