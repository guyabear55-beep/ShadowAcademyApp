import React, { useEffect, useMemo, useState, useRef } from "react";
import { rooms, tasks as seedTasks } from "../data/environmentalSeed";
import "../styles/Environmental.css";
import EnvironmentalForm from "../components/environmental/EnvironmentalForm";
import EnvironmentalBoard from "../components/environmental/EnvironmentalBoard";
import TaskCalendar from "../components/environmental/TaskCalendar";
import CalendarHoverDisplay from "../components/environmental/CalendarHoverDisplay";

const DAILY_SNAPSHOTS_KEY = "environmentalDailySnapshots";
const HISTORY_STORAGE_KEY = "environmentalTaskHistory";
const CUSTOM_TASKS_STORAGE_KEY = "environmentalCustomTasks";

export default function EnvironmentalPage() {
  const normalizeDateString = (value) => (value ? value.split("T")[0] : null);

  const normalizeCompletionDates = (dates) => {
    if (!dates) return [];
    if (Array.isArray(dates)) {
      return dates.map((date) => normalizeDateString(date)).filter(Boolean);
    }
    // Handle legacy single date format
    return normalizeDateString(dates) ? [normalizeDateString(dates)] : [];
  };

  const [customTasks, setCustomTasks] = useState(() => {
    const saved = localStorage.getItem(CUSTOM_TASKS_STORAGE_KEY);
    if (!saved) return [];
    const parsed = JSON.parse(saved);
    return Array.isArray(parsed) ? parsed : [];
  });

  const taskTemplates = useMemo(() => {
    const customIds = new Set(customTasks.map((task) => task.task_id));
    return [
      ...seedTasks
        .filter((task) => !customIds.has(task.task_id))
        .map((task) => ({ ...task, id: task.task_id })),
      ...customTasks.map((task) => ({ ...task, id: task.task_id })),
    ];
  }, [customTasks]);

  const [taskHistory, setTaskHistory] = useState(() => {
    const saved = localStorage.getItem(HISTORY_STORAGE_KEY);
    if (!saved) return [];
    const parsed = JSON.parse(saved);
    return Array.isArray(parsed) ? parsed : [];
  });

  const getRoomNameById = (roomId) =>
    rooms.find((room) => room.room_id === roomId)?.room_name || roomId;

  const getRoomIdByName = (roomName) =>
    rooms.find((room) => room.room_name === roomName)?.room_id || roomName;

  const tasks = useMemo(
    () =>
      taskTemplates.map((template) => {
        const havingHistory = taskHistory.filter(
          (entry) => entry.task_id === template.task_id
        );
        const completionDates = havingHistory
          .filter((entry) => entry.status === "completed")
          .map((entry) => normalizeDateString(entry.task_date))
          .filter(Boolean);
        const todayString = new Date().toLocaleDateString("en-CA");
        const todayEntry = havingHistory.find(
          (entry) => normalizeDateString(entry.task_date) === todayString
        );

        return {
          ...template,
          id: template.task_id,
          title: template.task_name || template.title,
          room: template.room || getRoomNameById(template.room_id),
          room_id: template.room_id || getRoomIdByName(template.room),
          completionDates,
          status: todayEntry?.status || "not started",
        };
      }),
    [taskTemplates, taskHistory]
  );

  const buildTasksForDate = (date) =>
    taskTemplates.map((template) => {
      const havingHistory = taskHistory.filter(
        (entry) => entry.task_id === template.task_id
      );
      const completionDates = havingHistory
        .filter((entry) => entry.status === "completed")
        .map((entry) => normalizeDateString(entry.task_date))
        .filter(Boolean);
      const selectedEntry = havingHistory.find(
        (entry) => normalizeDateString(entry.task_date) === date
      );

      return {
        ...template,
        id: template.task_id,
        title: template.task_name || template.title,
        room: template.room || getRoomNameById(template.room_id),
        room_id: template.room_id || getRoomIdByName(template.room),
        completionDates,
        status: selectedEntry?.status || "not started",
      };
    });

  const [dailySnapshots, setDailySnapshots] = useState(() => {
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

  const calendarHistory = useMemo(() => {
    const map = {};
    taskHistory.forEach((entry) => {
      const date = normalizeDateString(entry.task_date);
      if (!date) return;
      if (!map[date]) {
        map[date] = { tasks: [] };
      }
      map[date].tasks.push(entry);
    });
    return map;
  }, [taskHistory]);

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

  const fileInputRef = useRef(null);

  const exportBackup = () => {
    const data = {
      environmentalTaskHistory: (() => {
        const raw = localStorage.getItem(HISTORY_STORAGE_KEY);
        return raw ? JSON.parse(raw) : null;
      })(),
      environmentalCustomTasks: (() => {
        const raw = localStorage.getItem(CUSTOM_TASKS_STORAGE_KEY);
        return raw ? JSON.parse(raw) : null;
      })(),
      environmentalDailySnapshots: (() => {
        const raw = localStorage.getItem(DAILY_SNAPSHOTS_KEY);
        return raw ? JSON.parse(raw) : null;
      })(),
    };

    const date = new Date().toISOString().split("T")[0];
    const filename = `ShadowAcademyBackup_${date}.json`;
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const triggerImport = () => fileInputRef.current?.click();

  const handleImportFile = (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(reader.result);
        if (!parsed || typeof parsed !== "object") throw new Error("Invalid backup JSON");

        const willRestore = [];
        if (Object.prototype.hasOwnProperty.call(parsed, "environmentalTaskHistory")) {
          willRestore.push(HISTORY_STORAGE_KEY);
        }
        if (Object.prototype.hasOwnProperty.call(parsed, "environmentalCustomTasks")) {
          willRestore.push(CUSTOM_TASKS_STORAGE_KEY);
        }
        if (Object.prototype.hasOwnProperty.call(parsed, "environmentalDailySnapshots")) {
          willRestore.push(DAILY_SNAPSHOTS_KEY);
        }

        if (willRestore.length === 0) {
          alert("Backup JSON does not contain recognizable keys to restore.");
          return;
        }

        const existing = willRestore.filter((k) => localStorage.getItem(k) !== null);
        let proceed = true;
        if (existing.length > 0) {
          proceed = window.confirm(
            `Import will overwrite existing data for: ${existing.join(", ")}. Continue?`
          );
        }
        if (!proceed) return;

        if (Object.prototype.hasOwnProperty.call(parsed, "environmentalTaskHistory")) {
          setTaskHistory(Array.isArray(parsed.environmentalTaskHistory) ? parsed.environmentalTaskHistory : []);
        }
        if (Object.prototype.hasOwnProperty.call(parsed, "environmentalCustomTasks")) {
          setCustomTasks(Array.isArray(parsed.environmentalCustomTasks) ? parsed.environmentalCustomTasks : []);
        }
        if (Object.prototype.hasOwnProperty.call(parsed, "environmentalDailySnapshots")) {
          const normalizedSnapshots = {};
          const snapshots = parsed.environmentalDailySnapshots || {};
          Object.keys(snapshots).forEach((snapshotDate) => {
            normalizedSnapshots[snapshotDate] = {
              ...snapshots[snapshotDate],
              tasks: snapshots[snapshotDate].tasks?.map((task) => ({
                ...task,
                completionDates: normalizeCompletionDates(task.completionDates || task.dateCompleted),
              })) ?? [],
            };
          });
          setDailySnapshots(normalizedSnapshots);
        }

        if (Object.prototype.hasOwnProperty.call(parsed, "environmentalTaskHistory")) {
          localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(parsed.environmentalTaskHistory));
        }
        if (Object.prototype.hasOwnProperty.call(parsed, "environmentalCustomTasks")) {
          localStorage.setItem(CUSTOM_TASKS_STORAGE_KEY, JSON.stringify(parsed.environmentalCustomTasks));
        }
        if (Object.prototype.hasOwnProperty.call(parsed, "environmentalDailySnapshots")) {
          localStorage.setItem(DAILY_SNAPSHOTS_KEY, JSON.stringify(parsed.environmentalDailySnapshots));
        }

        alert("Import successful.");
      } catch (err) {
        alert("Failed to import backup: " + (err && err.message ? err.message : err));
      } finally {
        e.target.value = "";
      }
    };
    reader.readAsText(file);
  };

  const handleCalendarHover = (date, tasks) => {
    setHoveredDate(date);
    setHoveredTasks(tasks);
  };

  const handleCalendarLeave = () => {
    setHoveredDate(null);
    setHoveredTasks([]);
  };

  const getLocalDateString = (date = new Date()) => date.toLocaleDateString("en-CA");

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
    selectedDate: getLocalDateString(),
    status: "not started",
  });

  useEffect(() => {
    localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(taskHistory));
  }, [taskHistory]);

  useEffect(() => {
    localStorage.setItem(CUSTOM_TASKS_STORAGE_KEY, JSON.stringify(customTasks));
  }, [customTasks]);

  const loadHistoricalData = (date) => {
    if (!date) return;
    setSelectedHistoryDate(date);
    setViewingHistory(true);
  };

  const exitHistoryView = () => {
    setViewingHistory(false);
    setSelectedHistoryDate(null);
  };

  const formatHistoryDate = (isoDate) => {
    if (!isoDate) return "";
    const [year, month, day] = isoDate.split("-");
    const dateObj = new Date(Number(year), Number(month) - 1, Number(day));
    return dateObj.toLocaleDateString("en-US", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  // Use historical data if viewing history, otherwise use current tasks
  const currentTasks = viewingHistory && selectedHistoryDate
    ? buildTasksForDate(selectedHistoryDate)
    : tasks;

  const currentGroupBy = viewingHistory ? groupBy : groupBy;

  const currentFilters = viewingHistory ? filters : filters;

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
      completionDates: formData.completionDates || [],
      status: formData.status,
      selectedDate: formData.selectedDate || getLocalDateString(),
    };

    let createdTaskId = editingTaskId;

    if (viewingHistory && selectedHistoryDate && editingTaskId) {
      const historyEntry = {
        task_id: editingTaskId,
        task_date: selectedHistoryDate,
        status: taskData.status,
        notes: taskData.notes,
        completed_at: taskData.status === "completed" ? new Date().toISOString() : null,
      };

      setTaskHistory((prev) => {
        const existingIndex = prev.findIndex(
          (entry) =>
            entry.task_id === editingTaskId &&
            normalizeDateString(entry.task_date) === selectedHistoryDate
        );

        if (existingIndex >= 0) {
          return prev.map((entry, index) =>
            index === existingIndex ? { ...prev[existingIndex], ...historyEntry } : entry
          );
        }

        return [...prev, historyEntry];
      });
    } else if (editingTaskId) {
      setCustomTasks((prev) => {
        const existingIndex = prev.findIndex((task) => task.task_id === editingTaskId);
        const updatedTask = {
          ...(existingIndex >= 0 ? prev[existingIndex] : { task_id: editingTaskId }),
          task_name: taskData.title,
          room_id: getRoomIdByName(taskData.room),
          room: taskData.room,
          assignedTo: taskData.assignedTo,
          frequency: taskData.frequency,
          duration_text: taskData.duration,
          duration_minutes: null,
          is_active: true,
        };

        if (existingIndex >= 0) {
          return prev.map((task, index) =>
            index === existingIndex ? updatedTask : task
          );
        }

        return [updatedTask, ...prev];
      });
    } else {
      createdTaskId = `CUSTOM_${Date.now()}`;
      const newTask = {
        task_id: createdTaskId,
        task_name: taskData.title,
        room_id: getRoomIdByName(taskData.room),
        room: taskData.room,
        assignedTo: taskData.assignedTo,
        frequency: taskData.frequency,
        duration_text: taskData.duration,
        duration_minutes: null,
        sort_order: customTasks.length + 1,
        is_active: true,
      };

      setCustomTasks((prev) => [newTask, ...prev]);
    }

    if (taskData.status === "completed" && !viewingHistory) {
      setTaskHistory((prev) => {
        const targetDate = taskData.selectedDate || getLocalDateString();
        const existingIndex = prev.findIndex(
          (entry) => entry.task_id === createdTaskId && normalizeDateString(entry.task_date) === targetDate
        );
        const historyEntry = {
          history_id: existingIndex >= 0 ? prev[existingIndex].history_id : Date.now(),
          task_id: createdTaskId,
          task_date: targetDate,
          status: "completed",
          notes: taskData.notes,
          completedBy: taskData.assignedTo,
          completed_at: new Date().toISOString(),
        };
        if (existingIndex >= 0) {
          return prev.map((entry, index) => index === existingIndex ? historyEntry : entry);
        }
        return [...prev, historyEntry];
      });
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
      selectedDate: getLocalDateString(),
      status: "not started",
    });

    setEditingTaskId(null);
    setShowForm(false);
  };

  const updateStatus = (id, newStatus) => {
    const targetDate = viewingHistory && selectedHistoryDate
      ? selectedHistoryDate
      : getLocalDateString();
    const taskTemplate = taskTemplates.find(
      (task) => task.task_id === id || task.id === id
    );
    const completedBy = taskTemplate?.assignedTo || taskTemplate?.assigned_to || "";

    setTaskHistory((prev) => {
      const existingIndex = prev.findIndex(
        (entry) => entry.task_id === id && entry.task_date === targetDate
      );
      const updatedEntry = {
        ...(existingIndex >= 0 ? prev[existingIndex] : {}),
        history_id:
          existingIndex >= 0 ? prev[existingIndex].history_id : Date.now(),
        task_id: id,
        task_date: targetDate,
        status: newStatus,
        notes: existingIndex >= 0 ? prev[existingIndex].notes : "",
        completedBy: newStatus === "completed"
          ? prev[existingIndex]?.completedBy || completedBy
          : prev[existingIndex]?.completedBy,
        completed_at: newStatus === "completed" ? new Date().toISOString() : null,
      };

      if (existingIndex >= 0) {
        return prev.map((entry, index) =>
          index === existingIndex ? updatedEntry : entry
        );
      }
      return [...prev, updatedEntry];
    });
  };

  const addCompletionDate = (taskId, date) => {
    const normalizedDate = normalizeDateString(date);
    const taskTemplate = taskTemplates.find(
      (task) => task.task_id === taskId || task.id === taskId
    );
    const completedBy = taskTemplate?.assignedTo || taskTemplate?.assigned_to || "";

    setTaskHistory((prev) => {
      const existingIndex = prev.findIndex(
        (entry) => entry.task_id === taskId && entry.task_date === normalizedDate
      );
      const updatedEntry = {
        ...(existingIndex >= 0 ? prev[existingIndex] : {}),
        history_id:
          existingIndex >= 0 ? prev[existingIndex].history_id : Date.now(),
        task_id: taskId,
        task_date: normalizedDate,
        status: "completed",
        notes: existingIndex >= 0 ? prev[existingIndex].notes : "",
        completedBy: existingIndex >= 0
          ? prev[existingIndex]?.completedBy || completedBy
          : completedBy,
        completed_at: new Date().toISOString(),
      };

      if (existingIndex >= 0) {
        return prev.map((entry, index) =>
          index === existingIndex ? updatedEntry : entry
        );
      }
      return [...prev, updatedEntry];
    });
  };

  const removeCompletionDate = (taskId, date) => {
    const normalizedDate = normalizeDateString(date);
    setTaskHistory((prev) =>
      prev.map((entry) => {
        if (entry.task_id !== taskId || entry.task_date !== normalizedDate)
          return entry;
        return {
          ...entry,
          status: "not_started",
          completedBy: null,
          completed_at: null,
        };
      })
    );
  };

  const deleteTask = (id) => {
    setCustomTasks((prev) => prev.filter((task) => task.task_id !== id));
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

    const isHistoryEdit = viewingHistory && selectedHistoryDate;
    const historyEntry = isHistoryEdit
      ? taskHistory.find(
          (entry) =>
            entry.task_id === task.task_id &&
            normalizeDateString(entry.task_date) === selectedHistoryDate
        )
      : null;

    setFormData({
      title: task.title || "",
      room: task.room || "",
      assignedTo: task.assignedTo || "",
      frequency: task.frequency || "Daily",
      supplies: task.supplies?.join("\n") || "",
      notes: historyEntry?.notes ?? task.notes ?? "",
      directions: normalizedDirections,
      duration: task.duration || "",
      icon: task.icon || "",
      completionDates: task.completionDates || [],
      selectedDate: isHistoryEdit ? selectedHistoryDate : getLocalDateString(),
      status: historyEntry?.status || task.status || "not started",
    });

    setEditingTaskId(task.task_id || task.id);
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
        <div className="backupControls" style={{ marginTop: 12 }}>
          <button onClick={exportBackup} className="button">Export Backup</button>
          <button onClick={triggerImport} className="button" style={{ marginLeft: 8 }}>Import Backup</button>
          <input
            type="file"
            accept="application/json"
            ref={fileInputRef}
            onChange={handleImportFile}
            style={{ display: "none" }}
          />
        </div>
      </div>

      <div className="content">
        {viewingHistory && selectedHistoryDate && (
          <div className="historyViewHeader">
            <h2 className="historyViewTitle">
              Viewing Tasks from {formatHistoryDate(selectedHistoryDate)}
            </h2>
            <button onClick={exitHistoryView} className="exitHistoryButton">
              Exit History View
            </button>
          </div>
        )}

        <>
          <TaskCalendar
            calendarHistory={calendarHistory}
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
          updateStatus={updateStatus}
          editTask={editTask}
          deleteTask={viewingHistory ? () => {} : deleteTask}
          addCompletionDate={viewingHistory ? () => {} : addCompletionDate}
          removeCompletionDate={viewingHistory ? () => {} : removeCompletionDate}
          isHistoryView={viewingHistory}
        />
      </div>
    </div>
  );
}
