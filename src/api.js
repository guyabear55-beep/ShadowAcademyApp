const API_BASE = import.meta.env.VITE_API_BASE || "/api"

export async function fetchJson(url, options = {}) {
  const res = await fetch(`${API_BASE}${url}`, {
    headers: {
      "Content-Type": "application/json",
    },
    ...options,
  })

  if (!res.ok) {
    const errorBody = await res.json().catch(() => ({}))
    const error = new Error(errorBody.error || "API request failed")
    error.status = res.status
    error.body = errorBody
    throw error
  }

  return res.json()
}

export const api = {
  getTasks: (params = {}) => {
    const query = new URLSearchParams(params).toString()
    return fetchJson(`/tasks${query ? `?${query}` : ""}`)
  },
  getTask: (id) => fetchJson(`/tasks/${id}`),
  createTask: (task) => fetchJson(`/tasks`, {
    method: "POST",
    body: JSON.stringify(task),
  }),
  updateTask: (id, task) => fetchJson(`/tasks/${id}`, {
    method: "PUT",
    body: JSON.stringify(task),
  }),
  deleteTask: (id) => fetchJson(`/tasks/${id}`, {
    method: "DELETE",
  }),
  getCompletions: (id) => fetchJson(`/tasks/${id}/completions`),
  addCompletion: (id, completion) => fetchJson(`/tasks/${id}/completions`, {
    method: "POST",
    body: JSON.stringify(completion),
  }),
  deleteCompletion: (taskId, completionId) => fetchJson(`/tasks/${taskId}/completions/${completionId}`, {
    method: "DELETE",
  }),
}
