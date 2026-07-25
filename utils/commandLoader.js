// commandLoader.js - Dynamically load all commands from commands folder
const fs = require('fs');
const path = require('path');

function loadCommands() {
  const commands = {};
  const commandsPath = path.join(__dirname, '../commands');

  const folders = fs.readdirSync(commandsPath).filter(f => 
    fs.statSync(path.join(commandsPath, f)).isDirectory()
  );

  for (const folder of folders) {
    const folderPath = path.join(commandsPath, folder);
    const files = fs.readdirSync(folderPath).filter(f => f.endsWith('.js'));

    for (const file of files) {
      try {
        const cmd = require(path.join(folderPath, file));
        if (cmd?.data?.name) {
          commands[cmd.data.name] = cmd;
        }
      } catch (e) {
        console.error(`Failed to load command ${file}:`, e.message);
      }
    }
  }

  return commands;
}

module.exports = loadCommands;
