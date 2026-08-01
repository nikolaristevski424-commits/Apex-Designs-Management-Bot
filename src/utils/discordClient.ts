import { Client, Collection } from 'discord.js';
import { loadCommands } from './commandLoader';

export interface ApexClient extends Client {
  commands: Collection<string, any>;
}

export function createClient(): ApexClient {
  const client = new Client({
    intents: [
      1 << 0,
      1 << 1,
      1 << 9,
      1 << 15,
    ],
  }) as ApexClient;
  client.commands = new Collection();
  return client;
}

export async function registerCommands(client: ApexClient) {
  const commands = loadCommands();
  for (const [name, command] of Object.entries(commands)) {
    client.commands.set(name, command);
  }
}
