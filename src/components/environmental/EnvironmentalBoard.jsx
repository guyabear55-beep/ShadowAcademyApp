//src/components/environmental/EnvironmentalBoard.jsx

import React from "react";
import EnvironmentalTaskCard from "./EnvironmentalTaskCard";

export default function EnvironmentalBoard({
  groupedTasks,
  groupBy,
  setGroupBy,
  updateStatus,
  editTask,
  deleteTask,
  addCompletionDate,
  removeCompletionDate,
  isHistoryView = false,
}) {
  const groupLabels = {
    room: "Room",
    frequency: "Frequency",
    assignedTo: "Assigned To",
  };

  return (
    <div className="boardSection">
      <div className="groupByControl">
        <label className="groupByLabel">Group By:</label>
        <div className="groupByButtons">
          <button
            type="button"
            onClick={() => !isHistoryView && setGroupBy("room")}
            className={`groupByButton ${groupBy === "room" ? "active" : ""} ${isHistoryView ? "disabled" : ""}`}
            disabled={isHistoryView}
          >
            Room
          </button>
          <button
            type="button"
            onClick={() => !isHistoryView && setGroupBy("frequency")}
            className={`groupByButton ${groupBy === "frequency" ? "active" : ""} ${isHistoryView ? "disabled" : ""}`}
            disabled={isHistoryView}
          >
            Frequency
          </button>
          <button
            type="button"
            onClick={() => !isHistoryView && setGroupBy("assignedTo")}
            className={`groupByButton ${groupBy === "assignedTo" ? "active" : ""} ${isHistoryView ? "disabled" : ""}`}
            disabled={isHistoryView}
          >
            Assigned To
          </button>
        </div>
      </div>

      <div className="groupedBoard">
        {Object.entries(groupedTasks).map(([groupKey, tasks]) => (
          <div key={groupKey} className="groupSection">
            <div className="groupHeader">
              <h3 className="groupTitle">
                {groupLabels[groupBy]}: {groupKey}
              </h3>
              <span className="groupCount">({tasks.length} tasks)</span>
            </div>

            <div className="taskRowWrapper">
              <button
                type="button"
                className="rowArrow"
                onClick={(e) => {
                  e.currentTarget.nextElementSibling.scrollBy({
                    left: -250,
                    behavior: "smooth"
                  });
                }}
              >
                ←
              </button>

              <div className="boardTaskList">
                {tasks.length ? (
                  tasks.map((task) => (
                    <EnvironmentalTaskCard
                      key={task.id}
                      task={task}
                      updateStatus={updateStatus}
                      editTask={editTask}
                      deleteTask={deleteTask}
                      addCompletionDate={addCompletionDate}
                      removeCompletionDate={removeCompletionDate}
                      isHistoryView={isHistoryView}
                    />
                  ))
                ) : (
                  <div className="emptyBoardCard">
                    No tasks in this group.
                  </div>
                )}
              </div>

              <button
                type="button"
                className="rowArrow"
                onClick={(e) => {
                  e.currentTarget.previousElementSibling.scrollBy({
                    left: 250,
                    behavior: "smooth"
                  });
                }}
              >
                →
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}