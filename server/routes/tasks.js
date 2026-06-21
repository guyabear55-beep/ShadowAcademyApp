import express from "express"
import db from "../db.js"

const router = express.Router()

const taskFields = [
  "title",
  "area_id",
  "room",
  "assigned_to_user_id",
  "frequency",
  "duration",
  "icon",
  "status",
  "notes",
  "created_by_user_id",
]

async function resolveUserId(name) {
  if (!name) return null
  const normalized = name.trim()
  if (!normalized) return null

  const findResult = await db.query(
    "SELECT id FROM users WHERE name ILIKE $1 LIMIT 1",
    [normalized]
  )

  if (findResult.rows.length) {
    return findResult.rows[0].id
  }

  const insertResult = await db.query(
    "INSERT INTO users (name, created_at) VALUES ($1, NOW()) RETURNING id",
    [normalized]
  )

  return insertResult.rows[0].id
}

const buildTaskPayload = async (task) => {
  const [suppliesRes, directionsRes, completionsRes] = await Promise.all([
    db.query("SELECT id, supply_text FROM task_supplies WHERE task_id = $1 ORDER BY id", [task.id]),
    db.query("SELECT id, direction_text, step_order FROM task_directions WHERE task_id = $1 ORDER BY step_order, id", [task.id]),
    db.query("SELECT id, completion_date, completed_by_user_id FROM task_completions WHERE task_id = $1 ORDER BY completion_date", [task.id]),
  ])

  return {
    ...task,
    supplies: suppliesRes.rows.map((row) => ({ id: row.id, text: row.supply_text })),
    directions: directionsRes.rows.map((row) => ({ id: row.id, text: row.direction_text, order: row.step_order })),
    completions: completionsRes.rows,
  }
}

router.get("/", async (req, res) => {
  try {
    const conditions = []
    const values = []
    let idx = 1

    if (req.query.area) {
      conditions.push(`a.name ILIKE $${idx++}`)
      values.push(`%${req.query.area}%`)
    }
    if (req.query.status) {
      conditions.push(`t.status = $${idx++}`)
      values.push(req.query.status)
    }
    if (req.query.assignedTo) {
      conditions.push(`u.name ILIKE $${idx++}`)
      values.push(`%${req.query.assignedTo}%`)
    }

    const whereClause = conditions.length ? `WHERE ${conditions.join(" AND ")}` : ""
    const result = await db.query(
      `SELECT t.*, a.name AS area_name, u.name AS assigned_to_name, cu.name AS created_by_name
       FROM tasks t
       LEFT JOIN areas a ON t.area_id = a.id
       LEFT JOIN users u ON t.assigned_to_user_id = u.id
       LEFT JOIN users cu ON t.created_by_user_id = cu.id
       ${whereClause}
       ORDER BY t.updated_at DESC`,
      values
    )

    const tasks = await Promise.all(result.rows.map(buildTaskPayload))
    res.json(tasks)
  } catch (error) {
    console.error(error)
    res.status(500).json({ error: "Unable to load tasks" })
  }
})

router.get("/:id", async (req, res) => {
  try {
    const taskRes = await db.query(
      `SELECT t.*, a.name AS area_name, u.name AS assigned_to_name, cu.name AS created_by_name
       FROM tasks t
       LEFT JOIN areas a ON t.area_id = a.id
       LEFT JOIN users u ON t.assigned_to_user_id = u.id
       LEFT JOIN users cu ON t.created_by_user_id = cu.id
       WHERE t.id = $1`,
      [req.params.id]
    )

    if (!taskRes.rows.length) {
      return res.status(404).json({ error: "Task not found" })
    }

    const task = await buildTaskPayload(taskRes.rows[0])
    res.json(task)
  } catch (error) {
    console.error(error)
    res.status(500).json({ error: "Unable to load task" })
  }
})

router.post("/", async (req, res) => {
  try {
    const data = { ...req.body }
    data.assigned_to_user_id = await resolveUserId(data.assignedTo)
    delete data.assignedTo

    const values = taskFields.map((field) => data[field] ?? null)
    const placeholders = taskFields.map((_, index) => `$${index + 1}`).join(", ")

    const insertResult = await db.query(
      `INSERT INTO tasks (${taskFields.join(", ")}, created_at, updated_at)
       VALUES (${placeholders}, NOW(), NOW())
       RETURNING id`,
      values
    )

    const taskId = insertResult.rows[0].id

    if (Array.isArray(data.supplies)) {
      await Promise.all(
        data.supplies.map((s) =>
          db.query("INSERT INTO task_supplies (task_id, supply_text) VALUES ($1, $2)", [taskId, s.text || s])
        )
      )
    }

    if (Array.isArray(data.directions)) {
      await Promise.all(
        data.directions.map((direction, index) =>
          db.query(
            "INSERT INTO task_directions (task_id, direction_text, step_order) VALUES ($1, $2, $3)",
            [taskId, direction.text || direction, direction.order ?? index]
          )
        )
      )
    }

    if (Array.isArray(data.completionDates)) {
      await Promise.all(
        data.completionDates.map((completionDate) =>
          db.query(
            `INSERT INTO task_completions (task_id, completion_date, completed_by_user_id, created_at)
             VALUES ($1, $2, $3, NOW())
             ON CONFLICT (task_id, completion_date) DO NOTHING`,
            [taskId, completionDate, data.completed_by_user_id || null]
          )
        )
      )
    }

    const task = await buildTaskPayload(
      (await db.query("SELECT t.*, a.name AS area_name, u.name AS assigned_to_name, cu.name AS created_by_name FROM tasks t LEFT JOIN areas a ON t.area_id = a.id LEFT JOIN users u ON t.assigned_to_user_id = u.id LEFT JOIN users cu ON t.created_by_user_id = cu.id WHERE t.id = $1", [taskId])).rows[0]
    )

    res.status(201).json(task)
  } catch (error) {
    console.error(error)
    res.status(500).json({ error: "Unable to create task" })
  }
})

