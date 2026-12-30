import { readConfig, setUser } from "../config";
import {
  createUser,
  getUser,
  getUsers,
  resetUsers,
} from "../lib/db/queries/users";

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

function assertNoArgs(cmdName: string, args: string[]): void {
  if (args.length > 0) {
    throw new Error(`Too many arguments. Usage: ${cmdName}`);
  }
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

export async function handlerReset(
  cmdName: string,
  ...args: string[]
): Promise<void> {
  assertNoArgs(cmdName, args);
  await resetUsers();
  console.log("All users have been deleted.");
}

export async function handlerGetUsers(
  cmdName: string,
  ...args: string[]
): Promise<void> {
  assertNoArgs(cmdName, args);
  const config = readConfig();
  const users = await getUsers();
  if (users.length === 0) {
    console.log("No users found.");
    return;
  }
  for (const user of users) {
    console.log(
      `* ${user.name} ${user.name === config.currentUserName ? "(current)" : ""}`,
    );
  }
}
