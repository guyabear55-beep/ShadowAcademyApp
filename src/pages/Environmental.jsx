import React, { useEffect, useMemo, useState } from "react";
import "../styles/Environmental.css";
import EnvironmentalForm from "../components/environmental/EnvironmentalForm";
import EnvironmentalBoard from "../components/environmental/EnvironmentalBoard";
import TaskCalendar from "../components/environmental/TaskCalendar";
import CalendarHoverDisplay from "../components/environmental/CalendarHoverDisplay";
import { api } from "../api";

export default function EnvironmentalPage() {
  const normalizeDateString = (value) => (value ? value.split("T")[0] : null);

  const normalizeCompletionDates = (dates) => {
    if (!dates) return [];
    if (Array.isArray(dates)) {
      return dates.map(date => normalizeDateString(date)).filter(Boolean);
    }
    // Handle legacy single date format
    return normalizeDateString(dates) ? [normalizeDateString(dates)] : [];
  };

  const [tasks, setTasks] = useState([])
  const [dailySnapshots, setDailySnapshots] = useState({})
  const [isLoading, setIsLoading] = useState(true)
  const [loadingError, setLoadingError] = useState(null)

  const mapApiTask = (task) => ({
    ...task,
    assignedTo: task.assigned_to_name || task.assignedTo || "",
    completionDates: task.completions?.map((completion) => completion.completion_date) || [],
    supplies: Array.isArray(task.supplies) ? task.supplies.map((s) => (typeof s === "object" ? s.text : s)) : [],
    directions: Array.isArray(task.directions)
      ? task.directions.map((direction) =>
          typeof direction === "object" ? { text: direction.text, completed: false } : { text: direction, completed: false }
        )
      : [],
  })

  useEffect(() => {
    const loadTasks = async () => {
      try {
        setIsLoading(true)
        const fetchedTasks = await api.getTasks({ area: "Environmental" })
        setTasks(fetchedTasks.map(mapApiTask))
      } catch (error) {
        setLoadingError(error.message)
      } finally {
        setIsLoading(false)
      }
    }

    loadTasks()
  }, [])

  const [viewingHistory, setViewingHistory] = useState(false);
  const [selectedHistoryDate, setSelectedHistoryDate] = useState(null);

  const [filters, setFilters] = useState({
    room: "All",
    assignedTo: "All",
    frequency: "All",
    status: "All",
  });

  const [groupBy, setGroupBy] = useState("room");
  const [showForm, setShowForm] = useState(false);
  const [editingTaskId, setEditingTaskId] = useState(null);

  const [hoveredDate, setHoveredDate] = useState(null);
  const [hoveredTasks, setHoveredTasks] = useState([]);

  const handleCalendarHover = (date, tasks) => {
    setHoveredDate(date);
    setHoveredTasks(tasks);
  };

  const handleCalendarLeave = () => {
    setHoveredDate(null);
    setHoveredTasks([]);
  };

  const [formData, setFormData] = useState({
    title: "",
    room: "",
    assignedTo: "",
    frequency: "Daily",
    supplies: "",
    notes: "",
    directions: [],
    duration: "",
    icon: "",
    completionDates: [],
    markedCompleteToday: false,
    status: "not started",
  });

  const loadHistoricalData = (date) => {
    const snapshot = dailySnapshots[date]
    if (snapshot) {
      setSelectedHistoryDate(date)
      setViewingHistory(true)
    }
  }

  const exitHistoryView = () => {
    setViewingHistory(false);
    setSelectedHistoryDate(null);
  };

// Use historical data if viewing history, otherwise use current tasks
  const currentTasks = viewingHistory && selectedHistoryDate && dailySnapshots[selectedHistoryDate]
    ? dailySnapshots[selectedHistoryDate].tasks
    : tasks;

  const currentGroupBy = viewingHistory && selectedHistoryDate && dailySnapshots[selectedHistoryDate]
    ? dailySnapshots[selectedHistoryDate].groupBy
    : groupBy;

  const currentFilters = viewingHistory && selectedHistoryDate && dailySnapshots[selectedHistoryDate]
    ? dailySnapshots[selectedHistoryDate].filters
    : filters;

  const uniqueRooms = useMemo(() => {
    return ["All", ...new Set(currentTasks.map((task) => task.room).filter(Boolean))];
  }, [currentTasks]);

  const uniquePeople = useMemo(() => {
    return ["All", ...new Set(currentTasks.map((task) => task.assignedTo).filter(Boolean))];
  }, [currentTasks]);

  const uniqueFrequencies = useMemo(() => {
    return ["All", ...new Set(currentTasks.map((task) => task.frequency).filter(Boolean))];
  }, [currentTasks]);

  const filteredTasks = useMemo(() => {
    return currentTasks.filter((task) => {
      const roomMatch = currentFilters.room === "All" || task.room === currentFilters.room;
      const assignedMatch =
        currentFilters.assignedTo === "All" || task.assignedTo === currentFilters.assignedTo;
      const frequencyMatch =
        currentFilters.frequency === "All" || task.frequency === currentFilters.frequency;
      const statusMatch =
        currentFilters.status === "All" || task.status === currentFilters.status;

      return roomMatch && assignedMatch && frequencyMatch && statusMatch;
    });
  }, [currentTasks, currentFilters]);

  const groupedTasks = useMemo(() => {
    const groups = {};

    filteredTasks.forEach((task) => {
      let key = "";

      if (currentGroupBy === "room") {
        key = task.room || "Unassigned Room";
      } else if (currentGroupBy === "frequency") {
        key = task.frequency || "No Frequency";
      } else if (currentGroupBy === "assignedTo") {
        key = task.assignedTo || "Unassigned";
      }

      if (!groups[key]) {
        groups[key] = [];
      }

      groups[key].push(task);
    });

    return groups;
  }, [filteredTasks, currentGroupBy]);

  const stats = useMemo(() => {
    const total = tasks.length;
    const completed = tasks.filter((task) => task.status === "completed").length;
    const inProgress = tasks.filter((task) => task.status === "in progress").length;
    const notStarted = tasks.filter((task) => task.status === "not started").length;

    return { total, completed, inProgress, notStarted };
  }, [tasks]);

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const getLocalDateString = (date = new Date()) => date.toLocaleDateString("en-CA");

  const handleFormChange = (e) => {
    const { name, value, type, checked } = e.target;
    const fieldValue = type === 'checkbox' ? checked : value;
    setFormData((prev) => ({
      ...prev,
      [name]: fieldValue,
    }));
  };

  const addTask = async (e) => {
    e.preventDefault()

    if (!formData.title.trim() || !formData.room.trim() || !formData.assignedTo.trim()) {
      return
    }

    const taskData = {
      title: formData.title.trim(),
      room: formData.room.trim(),
      assignedTo: formData.assignedTo.trim(),
      area_id: 1, // Environmental area id from seed data
      frequency: formData.frequency,
      supplies: formData.supplies
        ? formData.supplies
            .split("\n")
            .map((item) => item.trim())
            .filter(Boolean)
        : [],
      notes: formData.notes.trim(),
      directions: formData.directions,
      duration: formData.duration.trim(),
      icon: formData.icon.trim(),
      completionDates: (() => {
        const today = getLocalDateString()
        const currentDates = formData.completionDates ? [...formData.completionDates] : []

        if (formData.markedCompleteToday && !currentDates.includes(today)) {
          currentDates.push(today)
        } else if (!formData.markedCompleteToday && currentDates.includes(today)) {
          return currentDates.filter((date) => date !== today)
        }

        return currentDates.filter(Boolean)
      })(),
      status: formData.status,
    }

    try {
      let savedTask
      if (editingTaskId) {
        savedTask = await api.updateTask(editingTaskId, taskData)
        setTasks((prev) =>
          prev.map((task) => (task.id === editingTaskId ? {
            ...mapApiTask(savedTask),
          } : task))
        )
      } else {
        savedTask = await api.createTask(taskData)
        setTasks((prev) => [mapApiTask(savedTask), ...prev])
      }
    } catch (error) {
      console.error(error)
      setLoadingError(error.message)
    }

    setFormData({
      title: "",
      room: "",
      assignedTo: "",
      frequency: "Daily",
      supplies: "",
      notes: "",
      directions: [],
      duration: "",
      icon: "",
      completionDates: [],
      markedCompleteToday: false,
      status: "not started",
    })

    setEditingTaskId(null)
    setShowForm(false)
  }

  const updateStatus = async (id, newStatus) => {
    const today = getLocalDateString()
    const task = tasks.find((taskItem) => taskItem.id === id)
    if (!task) return

    const updatedCompletionDates = newStatus === "completed"
      ? Array.from(new Set([...(task.completionDates || []), today]))
      : (task.completionDates || []).filter((date) => date !== today)

    try {
      const savedTask = await api.updateTask(id, {
        ...task,
        assignedTo: task.assignedTo,
        completionDates: updatedCompletionDates,
        status: newStatus,
      })

      setTasks((prev) =>
        prev.map((taskItem) =>
          taskItem.id === id ? mapApiTask(savedTask) : taskItem
        )
      )
    } catch (error) {
      console.error(error)
      setLoadingError(error.message)
    }
  }

  const addCompletionDate = async (taskId, date) => {
    const task = tasks.find((taskItem) => taskItem.id === taskId)
    if (!task) return

    const normalizedDate = normalizeDateString(date)
    const updatedDates = Array.from(new Set([...(task.completionDates || []), normalizedDate]))

    try {
      const savedTask = await api.updateTask(taskId, {
        ...task,
        assignedTo: task.assignedTo,
        completionDates: updatedDates,
      })
      setTasks((prev) => prev.map((taskItem) => (taskItem.id === taskId ? mapApiTask(savedTask) : taskItem)))
    } catch (error) {
      console.error(error)
      setLoadingError(error.message)
    }
  }

  const removeCompletionDate = async (taskId, date) => {
    const task = tasks.find((taskItem) => taskItem.id === taskId)
    if (!task) return

    const normalizedDate = normalizeDateString(date)
    const updatedDates = (task.completionDates || []).filter((d) => d !== normalizedDate)

    try {
      const savedTask = await api.updateTask(taskId, {
        ...task,
        assignedTo: task.assignedTo,
        completionDates: updatedDates,
      })
      setTasks((prev) => prev.map((taskItem) => (taskItem.id === taskId ? mapApiTask(savedTask) : taskItem)))
    } catch (error) {
      console.error(error)
      setLoadingError(error.message)
    }
  }

  const deleteTask = async (id) => {
    try {
      await api.deleteTask(id)
      setTasks((prev) => prev.filter((task) => task.id !== id))
    } catch (error) {
      console.error(error)
      setLoadingError(error.message)
    }
  }

  const editTask = (task) => {
    const normalizedDirections = (task.directions || []).map((direction) => {
      if (typeof direction === "string") {
        return { text: direction, completed: false };
      }
      return {
        text: direction.text || "",
        completed: !!direction.completed,
      };
    });

    setFormData({
      title: task.title || "",
      room: task.room || "",
      assignedTo: task.assignedTo || "",
      frequency: task.frequency || "Daily",
      supplies: task.supplies?.join("\n") || "",
      notes: task.notes || "",
      directions: normalizedDirections,
      duration: task.duration || "",
      icon: task.icon || "",
      completionDates: task.completionDates || [],
      markedCompleteToday: (task.completionDates || []).includes(getLocalDateString()),
      status: task.status || "not started",
    });

    setEditingTaskId(task.id);
    setShowForm(true);
  };

  return (
    <div className="page">
      <div className="headerCard">
        <h1 className="title">Environmental Energy</h1>
        <p className="subtitle">
          Build, track, and reset your spaces without shame.
        </p>

        <div className="statsRow">
          <div className="statBox">
            <span className="statLabel">Total</span>
            <span className="statValue">{stats.total}</span>
          </div>
          <div className="statBox">
            <span className="statLabel">Completed</span>
            <span className="statValue">{stats.completed}</span>
          </div>
          <div className="statBox">
            <span className="statLabel">In Progress</span>
            <span className="statValue">{stats.inProgress}</span>
          </div>
          <div className="statBox">
            <span className="statLabel">Not Started</span>
            <span className="statValue">{stats.notStarted}</span>
          </div>
        </div>
      </div>

      <div className="content">
        {viewingHistory && selectedHistoryDate && (
          <div className="historyViewHeader">
            <h2 className="historyViewTitle">
              Viewing Tasks from {new Date(selectedHistoryDate).toLocaleDateString('en-US', {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric'
              })}
            </h2>
            <button onClick={exitHistoryView} className="exitHistoryButton">
              Exit History View
            </button>
          </div>
        )}

        {!viewingHistory && (
          <>
            <TaskCalendar
              dailySnapshots={dailySnapshots}
              onDateSelect={loadHistoricalData}
              selectedDate={selectedHistoryDate}
              tasks={tasks}
              onHover={handleCalendarHover}
              onLeave={handleCalendarLeave}
              editingTaskId={editingTaskId}
            />
            <CalendarHoverDisplay
              hoveredDate={hoveredDate}
              hoveredTasks={hoveredTasks}
            />
          </>
        )}

        <div>
          <EnvironmentalForm
            showForm={showForm}
            setShowForm={setShowForm}
            formData={formData}
            handleFormChange={handleFormChange}
            addTask={addTask}
            editingTaskId={editingTaskId}
          />

          <h2 className="sectionTitle">Filters</h2>
        </div>

        <div className="filterRow">
          <select
            name="room"
            value={filters.room}
            onChange={handleFilterChange}
            className="input"
          >
            {uniqueRooms.map((room) => (
              <option key={room} value={room}>
                {room}
              </option>
            ))}
          </select>

          <select
            name="assignedTo"
            value={filters.assignedTo}
            onChange={handleFilterChange}
            className="input"
          >
            {uniquePeople.map((person) => (
              <option key={person} value={person}>
                {person}
              </option>
            ))}
          </select>

          <select
            name="frequency"
            value={filters.frequency}
            onChange={handleFilterChange}
            className="input"
          >
            {uniqueFrequencies.map((freq) => (
              <option key={freq} value={freq}>
                {freq}
              </option>
            ))}
          </select>

          <select
            name="status"
            value={filters.status}
            onChange={handleFilterChange}
            className="input"
          >
            <option value="All">All</option>
            <option value="not started">not started</option>
            <option value="in progress">in progress</option>
            <option value="completed">completed</option>
          </select>
        </div>

        <EnvironmentalBoard
          groupedTasks={groupedTasks}
          groupBy={currentGroupBy}
          setGroupBy={viewingHistory ? () => {} : setGroupBy}
          updateStatus={viewingHistory ? () => {} : updateStatus}
          editTask={viewingHistory ? () => {} : editTask}
          deleteTask={viewingHistory ? () => {} : deleteTask}
          addCompletionDate={viewingHistory ? () => {} : addCompletionDate}
          removeCompletionDate={viewingHistory ? () => {} : removeCompletionDate}
          isHistoryView={viewingHistory}
        />
      </div>
    </div>
  );
}
