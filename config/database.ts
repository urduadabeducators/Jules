import path from "path";

/**
 * Production-ready Strapi database configuration supporting both PostgreSQL (default)
 * and SQLite fallbacks. Configured with connection pooling, SSL toggles, and
 * secure environment variable injections.
 */
export default ({ env }: { env: any }) => {
  const client = env("DATABASE_CLIENT", "postgres");

  if (client === "postgres") {
    return {
      connection: {
        client: "postgres",
        connection: {
          host: env("DATABASE_HOST", "127.0.0.1"),
          port: env.int("DATABASE_PORT", 5432),
          database: env("DATABASE_NAME", "veldet_luxury"),
          user: env("DATABASE_USERNAME", "postgres"),
          password: env("DATABASE_PASSWORD", "postgres"),
          ssl: env.bool("DATABASE_SSL", false)
            ? { rejectUnauthorized: false }
            : false,
        },
        pool: {
          min: env.int("DATABASE_POOL_MIN", 2),
          max: env.int("DATABASE_POOL_MAX", 10),
        },
      },
    };
  }

  // SQLite local development fallback
  return {
    connection: {
      client: "sqlite",
      connection: {
        filename: path.join(__dirname, "..", env("DATABASE_FILENAME", ".tmp/data.db")),
      },
      useNullAsDefault: true,
    },
  };
};