import React, { useState, useCallback, useEffect } from "react";
import useEditor from "../../hooks/useEditor.js";
import useCollaboration from "../../hooks/useCollaboration.js";
import useFormatting from "../../hooks/useFormatting.js";
import useUserManagement from "../../hooks/useUserManagement.js";
import EditorControls from "../../components/molecules/EditorControls.jsx";
import StatusBar from "../../components/molecules/StatusBar.jsx";
import TextEditor from "../../components/organisms/TextEditor.jsx";
import Notification from "../../components/atoms/Notification.jsx";

const CollaborativeEditor = () => {
  const [lastSync, setLastSync] = useState(null);
  const userManagement = useUserManagement();

  function handleRemoteCursorUpdate(data) {
    setLastSync(Date.now());
  }

  const editor = useEditor("", userManagement.currentUser);

  const collaboration = useCollaboration(
    userManagement.currentUser,
    editor.applyOperation,
    handleRemoteCursorUpdate
  );

  const formatting = useFormatting();

  useEffect(() => {
    const handleVisibilityChange = () => {
      if (!document.hidden) {
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () =>
      document.removeEventListener("visibilitychange", handleVisibilityChange);
  }, []);

  const handleEditorInput = useCallback(
    (event) => {
      const operation = editor.handleInput(event);
      if (operation) {
        collaboration.sendOperation(operation);
        setLastSync(Date.now());
      }
    },
    [editor, collaboration]
  );

  const handleCursorChange = useCallback(() => {
    editor.updateCursorPosition();
    collaboration.sendCursorPosition(editor.cursorPosition, editor.selection);
    formatting.updateActiveFormats();
  }, [editor, collaboration, formatting]);

  const handleUndo = useCallback(() => {
    editor.undo();
    collaboration.sendCursorPosition(editor.cursorPosition, editor.selection);
  }, [editor, collaboration]);

  const handleRedo = useCallback(() => {
    editor.redo();
    collaboration.sendCursorPosition(editor.cursorPosition, editor.selection);
  }, [editor, collaboration]);

  const handleFormat = useCallback(
    (formatType) => {
      formatting.applyFormat(formatType);
    },
    [formatting]
  );

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.ctrlKey || event.metaKey) {
        switch (event.key) {
          case "z":
            if (event.shiftKey) {
              event.preventDefault();
              handleRedo();
            } else {
              event.preventDefault();
              handleUndo();
            }
            break;
          case "y":
            event.preventDefault();
            handleRedo();
            break;
          case "b":
            event.preventDefault();
            handleFormat("bold");
            break;
          case "i":
            event.preventDefault();
            handleFormat("italic");
            break;
          case "u":
            event.preventDefault();
            handleFormat("underline");
            break;
        }
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [handleUndo, handleRedo, handleFormat]);

  const stats = editor.getStats();

  return (
    <div className="flex flex-col h-full bg-white">
      <EditorControls
        currentUser={userManagement.currentUser}
        onUserChange={userManagement.handleUserChange}
        connectionStatus={collaboration.connectionStatus}
        activeUsers={collaboration.activeUsers}
        onUndo={handleUndo}
        onRedo={handleRedo}
        canUndo={editor.canUndo}
        canRedo={editor.canRedo}
        onFormat={handleFormat}
        activeFormats={formatting.activeFormats}
      />

      <div className="flex-1 overflow-hidden">
        <div className="h-full p-4">
          <div className="h-full bg-white border border-gray-200 rounded-lg shadow-sm">
            <TextEditor
              content={editor.content}
              onInput={handleEditorInput}
              onCursorChange={handleCursorChange}
              onCompositionStart={editor.handleCompositionStart}
              onCompositionEnd={editor.handleCompositionEnd}
              editorRef={editor.editorRef}
              remoteCursors={collaboration.remoteCursors}
              getUserColor={collaboration.getUserColor}
              className="w-full h-full p-4 focus:outline-none"
            />
          </div>
        </div>
      </div>

      <StatusBar
        stats={stats}
        lastSync={lastSync}
        connectionStatus={collaboration.connectionStatus}
      />

      {!collaboration.isConnected() && (
        <div className="bg-yellow-50 border-t border-yellow-200 p-2">
          <div className="flex items-center justify-between">
            <span className="text-sm text-yellow-800">
              You're working offline. Changes will sync when connection is
              restored.
            </span>
            <button
              onClick={collaboration.reconnect}
              className="text-sm text-yellow-800 underline hover:text-yellow-900"
            >
              Try reconnecting
            </button>
          </div>
        </div>
      )}

      {collaboration.activeUsers.length === 0 && (
        <div className="bg-blue-50 border-t border-blue-200 p-3">
          <div className="text-sm text-blue-800">
            <strong>
              🧪 Testing Multi-User Collaboration & Conflict Resolution:
            </strong>
            <ol className="mt-1 ml-4 list-decimal space-y-1">
              <li>Open this app in multiple browser tabs/windows</li>
              <li>
                <strong>Switch users seamlessly:</strong> Select different users
                from dropdown (no page reload!)
              </li>
              <li>Start typing in different tabs to see real-time sync</li>
              <li>Watch cursors and selections appear in different colors</li>
              <li>
                <strong>Test conflict resolution:</strong> Type at the same
                position simultaneously
              </li>
              <li>Try overlapping text selections and deletions</li>
              <li>Test undo/redo and formatting features</li>
            </ol>
            <div className="mt-2 p-2 bg-blue-100 rounded text-xs">
              <strong>Conflict Resolution Features:</strong> INSERT at same
              position (deterministic ordering by user ID), DELETE overlaps
              (merged intelligently), INSERT within DELETE range (positioned
              safely)
            </div>
          </div>
        </div>
      )}

      <Notification
        message={userManagement.userSwitchNotification}
        type="success"
        onClose={userManagement.clearNotification}
      />
    </div>
  );
};

export default CollaborativeEditor;
