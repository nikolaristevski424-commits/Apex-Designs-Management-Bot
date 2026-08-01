import fs from 'fs';
import path from 'path';
import { ApexClient } from './discordClient';

export function loadEvents(client: ApexClient) {
  const eventsPath = path.join(__dirname, '../../events');
  if (!fs.existsSync(eventsPath)) return;

  for (const file of fs.readdirSync(eventsPath).filter((f) => f.endsWith('.js'))) {
    try {
      const event = require(path.join(eventsPath, file));
      if (!event || !event.name) continue;
      if (event.once) {
        client.once(event.name, (...args: any[]) => event.execute(...args));
      } else {
        client.on(event.name, (...args: any[]) => event.execute(...args));
      }
    } catch (error) {
      console.error('Failed to load event', file, error);
    }
  }
}
