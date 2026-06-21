import express from "express"
import db from "../db.js"

const router = express.Router()

router.get("/", async (req, res) => {
  try {
    const result = await db.query("SELECT id, name FROM areas ORDER BY id")
    res.json(result.rows)
  } catch (error) {
    console.error(error)
    res.status(500).json({ error: "Unable to load areas" })
  }
})

router.post("/", async (req, res) => {
  try {
    const { name } = req.body
    if (!name) {
      return res.status(400).json({ error: "Area name is required" })
    }

    const result = await db.query(
      `INSERT INTO areas (name) VALUES ($1) RETURNING id, name`,
      [name]
    )

    res.status(201).json(result.rows[0])
  } catch (error) {
    console.error(error)
    res.status(500).json({ error: "Unable to create area" })
  }
})

export default router
