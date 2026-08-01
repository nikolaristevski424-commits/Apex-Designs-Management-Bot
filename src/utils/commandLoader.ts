import fs from 'fs';
import path from 'path';

export function loadCommands() {
  const commands: Record<string, any> = {};
  const commandsPath = path.join(__dirname, '../../commands');
  if (!fs.existsSync(commandsPath)) return commands;

  const folders = fs.readdirSync(commandsPath).filter((f) => fs.statSync(path.join(commandsPath, f)).isDirectory());
  for (const folder of folders) {
    const folderPath = path.join(commandsPath, folder);
    const files = fs.readdirSync(folderPath).filter((f) => f.endsWith('.js'));
    for (const file of files) {
      try {
        const cmd = require(path.join(folderPath, file));
        if (cmd?.data?.name) {
          commands[cmd.data.name] = cmd;
        }
      } catch (error) {
        console.error('Failed to load command', file, error);
      }
    }
  }

  return commands;
}
