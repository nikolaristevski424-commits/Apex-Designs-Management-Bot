import 'dotenv/config';
import { connectDB } from './utils/mongoose';
import { createClient, registerCommands } from './utils/discordClient';
import { loadEvents } from './utils/eventLoader';
import { logger } from './utils/logger';

async function main() {
  const localMongoUri = 'mongodb://127.0.0.1:27017/apex-bot';
  const mongoUri = process.env.MONGODB_URI || localMongoUri;

  if (!process.env.MONGODB_URI) {
    logger.warn('MONGODB_URI missing from .env; attempting local MongoDB at mongodb://127.0.0.1:27017/apex-bot.');
  }

  try {
    await connectDB(mongoUri);
  } catch (error) {
    if (!process.env.MONGODB_URI) {
      logger.warn('Local MongoDB unavailable; continuing without database. Set MONGODB_URI in .env to enable persistence.');
    } else {
      logger.error('Failed to connect to MongoDB using MONGODB_URI.');
      throw error;
    }
  }

  const client = createClient();
  await registerCommands(client);
  loadEvents(client);

  client.once('ready', () => {
    logger.info(`✅ Logged in as ${client.user?.tag}`);
    client.user?.setActivity('/help | Apex Designs v3.0', { type: 3 });
  });

  if (!process.env.DISCORD_TOKEN) {
    logger.error('DISCORD_TOKEN missing from .env');
    process.exit(1);
  }

  await client.login(process.env.DISCORD_TOKEN);
}

main().catch((err) => {
  logger.error(err);
  process.exit(1);
});
