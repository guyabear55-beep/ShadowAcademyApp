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
            <span className="calendarHoverTaskTitle">{task.title}</span>
          </div>
        ))}
      </div>
    </div>
  );
}