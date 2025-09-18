import React from "react";
import UserControls from "./UserControls.jsx";
import Toolbar from "./Toolbar.jsx";

const EditorControls = ({
  currentUser,
  onUserChange,
  connectionStatus,
  activeUsers,
  onUndo,
  onRedo,
  canUndo,
  canRedo,
  onFormat,
  activeFormats,
}) => {
  return (
    <>
      <header className="flex items-center justify-between p-4 bg-white border-b border-gray-200">
        <div>
          <h1 className="text-xl font-bold text-gray-900">
            Collaborative Text Editor
          </h1>
          <p className="text-sm text-gray-500">
            Document auto-saves •{" "}
            {connectionStatus === "online"
              ? "Syncing in real-time"
              : "Working offline"}
          </p>
        </div>
        <UserControls
          currentUser={currentUser}
          onUserChange={onUserChange}
          connectionStatus={connectionStatus}
          activeUsers={activeUsers}
        />
      </header>

      <Toolbar
        onUndo={onUndo}
        onRedo={onRedo}
        canUndo={canUndo}
        canRedo={canRedo}
        onFormat={onFormat}
        activeFormats={activeFormats}
      />
    </>
  );
};

export default EditorControls;
