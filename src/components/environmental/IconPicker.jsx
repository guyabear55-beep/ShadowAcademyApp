//src/components/environmental/IconPicker.jsx
import React, { useEffect, useRef } from "react";
import { environmentalIcons } from "../../data/environmentalIcons";

export default function IconPicker({ selectedIcon, onIconSelect }) {
    const [iconSearch, setIconSearch] = React.useState("");
    const [showIconResults, setShowIconResults] = React.useState(false);
    const iconInputRef = useRef(null);

    const filteredIcons = environmentalIcons.filter((icon) => {
        if (!iconSearch) return true;

        const searchLower = iconSearch.toLowerCase();
        return (
            icon.name.toLowerCase().includes(searchLower) ||
            icon.keywords.some((keyword) => keyword.toLowerCase().includes(searchLower))
        );
    });

    useEffect(() => {
        function handleClickOutside(event) {
            if (iconInputRef.current && !iconInputRef.current.contains(event.target)) {
                setShowIconResults(false);
            }
        }

        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    return (
        <div className="icon-picker" ref={iconInputRef}>
            <button
                type="button"
                className="icon-picker__toggle"
                onClick={() => setShowIconResults((prev) => !prev)}
            >
                {selectedIcon ? selectedIcon.emoji : "Select an icon"}
            </button>

            {showIconResults && (
                <div className="icon-picker__dropdown">
                    <input
                        type="text"
                        value={iconSearch}
                        onChange={(event) => setIconSearch(event.target.value)}
                        placeholder="Search icons..."
                        className="icon-picker__search"
                    />

                    <div className="icon-picker__results">
                        {filteredIcons.map((icon) => (
                            <button
                                key={icon.name}
                                type="button"
                                className="icon-picker__item"
                                onClick={() => {
                                    onIconSelect(icon);
                                    setShowIconResults(false);
                                }}
                            >
                                <span className="icon-picker__emoji">{icon.emoji}</span>
                                <span className="icon-picker__name">{icon.name}</span>
                            </button>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}
