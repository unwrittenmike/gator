import { getCurrentUser, setUser } from "../config";
import { parseArgs } from "../helpers";
import {
  createUser,
  deleteUsers,
  getUser,
  getUsers,
} from "../lib/db/queries/users";

export async function handlerLogin(
  cmdName: string,
  ...args: string[]
): Promise<void> {
  const [username] = parseArgs(cmdName, args, ["username"]);
  if (!(await getUser(username))) {
    throw new Error(`User ${username} does not exist`);
  }
  setUser(username);
  console.log(`User ${username} logged in`);
}

export async function handlerRegister(
  cmdName: string,
  ...args: string[]
): Promise<void> {
  const [username] = parseArgs(cmdName, args, ["username"]);
  if (await getUser(username)) {
    throw new Error(`User ${username} already exists`);
  }
  const user = await createUser(username);
  setUser(user.name);
  console.log(`User ${user.name} created`);
}

export async function handlerReset(
  cmdName: string,
  ...args: string[]
): Promise<void> {
  parseArgs(cmdName, args, []);
  await deleteUsers();
  console.log("All users deleted");
}

export async function handlerUsers(
  cmdName: string,
  ...args: string[]
): Promise<void> {
  parseArgs(cmdName, args, []);
  const currentUser = getCurrentUser();
  const users = await getUsers();
  if (users.length === 0) {
    console.log("No users found");
    return;
  }
  for (const user of users) {
    const suffix = user.name === currentUser ? " (current)" : "";
    console.log(`* ${user.name}${suffix}`);
  }
}
