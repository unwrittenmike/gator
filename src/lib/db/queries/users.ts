import { eq } from "drizzle-orm";
import { db } from "..";
import { type User, users } from "../schema";

export async function createUser(name: string): Promise<User> {
  const [result] = await db.insert(users).values({ name }).returning();
  return result;
}

export async function getUser(name: string): Promise<User | undefined> {
  const [result] = await db.select().from(users).where(eq(users.name, name));
  return result;
}

export async function deleteUsers(): Promise<void> {
  await db.delete(users);
}

export async function getUsers(): Promise<User[]> {
  return await db.select().from(users);
}
