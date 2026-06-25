import React from "react";

export default function CalendarHoverDisplay({ hoveredTasks, hoveredDate }) {
  if (!hoveredTasks || hoveredTasks.length === 0) {
    return (
      <div className="calendarHoverDisplay">
        <div className="calendarHoverPlaceholder">
          <span className="calendarHoverIcon">📅</span>
          <span className="calendarHoverText">Hover over calendar dates to see completed tasks</span>
        </div>
      </div>
    );
  }

  return (
    <div className="calendarHoverDisplay">
      <div className="calendarHoverHeader">
        <span className="calendarHoverIcon">✅</span>
        <span className="calendarHoverTitle">
          Completed on {new Date(hoveredDate).toLocaleDateString()}
        </span>
      </div>
      <div className="calendarHoverTasks">
        {hoveredTasks.map((task, index) => (
          <div key={index} className="calendarHoverTask">
            <span className="calendarHoverTaskIcon">{task.icon || '✅'}</span>
            <div className="calendarHoverTaskDetails">
              <div className="calendarHoverTaskTitle">{task.title}</div>
              <div className="calendarHoverTaskMeta">Room: {task.roomName || 'Unknown'}</div>
              <div className="calendarHoverTaskMeta">Completed by: {task.completedBy || task.assignedTo || 'Unknown'}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}