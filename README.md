# gator

A command-line RSS feed aggregator. Follow feeds, collect their posts in Postgres, and browse them in your terminal.

## Requirements

- Node.js 22.15.0 (see `.nvmrc`)
- PostgreSQL, running locally or remotely

## Setup

1. Clone the repo and install dependencies:

   ```sh
   git clone https://github.com/unwrittenmike/gator.git
   cd gator
   npm install
   ```

2. Create a database:

   ```sh
   createdb gator
   ```

3. Create `~/.gatorconfig.json` with your connection string:

   ```json
   {
     "db_url": "postgres://username:password@localhost:5432/gator?sslmode=disable",
     "current_user_name": ""
   }
   ```

   Gator fills in `current_user_name` when you register or log in.

4. Create the tables:

   ```sh
   npm run migrate
   ```

## Usage

Run commands with `npm start <command> [args]`. For example:

```sh
npm start register alice
npm start addfeed "Hacker News" https://news.ycombinator.com/rss
npm start agg 1m    # fetches one feed per minute, Ctrl+C to stop
npm start browse 5
```

## Commands

| Command | Description |
| --- | --- |
| `register <username>` | Create a user and log in |
| `login <username>` | Switch to an existing user |
| `users` | List all users |
| `addfeed <name> <url>` | Add a feed and follow it |
| `feeds` | List all feeds |
| `follow <url>` | Follow an existing feed |
| `following` | List the feeds you follow |
| `unfollow <url>` | Unfollow a feed |
| `agg <interval>` | Keep fetching posts, e.g. every `30s`, `1m` or `1h` |
| `browse [limit]` | Show posts from feeds you follow (default 2) |
| `reset` | Delete **all** users and their data |
