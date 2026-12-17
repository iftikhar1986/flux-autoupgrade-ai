const { connect } = require("./database");
if (!process.env.DATABASE_URL || process.env.NODE_ENV === "production")
  throw Error("Use a separate training PostgreSQL database for this process");
(async () => {
  const db = await connect();
  while (true) {
    try {
      if (await require("./services/jobs").run(db)) continue;
    } catch {
      console.error("Could not run job");
    }
    await new Promise((resolve) => setTimeout(resolve, 1200));
  }
})().catch(() => process.exit(1));
