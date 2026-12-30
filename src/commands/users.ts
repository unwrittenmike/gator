import { setUser } from "../config";
import { createUser, getUser } from "../lib/db/queries/users";

function parseUsername(cmdName: string, args: string[]): string {
  const username = args[0]?.trim();
  if (!username) {
    throw new Error(`A username is required. Usage: ${cmdName} <username>`);
  }
  if (args.length > 1) {
    throw new Error(`Too many arguments. Usage: ${cmdName} <username>`);
  }
  return username;
}

export async function handlerLogin(
  cmdName: string,
  ...args: string[]
): Promise<void> {
  const username = parseUsername(cmdName, args);
  if (!(await getUser(username))) {
    throw new Error(`User ${username} does not exist`);
  }
  setUser(username);
  console.log(`User: ${username} has been set.`);
}

export async function handlerRegister(
  cmdName: string,
  ...args: string[]
): Promise<void> {
  const username = parseUsername(cmdName, args);
  if (await getUser(username)) {
    throw new Error(`User ${username} already exists`);
  }
  const user = await createUser(username);
  setUser(user.name);
  console.log(`User: ${user.name} has been created.`, user);
}
