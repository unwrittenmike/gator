import {
  type CommandsRegistry,
  registerCommand,
  runCommand,
} from "./commands/commands";

async function main(): Promise<void> {
  const [cmdName, ...cmdArgs] = process.argv.slice(2);
  if (!cmdName) {
    throw new Error(
      "Not enough arguments were provided. Usage: <command> [args...]",
    );
  }

  // Imported here because loading the database module reads the config file,
  // and any config error should reach the catch below.
  const { handlerLogin, handlerRegister, handlerReset, handlerUsers } =
    await import("./commands/users");
  const { handlerAddFeed, handlerAgg, handlerFeeds } =
    await import("./commands/feeds");

  const commandsRegistry: CommandsRegistry = {};
  registerCommand(commandsRegistry, "login", handlerLogin);
  registerCommand(commandsRegistry, "register", handlerRegister);
  registerCommand(commandsRegistry, "reset", handlerReset);
  registerCommand(commandsRegistry, "users", handlerUsers);
  registerCommand(commandsRegistry, "agg", handlerAgg);
  registerCommand(commandsRegistry, "addfeed", handlerAddFeed);
  registerCommand(commandsRegistry, "feeds", handlerFeeds);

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
