const config = require('./configManager');
const database = require('./database');

class PermissionManager {
  hasRole(member, roleKey) {
    const roleId = config.get(`roles.roles.${roleKey}`);
    if (!roleId) return false;
    return member.roles.cache.has(roleId);
  }

  hasPermission(member, permission) {
    // Check each role to see if they have the permission
    const roles = config.get('roles.roles');
    const permissions = config.get('roles.permissions');

    for (const [roleKey, roleId] of Object.entries(roles)) {
      if (roleId && member.roles.cache.has(roleId)) {
        const rolePerms = permissions[roleKey] || [];
        if (rolePerms.includes('*') || rolePerms.includes(permission)) {
          return true;
        }
      }
    }
    return false;
  }

  isExecutive(member) {
    return this.hasRole(member, 'executive');
  }

  isManagement(member) {
    return this.hasRole(member, 'management');
  }

  canManageTickets(member) {
    return this.hasPermission(member, 'ticket.manage');
  }

  canClaimTickets(member) {
    return this.hasPermission(member, 'ticket.claim');
  }

  canAdjustBalance(member) {
    return this.hasPermission(member, 'economy.adjust');
  }
}

module.exports = new PermissionManager();