router.put("/:id", async (req, res) => {
  try {
    const id = req.params.id
    const data = { ...req.body }
    data.assigned_to_user_id = await resolveUserId(data.assignedTo)
    delete data.assignedTo

    const values = taskFields.map((field, index) => data[field] ?? null)
    values.push(id)

    await db.query(
      `UPDATE tasks SET ${taskFields.map((field, index) => `${field} = $${index + 1}`).join(", ")}, updated_at = NOW() WHERE id = $${values.length}`,
      values
    )

    await db.query("DELETE FROM task_supplies WHERE task_id = $1", [id])
    await db.query("DELETE FROM task_directions WHERE task_id = $1", [id])

    if (Array.isArray(data.supplies)) {
      await Promise.all(
        data.supplies.map((s) =>
          db.query("INSERT INTO task_supplies (task_id, supply_text) VALUES ($1, $2)", [id, s.text || s])
        )
      )
    }

    if (Array.isArray(data.directions)) {
      await Promise.all(
        data.directions.map((direction, index) =>
          db.query(
            "INSERT INTO task_directions (task_id, direction_text, step_order) VALUES ($1, $2, $3)",
            [id, direction.text || direction, direction.order ?? index]
          )
        )
      )
    }

    if (Array.isArray(data.completionDates)) {
      const existingCompletions = await db.query(
        "SELECT completion_date FROM task_completions WHERE task_id = $1",
        [id]
      )
      const existingDates = new Set(existingCompletions.rows.map((row) => row.completion_date.toISOString().split("T")[0]))
      const incomingDates = new Set(data.completionDates.filter(Boolean))

      const toDelete = [...existingDates].filter((date) => !incomingDates.has(date))
      const toInsert = [...incomingDates].filter((date) => !existingDates.has(date))

      if (toDelete.length) {
        await db.query(
          `DELETE FROM task_completions WHERE task_id = $1 AND completion_date = ANY($2::date[])`,
          [id, toDelete]
        )
      }

      await Promise.all(
        toInsert.map((completionDate) =>
          db.query(
            `INSERT INTO task_completions (task_id, completion_date, completed_by_user_id, created_at)
             VALUES ($1, $2, $3, NOW())
             ON CONFLICT (task_id, completion_date) DO NOTHING`,
            [id, completionDate, data.completed_by_user_id || null]
          )
        )
      )
    }

    const task = await buildTaskPayload(
      (await db.query("SELECT t.*, a.name AS area_name, u.name AS assigned_to_name, cu.name AS created_by_name FROM tasks t LEFT JOIN areas a ON t.area_id = a.id LEFT JOIN users u ON t.assigned_to_user_id = u.id LEFT JOIN users cu ON t.created_by_user_id = cu.id WHERE t.id = $1", [id])).rows[0]
    )

    res.json(task)
  } catch (error) {
    console.error(error)
    res.status(500).json({ error: "Unable to update task" })
  }
})

router.delete("/:id", async (req, res) => {
  try {
    const id = req.params.id
    await db.query("DELETE FROM tasks WHERE id = $1", [id])
    res.json({ message: "Task deleted" })
  } catch (error) {
    console.error(error)
    res.status(500).json({ error: "Unable to delete task" })
  }
})

router.get("/:id/completions", async (req, res) => {
  try {
    const result = await db.query("SELECT * FROM task_completions WHERE task_id = $1 ORDER BY completion_date", [req.params.id])
    res.json(result.rows)
  } catch (error) {
    console.error(error)
    res.status(500).json({ error: "Unable to load completions" })
  }
})

router.post("/:id/completions", async (req, res) => {
  try {
    const { completion_date, completed_by_user_id } = req.body
    if (!completion_date) {
      return res.status(400).json({ error: "completion_date is required" })
    }

    const result = await db.query(
      `INSERT INTO task_completions (task_id, completion_date, completed_by_user_id, created_at)
       VALUES ($1, $2, $3, NOW())
       RETURNING *`,
      [req.params.id, completion_date, completed_by_user_id || null]
    )

    res.status(201).json(result.rows[0])
  } catch (error) {
    console.error(error)
    res.status(500).json({ error: "Unable to add completion" })
  }
})

router.delete("/:id/completions/:completionId", async (req, res) => {
  try {
    const { id, completionId } = req.params
    const result = await db.query("DELETE FROM task_completions WHERE id = $1 AND task_id = $2 RETURNING *", [completionId, id])
    if (!result.rows.length) {
      return res.status(404).json({ error: "Completion not found" })
    }
    res.json({ message: "Completion deleted" })
  } catch (error) {
    console.error(error)
    res.status(500).json({ error: "Unable to delete completion" })
  }
})

router.delete("/:id/completions", async (req, res) => {
  try {
    const { date } = req.query
    if (!date) {
      return res.status(400).json({ error: "date query is required" })
    }
    const result = await db.query("DELETE FROM task_completions WHERE task_id = $1 AND completion_date = $2 RETURNING *", [req.params.id, date])
    if (!result.rows.length) {
      return res.status(404).json({ error: "Completion date not found" })
    }
    res.json({ message: "Completion deleted" })
  } catch (error) {
    console.error(error)
    res.status(500).json({ error: "Unable to delete completion" })
  }
})

export default router
