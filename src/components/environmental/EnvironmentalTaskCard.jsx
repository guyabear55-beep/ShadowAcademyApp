import React from "react";

export default function EnvironmentalTaskCard({ task, updateStatus, editTask, deleteTask, addCompletionDate, removeCompletionDate, isHistoryView = false }) { // eslint-disable-line no-unused-vars
  const getTaskIcon = (task) => {
    // Use custom icon if available, otherwise fall back to frequency-based icon
    if (task.icon) {
      return task.icon;
    }

    switch (task.frequency?.toLowerCase()) {
      case "daily":
        return "📅";
      case "weekly":
        return "📆";
      case "monthly":
        return "🗓️";
      default:
        return "📋";
    }
  };

  const parseLocalDate = (dateString) => {
    if (!dateString) return null;
    const [year, month, day] = dateString.split("-").map(Number);
    return new Date(year, month - 1, day);
  };

  const getDaysSinceCompleted = () => {
    const completionDates = task.completionDates || [];
    if (completionDates.length === 0) return null;
    
    // Get the most recent completion date
    const mostRecentDate = completionDates.sort().reverse()[0];
    const completedDate = parseLocalDate(mostRecentDate);
    const now = new Date();
    const diffMs = now - completedDate;
    return Math.floor(diffMs / (1000 * 60 * 60 * 24));
  };

  const getDueStatus = () => {
    const days = getDaysSinceCompleted();
    const frequency = task.frequency?.toLowerCase() || "";

    if (days === null) {
      return "red";
    }

    switch (frequency) {
      case "daily":
      case "2x daily":
        return days <= 1 ? "green" : days <= 2 ? "yellow" : "red";
      case "weekly":
        return days <= 5 ? "green" : days <= 9 ? "yellow" : "red";
      case "3x weekly":
        return days <= 3 ? "green" : days <= 6 ? "yellow" : "red";
      case "monthly":
        return days <= 25 ? "green" : days <= 29 ? "yellow" : "red";
      case "2x monthly":
        return days <= 12 ? "green" : days <= 24 ? "yellow" : "red";
      case "one time":
        return days <= 30 ? "green" : "red";
      default:
        return days <= 5 ? "green" : days <= 9 ? "yellow" : "red";
    }
  };

  const dueStatus = getDueStatus();

  return (
    <div className={`boardTaskCard status-${dueStatus}`}>
      <div className="taskIconContainer">
        <span className="taskIcon">{getTaskIcon(task)}</span>
      </div>

      <div className="taskTitleContainer">
        <span className="boardTaskTitle">
          {task.title}
        </span>
      </div>

      <div className="boardTaskMeta">
        Last: {
          (task.completionDates || []).length > 0
          ? (() => {
              const mostRecentDate = (task.completionDates || []).sort().reverse()[0];
              return parseLocalDate(mostRecentDate).toLocaleDateString();
            })()
          : "not yet"
        }
      </div>

      <div className="boardTaskButtons">
        <button
          onClick={() =>
            !isHistoryView && updateStatus(
              task.id,
              "not started"
            )
          }
          className={`statusButton ${isHistoryView ? "disabled" : ""}`}
          title="Not Started"
          disabled={isHistoryView}
        >
          ⭕
        </button>

        <button
          onClick={() =>
            !isHistoryView && updateStatus(
              task.id,
              "in progress"
            )
          }
          className={`statusButton ${isHistoryView ? "disabled" : ""}`}
          title="In Progress"
          disabled={isHistoryView}
        >
          🔄
        </button>

        <button
          onClick={() =>
            !isHistoryView && updateStatus(
              task.id,
              "completed"
            )
          }
          className={`statusButton ${isHistoryView ? "disabled" : ""}`}
          title="Completed"
          disabled={isHistoryView}
        >
          ✅
        </button>

        <button
          onClick={() =>
            !isHistoryView && editTask(task)
          }
          className={`actionButton ${isHistoryView ? "disabled" : ""}`}
          title="Edit"
          disabled={isHistoryView}
        >
          ✏️
        </button>

        <button
          onClick={() =>
            !isHistoryView && deleteTask(task.id)
          }
          className={`actionButton ${isHistoryView ? "disabled" : ""}`}
          title="Delete"
          disabled={isHistoryView}
        >
          🗑️
        </button>
      </div>
    </div>
  );
}
