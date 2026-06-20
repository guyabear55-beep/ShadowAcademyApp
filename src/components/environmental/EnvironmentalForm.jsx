import React, { useState, useEffect, useRef } from "react";

export default function EnvironmentalForm({
  showForm,
  setShowForm,
  formData,
  handleFormChange,
  addTask,
  editingTaskId,
}) {
  const [iconSearch, setIconSearch] = useState("");
  const [showIconResults, setShowIconResults] = useState(false);
  const iconInputRef = useRef(null);

  const iconOptions = [
    { emoji: "🧹", name: "Broom", keywords: ["sweep", "clean", "broom", "floor"] },
    { emoji: "🧽", name: "Sponge", keywords: ["sponge", "clean", "wipe", "scrub"] },
    { emoji: "🗑️", name: "Trash", keywords: ["trash", "garbage", "bin", "waste"] },
    { emoji: "🧴", name: "Soap", keywords: ["soap", "wash", "clean", "liquid"] },
    { emoji: "🧺", name: "Laundry", keywords: ["laundry", "basket", "clothes", "wash"] },
    { emoji: "🛁", name: "Bathtub", keywords: ["bathtub", "bath", "shower", "clean"] },
    { emoji: "🪣", name: "Bucket", keywords: ["bucket", "mop", "clean", "water"] },
    { emoji: "🧼", name: "Bar Soap", keywords: ["soap", "bar", "clean", "wash"] },
    { emoji: "🪞", name: "Mirror", keywords: ["mirror", "reflect", "glass", "clean"] },
    { emoji: "🛏️", name: "Bed", keywords: ["bed", "sleep", "room", "make"] },
    { emoji: "🪑", name: "Chair", keywords: ["chair", "seat", "furniture", "dust"] },
    { emoji: "🗂️", name: "Organize", keywords: ["organize", "files", "sort", "tidy"] },
    { emoji: "📚", name: "Books", keywords: ["books", "shelf", "read", "dust"] },
    { emoji: "🖥️", name: "Computer", keywords: ["computer", "desk", "screen", "clean"] },
    { emoji: "🍽️", name: "Dishes", keywords: ["dishes", "plates", "wash", "kitchen"] },
    { emoji: "🍳", name: "Kitchen", keywords: ["kitchen", "cook", "stove", "clean"] },
    { emoji: "🧊", name: "Fridge", keywords: ["fridge", "refrigerator", "cold", "food"] },
    { emoji: "🪜", name: "Ladder", keywords: ["ladder", "climb", "high", "reach"] },
    { emoji: "🌱", name: "Plants", keywords: ["plants", "water", "garden", "green"] },
    { emoji: "🚗", name: "Car", keywords: ["car", "vehicle", "wash", "clean"] },
    { emoji: "🧴", name: "Lotion", keywords: ["lotion", "cream", "skin", "moisturize"] },
    { emoji: "🧽", name: "Wipe", keywords: ["wipe", "cloth", "clean", "surface"] },
    { emoji: "🧺", name: "Basket", keywords: ["basket", "carry", "items", "organize"] },
    { emoji: "🗂️", name: "Files", keywords: ["files", "papers", "organize", "documents"] },
    { emoji: "📋", name: "Checklist", keywords: ["checklist", "list", "tasks", "organize"] },
    { emoji: "🔧", name: "Tools", keywords: ["tools", "repair", "fix", "maintenance"] },
    { emoji: "🛠️", name: "Repair", keywords: ["repair", "fix", "tools", "maintenance"] },
    { emoji: "🧴", name: "Polish", keywords: ["polish", "shine", "clean", "surface"] },
    { emoji: "🧼", name: "Wash", keywords: ["wash", "clean", "soap", "water"] },
    { emoji: "🪒", name: "Shave", keywords: ["shave", "razor", "groom", "bathroom"] },
    { emoji: "🧴", name: "Lather", keywords: ["lather", "foam", "soap", "clean"] },
    { emoji: "🧺", name: "Fold", keywords: ["fold", "clothes", "laundry", "organize"] },
    { emoji: "🗂️", name: "Sort", keywords: ["sort", "organize", "arrange", "tidy"] },
    { emoji: "📚", name: "Shelves", keywords: ["shelves", "storage", "books", "organize"] },
    { emoji: "🖥️", name: "Desk", keywords: ["desk", "workspace", "computer", "clean"] },
    { emoji: "🍽️", name: "Utensils", keywords: ["utensils", "silverware", "wash", "kitchen"] },
    { emoji: "🍳", name: "Oven", keywords: ["oven", "bake", "clean", "kitchen"] },
    { emoji: "🧊", name: "Freezer", keywords: ["freezer", "ice", "cold", "clean"] },
    { emoji: "🪜", name: "High Places", keywords: ["high", "dust", "reach", "clean"] },
    { emoji: "🌱", name: "Water Plants", keywords: ["water", "plants", "garden", "care"] },
    { emoji: "🚗", name: "Vehicle", keywords: ["vehicle", "car", "transport", "clean"] },
    { emoji: "🧴", name: "Condition", keywords: ["condition", "hair", "care", "bathroom"] },
    { emoji: "🧽", name: "Scrub", keywords: ["scrub", "clean", "surface", "thorough"] },
    { emoji: "🧺", name: "Gather", keywords: ["gather", "collect", "items", "organize"] },
    { emoji: "🗂️", name: "Categorize", keywords: ["categorize", "sort", "group", "organize"] },
    { emoji: "📋", name: "Track", keywords: ["track", "monitor", "list", "progress"] },
    { emoji: "🔧", name: "Fix", keywords: ["fix", "repair", "maintain", "tools"] },
    { emoji: "🛠️", name: "Maintain", keywords: ["maintain", "upkeep", "care", "tools"] },
    { emoji: "🐹", name: "Guinea Pig", keywords: ["guinea pig", "pet", "cage", "animal", "clean", "hay", "water"] },
  ];

  const filteredIcons = iconOptions.filter(icon => {
    if (!iconSearch) return true;
    const searchLower = iconSearch.toLowerCase();
    return icon.name.toLowerCase().includes(searchLower) ||
           icon.keywords.some(keyword => keyword.toLowerCase().includes(searchLower));
  });

  const handleIconSelect = (emoji) => {
    // Create a synthetic event to update formData
    const syntheticEvent = {
      target: {
        name: 'icon',
        value: emoji
      }
    };
    handleFormChange(syntheticEvent);
    setIconSearch("");
    setShowIconResults(false);
  };

  const handleIconInputFocus = () => {
    setShowIconResults(true);
  };

  const handleIconInputChange = (e) => {
    setIconSearch(e.target.value);
    setShowIconResults(true);
  };

  const todayString = new Date().toISOString().split('T')[0];

  // Close icon results when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (iconInputRef.current && !iconInputRef.current.contains(event.target)) {
        setShowIconResults(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="sectionCard">
      <div className="addTaskFloating">
        <button
          type="button"
          onClick={() => setShowForm((prev) => !prev)}
          className="floatingButton"
          title={showForm ? "Close form" : "Add task"}
        >
          {showForm ? "✕" : "+"}
        </button>
      </div>

      {showForm && (
        <>
          <div className="formHeader">
            <h2 className="sectionTitle">Add Environmental Task</h2>
            <button
              type="submit"
              form="environmental-task-form"
              className="primaryButton"
            >
              {editingTaskId ? "Save Changes" : "Add Task"}
            </button>
          </div>

          <form
            id="environmental-task-form"
            onSubmit={addTask}
            className="formLayout"
          >
            <div className="leftColumn">
              <input
                name="title"
                value={formData.title}
                onChange={handleFormChange}
                placeholder="Title"
                className="input"
              />

              <div className="iconSearchContainer" ref={iconInputRef}>
                <input
                  type="text"
                  value={iconSearch}
                  onChange={handleIconInputChange}
                  onFocus={handleIconInputFocus}
                  placeholder="Search for an icon..."
                  className="iconSearchInput"
                />
                {formData.icon && (
                  <div className="selectedIconDisplay">
                    <span className="selectedIconEmoji">{formData.icon}</span>
                    <span className="selectedIconText">Selected</span>
                  </div>
                )}
                {showIconResults && (
                  <div className="iconResultsContainer">
                    {filteredIcons.slice(0, 20).map((icon, index) => (
                      <div
                        key={index}
                        onClick={() => handleIconSelect(icon.emoji)}
                        className="iconResultItem"
                        title={icon.name}
                      >
                        <span className="iconResultEmoji">{icon.emoji}</span>
                        <span className="iconResultText">{icon.name}</span>
                        <span className="iconResultKeywords">{icon.keywords.join(", ")}</span>
                      </div>
                    ))}
                    {filteredIcons.length === 0 && (
                      <div className="iconResultItem">
                        <span className="iconResultText">No icons found</span>
                      </div>
                    )}
                  </div>
                )}
              </div>

              <select
                name="room"
                value={formData.room}
                onChange={handleFormChange}
                className="input"
              >
                <option value="">Room</option>
                <option value="Mama's Room">Mama's Room</option>
                <option value="Girls' Bathroom">Girls' Bathroom</option>
                <option value="Charlotte's Room">Charlotte's Room</option>
                <option value="Jam's Room">Jam's Room</option>
                <option value="Kitchen">Kitchen</option>
                <option value="Hallway">Hallway</option>
                <option value="Common Rooms">Common Rooms</option>
                <option value="Car">Car</option>
              </select>

              <select
                name="assignedTo"
                value={formData.assignedTo}
                onChange={handleFormChange}
                className="input"
              >
                <option value="">Assigned To</option>
                <option value="Mama">Mama</option>
                <option value="Jam">Jam</option>
                <option value="Charlotte">Charlotte</option>
                <option value="Sahil">Sahil</option>
              </select>

              <select
                name="frequency"
                value={formData.frequency}
                onChange={handleFormChange}
                className="input"
              >
                <option value="">Frequency</option>
                <option value="2x Daily">2x Daily</option>
                <option value="Daily">Daily</option>
                <option value="Weekly">Weekly</option>
                <option value="3x Weekly">3x Weekly</option>
                <option value="Monthly">Monthly</option>
                <option value="2x Monthly">2x Monthly</option>
                <option value="One Time">One Time</option>
              </select>

              <select
                name="duration"
                value={formData.duration}
                onChange={handleFormChange}
                className="input"
              >
                <option value="">Duration</option>
                <option value="5 minutes">5 minutes</option>
                <option value="10 minutes">10 minutes</option>
                <option value="15 minutes">15 minutes</option>
                <option value="20 minutes">20 minutes</option>
                <option value="25 minutes">25 minutes</option>
                <option value="30 minutes">30 minutes</option>
                <option value="45 minutes">45 minutes</option>
                <option value="1 hour">1 hour</option>
                <option value="2 hours">2 hours</option>
                <option value="3 hours">3 hours</option>
                <option value="4 hours">4 hours</option>
              </select>

              <div className="dateField">
                <label className="dateFieldLabel">
                  <input
                    type="checkbox"
                    name="markedCompleteToday"
                    checked={formData.markedCompleteToday || false}
                    onChange={handleFormChange}
                    className="checkboxInput"
                  />
                  Mark as complete today
                </label>
              </div>

              <select
                name="status"
                value={formData.status}
                onChange={handleFormChange}
                className="input"
              >
                <option value="not started">Not Started</option>
                <option value="in progress">In Progress</option>
                <option value="completed">Completed</option>
              </select>
            </div>

            <div className="rightColumn">
              <textarea
                name="notes"
                value={formData.notes}
                onChange={handleFormChange}
                placeholder="Notes"
                className="textarea"
              />

              <textarea
                name="supplies"
                value={formData.supplies}
                onChange={handleFormChange}
                placeholder={`Supplies (one per line)
Example:
Paper towels
Spray bottle
Trash bag`}
                className="textarea"
              />

              <div className="directionsContainer">
                <label className="directionsLabel">Directions:</label>
                <ul className="directionsList">
                  {formData.directions.map((direction, index) => (
                    <li key={index} className="directionItem">
                      <label className="directionComplete">
                        <input
                          type="checkbox"
                          checked={direction.completed}
                          onChange={(e) => {
                            const newDirections = [...formData.directions];
                            newDirections[index] = {
                              ...newDirections[index],
                              completed: e.target.checked,
                            };
                            handleFormChange({ target: { name: 'directions', value: newDirections } });
                          }}
                        />
                        ✓
                      </label>
                      <input
                        type="text"
                        value={direction.text}
                        onChange={(e) => {
                          const newDirections = [...formData.directions];
                          newDirections[index] = {
                            ...newDirections[index],
                            text: e.target.value,
                          };
                          handleFormChange({ target: { name: 'directions', value: newDirections } });
                        }}
                        placeholder="Enter direction"
                        className="directionInput"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const newDirections = formData.directions.filter((_, i) => i !== index);
                          handleFormChange({ target: { name: 'directions', value: newDirections } });
                        }}
                        className="deleteDirection"
                      >
                        🗑️
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (index > 0) {
                            const newDirections = [...formData.directions];
                            [newDirections[index - 1], newDirections[index]] = [newDirections[index], newDirections[index - 1]];
                            handleFormChange({ target: { name: 'directions', value: newDirections } });
                          }
                        }}
                        className="reorderDirection"
                        disabled={index === 0}
                      >
                        ↑
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (index < formData.directions.length - 1) {
                            const newDirections = [...formData.directions];
                            [newDirections[index], newDirections[index + 1]] = [newDirections[index + 1], newDirections[index]];
                            handleFormChange({ target: { name: 'directions', value: newDirections } });
                          }
                        }}
                        className="reorderDirection"
                        disabled={index === formData.directions.length - 1}
                      >
                        ↓
                      </button>
                    </li>
                  ))}
                </ul>
                <button
                  type="button"
                  onClick={() => {
                    const newDirections = [...formData.directions, { text: "", completed: false }];
                    handleFormChange({ target: { name: 'directions', value: newDirections } });
                  }}
                  className="addDirection"
                >
                  ➕ Add Direction
                </button>
              </div>
            </div>
          </form>
        </>
      )}
    </div>
  );
}