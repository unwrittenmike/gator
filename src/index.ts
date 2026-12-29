import {
  CommandsRegistry,
  handlerLogin,
  registerCommand,
  runCommand,
} from "./commands";
function main() {
  const args = process.argv;
  const [command, ...commandArgs] = args.slice(2);
  const commandsRegistry: CommandsRegistry = {};
  registerCommand(commandsRegistry, "login", handlerLogin);

  if (!command) {
    throw new Error("Not enough arguments were provided. Usage: <command> [args]");
  }
  runCommand(commandsRegistry, command, ...commandArgs);
}

try {
  main();
} catch (err) {
  console.error(`Error: ${err instanceof Error ? err.message : String(err)}`);
  process.exitCode = 1;
}
