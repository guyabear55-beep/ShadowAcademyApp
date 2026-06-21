import express from "express"
import cors from "cors"
import dotenv from "dotenv"
import taskRoutes from "./routes/tasks.js"
import userRoutes from "./routes/users.js"
import areaRoutes from "./routes/areas.js"

dotenv.config()

const app = express()
const port = process.env.PORT || 4000

app.use(cors())
app.use(express.json())

app.get("/", (req, res) => {
  res.json({ message: "Shadow Academy backend is running." })
})

app.use("/api/tasks", taskRoutes)
app.use("/api/users", userRoutes)
app.use("/api/areas", areaRoutes)

app.use((req, res) => {
  res.status(404).json({ error: "Not found" })
})

app.listen(port, () => {
  console.log(`Server listening on port ${port}`)
})
