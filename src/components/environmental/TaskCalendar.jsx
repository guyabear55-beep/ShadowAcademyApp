import React, { useState } from "react";

export default function TaskCalendar({ calendarHistory = {}, onDateSelect, selectedDate, tasks = [], onHover, onLeave, editingTaskId }) {
  const [currentMonth, setCurrentMonth] = useState(new Date());

  const getCompletedTasksForDate = (dateString) => {
    const historyForDate = calendarHistory[dateString]?.tasks || [];
    return historyForDate.filter((entry) => entry.status === 'completed');
  };

  const getDaysInMonth = (date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();

    const days = [];

    // Add empty cells for days before the first day of the month
    for (let i = 0; i < startingDayOfWeek; i++) {
      days.push(null);
    }

    // Add days of the month
    for (let day = 1; day <= daysInMonth; day++) {
      const dateString = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      const completedTasks = getCompletedTasksForDate(dateString);
      const completedCount = completedTasks.length;
      const hasData = completedCount > 0 || Boolean(calendarHistory[dateString]);
      
      // Check if this date is a completion date for the editing task
      const isEditingTaskCompletion = editingTaskId && completedTasks.some(entry => entry.task_id === editingTaskId);
      
      days.push({
        day,
        date: dateString,
        hasData,
        completedCount,
        isToday: dateString === (() => {
          const today = new Date();
          return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
        })(),
        isSelected: dateString === selectedDate,
        isEditingTaskCompletion
      });
    }

    return days;
  };

  const handleMouseEnter = (dayInfo) => {
    if (dayInfo?.hasData && onHover) {
      const completedTasks = getCompletedTasksForDate(dayInfo.date);
      const hoveredTasks = completedTasks.map((entry) => {
        const taskTemplate = tasks.find(
          (task) => task.task_id === entry.task_id || task.id === entry.task_id
        );
        return {
          ...entry,
          title: taskTemplate?.title || taskTemplate?.task_name || entry.title,
          roomName: taskTemplate?.room || taskTemplate?.room_id || "",
          assignedTo: taskTemplate?.assignedTo || taskTemplate?.assigned_to || "",
          completedBy: entry.completedBy || taskTemplate?.assignedTo || taskTemplate?.assigned_to || "",
        };
      });
      onHover(dayInfo.date, hoveredTasks);
    }
  };

  const handleMouseLeave = () => {
    if (onLeave) {
      onLeave();
    }
  };

  const days = getDaysInMonth(currentMonth);
  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  const goToPreviousMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1));
  };

  const goToNextMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1));
  };

  return (
    <div className="calendarContainer">
      <div className="calendarHeader">
        <button onClick={goToPreviousMonth} className="calendarNavButton">‹</button>
        <h3 className="calendarTitle">
          {monthNames[currentMonth.getMonth()]} {currentMonth.getFullYear()}
        </h3>
        <button onClick={goToNextMonth} className="calendarNavButton">›</button>
      </div>

      <div className="calendarGrid">
        <div className="calendarDayHeader">Sun</div>
        <div className="calendarDayHeader">Mon</div>
        <div className="calendarDayHeader">Tue</div>
        <div className="calendarDayHeader">Wed</div>
        <div className="calendarDayHeader">Thu</div>
        <div className="calendarDayHeader">Fri</div>
        <div className="calendarDayHeader">Sat</div>

        {days.map((dayInfo, index) => (
          <div
            key={index}
            data-date={dayInfo?.date || ''}
            className={`calendarDay ${dayInfo ? 'calendarDayActive' : 'calendarDayEmpty'} ${
              dayInfo?.isToday ? 'calendarDayToday' : ''
            } ${dayInfo?.isSelected ? 'calendarDaySelected' : ''} ${
              dayInfo?.hasData ? 'calendarDayHasData' : ''
            } ${dayInfo?.isEditingTaskCompletion ? 'calendarDayEditingTaskCompletion' : ''}`}
            onClick={() => dayInfo?.date && onDateSelect(dayInfo.date)}
            onMouseEnter={() => handleMouseEnter(dayInfo)}
            onMouseLeave={handleMouseLeave}
          >
            {dayInfo?.day}
            {dayInfo?.completedCount > 0 && (
              <div className="calendarDayIndicator">{dayInfo.completedCount}</div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}