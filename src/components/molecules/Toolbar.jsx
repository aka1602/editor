import React from "react";
import Button from "../atoms/Button.jsx";

const Toolbar = ({
  onUndo,
  onRedo,
  canUndo,
  canRedo,
  onFormat,
  activeFormats = [],
}) => {
  const formatButtons = [
    { id: "bold", label: "B", title: "Bold" },
    { id: "italic", label: "I", title: "Italic" },
    { id: "underline", label: "U", title: "Underline" },
  ];

  const handleFormat = (formatType) => {
    if (onFormat) {
      onFormat(formatType);
    }
  };

  return (
    <div className="flex items-center space-x-2 p-3 bg-white border-b border-gray-200">
      <div className="flex items-center space-x-1">
        <Button
          onClick={onUndo}
          disabled={!canUndo}
          variant="ghost"
          size="sm"
          title="Undo (Ctrl+Z)"
        >
          ↶ Undo
        </Button>
        <Button
          onClick={onRedo}
          disabled={!canRedo}
          variant="ghost"
          size="sm"
          title="Redo (Ctrl+Y)"
        >
          ↷ Redo
        </Button>
      </div>

      <div className="w-px h-6 bg-gray-300" />

      <div className="flex items-center space-x-1">
        {formatButtons.map(({ id, label, title }) => (
          <Button
            key={id}
            onClick={() => handleFormat(id)}
            variant={activeFormats.includes(id) ? "primary" : "ghost"}
            size="sm"
            title={title}
            className="font-bold min-w-[32px]"
          >
            {label}
          </Button>
        ))}
      </div>
    </div>
  );
};

export default Toolbar;
