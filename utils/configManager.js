const fs = require('fs');
const path = require('path');

class ConfigManager {
  constructor() {
    this.configPath = path.join(__dirname, '../config');
    this.configs = {};
    this.loadAll();
  }

  loadAll() {
    const files = fs.readdirSync(this.configPath).filter(f => f.endsWith('.json'));
    files.forEach(file => {
      const name = file.replace('.json', '');
      this.configs[name] = this.load(name);
    });
  }

  load(name) {
    try {
      const filePath = path.join(this.configPath, `${name}.json`);
      const data = fs.readFileSync(filePath, 'utf8');
      return JSON.parse(data);
    } catch (e) {
      console.error(`Failed to load config ${name}:`, e.message);
      return {};
    }
  }

  get(key) {
    const [section, ...rest] = key.split('.');
    let value = this.configs[section];

    if (value === undefined && this.configs.settings) {
      value = this.configs.settings[section];
    }

    for (const part of rest) {
      value = value?.[part];
    }
    return value;
  }

  reload() {
    this.loadAll();
  }
}

module.exports = new ConfigManager();
