import {
  type CommandsRegistry,
  middlewareLoggedIn,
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

  const { handlerLogin, handlerRegister, handlerReset, handlerUsers } =
    await import("./commands/users");
  const { handlerAddFeed, handlerAgg, handlerFeeds } =
    await import("./commands/feeds");
  const { handlerFollow, handlerFollowing, handlerUnfollow } =
    await import("./commands/feedFollows");

  const commandsRegistry: CommandsRegistry = {};
  registerCommand(commandsRegistry, "login", handlerLogin);
  registerCommand(commandsRegistry, "register", handlerRegister);
  registerCommand(commandsRegistry, "reset", handlerReset);
  registerCommand(commandsRegistry, "users", handlerUsers);
  registerCommand(commandsRegistry, "agg", handlerAgg);
  registerCommand(
    commandsRegistry,
    "addfeed",
    middlewareLoggedIn(handlerAddFeed),
  );
  registerCommand(commandsRegistry, "feeds", handlerFeeds);
  registerCommand(
    commandsRegistry,
    "follow",
    middlewareLoggedIn(handlerFollow),
  );
  registerCommand(
    commandsRegistry,
    "following",
    middlewareLoggedIn(handlerFollowing),
  );
  registerCommand(
    commandsRegistry,
    "unfollow",
    middlewareLoggedIn(handlerUnfollow),
  );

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
