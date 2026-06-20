import React, { useState } from "react";

export default function TaskCalendar({ dailySnapshots, onDateSelect, selectedDate, tasks = [], onHover, onLeave, editingTaskId }) {
  const [currentMonth, setCurrentMonth] = useState(new Date());

  const getCompletedTasksForDate = (dateString) => {
    // First check daily snapshots
    const snapshot = dailySnapshots[dateString];
    if (snapshot && snapshot.tasks) {
      return snapshot.tasks.filter(task => task.status === 'completed');
    }

    // Then check current tasks for completion dates
    return tasks.filter(task => 
      (task.completionDates || []).includes(dateString) && task.status === 'completed'
    );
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
      const hasData = completedCount > 0 || Boolean(dailySnapshots[dateString]);
      
      // Check if this date is a completion date for the editing task
      const isEditingTaskCompletion = editingTaskId && tasks.some(task =>
        task.id === editingTaskId && 
        (task.completionDates || []).includes(dateString) &&
        task.status === 'completed'
      );
      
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
      onHover(dayInfo.date, completedTasks);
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
            className={`calendarDay ${dayInfo ? 'calendarDayActive' : 'calendarDayEmpty'} ${
              dayInfo?.isToday ? 'calendarDayToday' : ''
            } ${dayInfo?.isSelected ? 'calendarDaySelected' : ''} ${
              dayInfo?.hasData ? 'calendarDayHasData' : ''
            } ${dayInfo?.isEditingTaskCompletion ? 'calendarDayEditingTaskCompletion' : ''}`}
            onClick={() => dayInfo?.hasData && onDateSelect(dayInfo.date)}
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