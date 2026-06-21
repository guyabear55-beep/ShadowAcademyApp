import express from "express"
import db from "../db.js"

const router = express.Router()

router.get("/", async (req, res) => {
  try {
    const result = await db.query("SELECT id, name, email, role, created_at FROM users ORDER BY name")
    res.json(result.rows)
  } catch (error) {
    console.error(error)
    res.status(500).json({ error: "Unable to load users" })
  }
})

router.post("/", async (req, res) => {
  try {
    const { name, email, role } = req.body
    if (!name) {
      return res.status(400).json({ error: "User name is required" })
    }

    const result = await db.query(
      `INSERT INTO users (name, email, role, created_at)
       VALUES ($1, $2, $3, NOW())
       RETURNING id, name, email, role, created_at`,
      [name, email || null, role || null]
    )

    res.status(201).json(result.rows[0])
  } catch (error) {
    console.error(error)
    res.status(500).json({ error: "Unable to create user" })
  }
})

export default router
