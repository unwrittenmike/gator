import {
  type CommandsRegistry,
  registerCommand,
  runCommand,
} from "./commands/commands";

async function main() {
  const [cmdName, ...cmdArgs] = process.argv.slice(2);
  if (!cmdName) {
    throw new Error(
      "Not enough arguments were provided. Usage: <command> [args...]",
    );
  }

  // Imported here because loading the database module reads the config file,
  // and any config error should reach the catch below.
  const { handlerGetUsers, handlerLogin, handlerRegister, handlerReset } =
    await import("./commands/users");
  const { handlerAddFeed, handlerFetchFeed, handlerGetFeeds } =
    await import("./commands/rss");

  const commandsRegistry: CommandsRegistry = {};
  registerCommand(commandsRegistry, "login", handlerLogin);
  registerCommand(commandsRegistry, "register", handlerRegister);
  registerCommand(commandsRegistry, "reset", handlerReset);
  registerCommand(commandsRegistry, "users", handlerGetUsers);
  registerCommand(commandsRegistry, "agg", handlerFetchFeed);
  registerCommand(commandsRegistry, "addfeed", handlerAddFeed);
  registerCommand(commandsRegistry, "feeds", handlerGetFeeds);

  await runCommand(commandsRegistry, cmdName, ...cmdArgs);
}

try {
  await main();
  process.exit(0);
} catch (err) {
  console.error(`Error: ${err instanceof Error ? err.message : String(err)}`);
  if (err instanceof Error && err.cause) {
    // Node reports a refused connection as an AggregateError with no message.
    const causes =
      err.cause instanceof AggregateError ? err.cause.errors : [err.cause];
    console.error(`Cause: ${causes.join("; ")}`);
  }
  process.exit(1);
}
