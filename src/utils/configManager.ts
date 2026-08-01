import fs from 'fs';
import path from 'path';

type AnyObject = { [k: string]: any };

class ConfigManager {
  private configPath: string;
  private configs: AnyObject = {};

  constructor() {
    this.configPath = path.join(__dirname, '../../config');
    this.loadAll();
  }

  loadAll() {
    if (!fs.existsSync(this.configPath)) return;
    const files = fs.readdirSync(this.configPath).filter(f => f.endsWith('.json'));
    for (const file of files) {
      const name = file.replace('.json', '');
      this.configs[name] = this.load(name);
    }
  }

  load(name: string) {
    try {
      const filePath = path.join(this.configPath, `${name}.json`);
      const data = fs.readFileSync(filePath, 'utf8');
      return JSON.parse(data);
    } catch (e) {
      console.error(`Failed to load config ${name}:`, (e as Error).message);
      return {};
    }
  }

  get<T = any>(key: string): T | undefined {
    const [section, ...rest] = key.split('.');
    let value = this.configs[section];
    if (value === undefined && this.configs.settings) value = this.configs.settings[section];
    for (const part of rest) {
      value = value?.[part];
    }
    return value as T | undefined;
  }

  reload() {
    this.loadAll();
  }
}

export default new ConfigManager();
