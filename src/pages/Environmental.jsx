import React, { useEffect, useMemo, useState } from "react";
import environmentalData from "../data/environmentalData";
import "../styles/Environmental.css";
import EnvironmentalForm from "../components/environmental/EnvironmentalForm";
import EnvironmentalBoard from "../components/environmental/EnvironmentalBoard";
import TaskCalendar from "../components/environmental/TaskCalendar";
import CalendarHoverDisplay from "../components/environmental/CalendarHoverDisplay";

const STORAGE_KEY = "environmentalTasks";
const DAILY_SNAPSHOTS_KEY = "environmentalDailySnapshots";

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

  const [tasks, setTasks] = useState(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    const initialTasks = saved ? JSON.parse(saved) : environmentalData;
    return initialTasks.map((task) => ({
      ...task,
      completionDates: normalizeCompletionDates(task.completionDates || task.dateCompleted),
    }));
  });

  const [dailySnapshots] = useState(() => {
    const saved = localStorage.getItem(DAILY_SNAPSHOTS_KEY);
    if (!saved) return {};
    const parsed = JSON.parse(saved);
    const normalizedSnapshots = {};

    Object.keys(parsed).forEach((snapshotDate) => {
      normalizedSnapshots[snapshotDate] = {
        ...parsed[snapshotDate],
        tasks: parsed[snapshotDate].tasks?.map((task) => ({
          ...task,
          completionDates: normalizeCompletionDates(task.completionDates || task.dateCompleted),
        })) ?? [],
      };
    });

    return normalizedSnapshots;
  });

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

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  }, [tasks]);

  const loadHistoricalData = (date) => {
    const snapshot = dailySnapshots[date];
    if (snapshot) {
      setSelectedHistoryDate(date);
      setViewingHistory(true);
    }
  };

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

  const addTask = (e) => {
    e.preventDefault();

    if (!formData.title.trim() || !formData.room.trim() || !formData.assignedTo.trim()) {
      return;
    }

    const taskData = {
      title: formData.title.trim(),
      room: formData.room.trim(),
      assignedTo: formData.assignedTo.trim(),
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
        const today = getLocalDateString();
        const currentDates = formData.completionDates ? [...formData.completionDates] : [];
        
        if (formData.markedCompleteToday && !currentDates.includes(today)) {
          currentDates.push(today);
        } else if (!formData.markedCompleteToday && currentDates.includes(today)) {
          return currentDates.filter(date => date !== today);
        }
        
        return currentDates.filter(Boolean);
      })(),
      status: formData.status,
    };

    if (editingTaskId) {
      setTasks((prev) =>
        prev.map((task) =>
          task.id === editingTaskId
            ? {
                ...task,
                ...taskData,
              }
            : task
        )
      );
    } else {
      const newTask = {
        id: Date.now(),
        ...taskData,
      };

      setTasks((prev) => [newTask, ...prev]);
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
    });

    setEditingTaskId(null);
    setShowForm(false);
  };

  const updateStatus = (id, newStatus) => {
    setTasks((prev) =>
      prev.map((task) => {
        if (task.id !== id) return task;

        const today = getLocalDateString();
        let updatedCompletionDates = [...(task.completionDates || [])];

        if (newStatus === "completed") {
          // Add today's date if not already present
          if (!updatedCompletionDates.includes(today)) {
            updatedCompletionDates.push(today);
          }
        } else {
          // Remove today's date when status changes away from completed
          updatedCompletionDates = updatedCompletionDates.filter(date => date !== today);
        }

        return {
          ...task,
          status: newStatus,
          completionDates: updatedCompletionDates,
        };
      })
    );
  };

  const addCompletionDate = (taskId, date) => {
    setTasks((prev) =>
      prev.map((task) => {
        if (task.id !== taskId) return task;
        const normalizedDate = normalizeDateString(date);
        const updatedDates = [...(task.completionDates || [])];
        if (!updatedDates.includes(normalizedDate)) {
          updatedDates.push(normalizedDate);
        }
        return {
          ...task,
          completionDates: updatedDates,
        };
      })
    );
  };

  const removeCompletionDate = (taskId, date) => {
    setTasks((prev) =>
      prev.map((task) => {
        if (task.id !== taskId) return task;
        const normalizedDate = normalizeDateString(date);
        return {
          ...task,
          completionDates: (task.completionDates || []).filter(d => d !== normalizedDate),
        };
      })
    );
  };

  const deleteTask = (id) => {
    setTasks((prev) => prev.filter((task) => task.id !== id));
  };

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
