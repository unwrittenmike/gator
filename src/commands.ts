import { setUser } from "./config";

export type CommandHandler = (cmdName: string, ...args: string[]) => void;
export type CommandsRegistry = Record<string, CommandHandler>;

export function registerCommand(
  registry: CommandsRegistry,
  cmdName: string,
  handler: CommandHandler,
) {
  registry[cmdName] = handler;
}

export function runCommand(
  registry: CommandsRegistry,
  cmdName: string,
  ...args: string[]
) {
  if (!Object.hasOwn(registry, cmdName)) {
    throw new Error(`Unknown command: ${cmdName}`);
  }
  registry[cmdName](cmdName, ...args);
}

export function handlerLogin(cmdName: string, ...args: string[]) {
  const username = args[0]?.trim();
  if (!username) {
    throw new Error(`A username is required. Usage: ${cmdName} <username>`);
  }
  if (args.length > 1) {
    throw new Error(`Too many arguments. Usage: ${cmdName} <username>`);
  }
  setUser(username);
  console.log(`User: ${username} has been set.`);
}
