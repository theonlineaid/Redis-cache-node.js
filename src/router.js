import { Router } from "express";
import { db } from "./db.js";
import { redis } from "./redis.js";

export const router = Router();

// GET users (Redis → Postgres)
router.get("/users", async (req, res) => {
  const cache = await redis.get("users:all");

  if (cache) {
    return res.json({
      source: "redis",
      data: JSON.parse(cache)
    });
  }

  const result = await db.query("SELECT * FROM users ORDER BY id");

  await redis.set(
    "users:all",
    JSON.stringify(result.rows),
    "EX",
    60
  );

  res.json({
    source: "postgres",
    data: result.rows
  });
});

// INSERT new user → cache invalidate
router.post("/users", async (req, res) => {
  const { name, email } = req.body;

  const result = await db.query(
    "INSERT INTO users(name, email) VALUES($1, $2) RETURNING *",
    [name, email]
  );

  await redis.del("users:all");

  res.json(result.rows[0]);
});



// router.get("/users", async (req, res) => {
//   const key = "users:all";                 // cache key
//   try {
//     const cache = await redis.get(key);    // check Redis
//     if (cache) return res.json({           // cache hit
//       source: "redis", data: JSON.parse(cache)
//     });
//     const { rows } = await db.query(       // fetch from DB
//       "SELECT * FROM users ORDER BY id"
//     );
//     await redis.set(                       // save to Redis
//       key, JSON.stringify(rows),"EX",60
//     );
//     res.json({                             // respond DB data
//       source: "postgres", data: rows
//     });
//   } catch (err) {
//     console.error("Cache error:", err);    // log error
//     const { rows } = await db.query(       // DB fallback
//       "SELECT * FROM users ORDER BY id"
//     );
//     res.json({ source: "postgres", data: rows });
//   }
// });
