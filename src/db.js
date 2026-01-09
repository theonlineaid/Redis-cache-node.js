import pkg from "pg";
const { Pool } = pkg;

export const db = new Pool({
  host: "postgres",
  user: "postgres",
  password: "postgres",
  database: "testdb",
  port: 5432
});
