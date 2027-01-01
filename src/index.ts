import {
  type CommandsRegistry,
  middlewareLoggedIn,
  registerCommand,
  runCommand,
} from "./commands/commands";
import {
  handlerFollow,
  handlerFollowing,
  handlerUnfollow,
} from "./commands/feedFollows";
import { handlerAddFeed, handlerAgg, handlerFeeds } from "./commands/feeds";
import { handlerBrowse } from "./commands/posts";
import {
  handlerLogin,
  handlerRegister,
  handlerReset,
  handlerUsers,
} from "./commands/users";

async function main(): Promise<void> {
  const [cmdName, ...cmdArgs] = process.argv.slice(2);
  if (!cmdName) {
    throw new Error(
      "Not enough arguments were provided. Usage: <command> [args...]",
    );
  }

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
  registerCommand(
    commandsRegistry,
    "browse",
    middlewareLoggedIn(handlerBrowse),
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
