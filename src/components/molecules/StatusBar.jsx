import React from "react";

const StatusBar = ({ stats, lastSync, connectionStatus }) => {
  const formatLastSync = (timestamp) => {
    if (!timestamp) return "Never";

    const now = new Date();
    const syncTime = new Date(timestamp);
    const diffInSeconds = Math.floor((now - syncTime) / 1000);

    if (diffInSeconds < 60) {
      return "Just now";
    } else if (diffInSeconds < 3600) {
      const minutes = Math.floor(diffInSeconds / 60);
      return `${minutes} minute${minutes > 1 ? "s" : ""} ago`;
    } else {
      return syncTime.toLocaleTimeString();
    }
  };

  return (
    <div className="flex items-center justify-between px-4 py-2 bg-gray-50 border-t border-gray-200 text-sm text-gray-600">
      <div className="flex items-center space-x-4">
        <span>
          Characters:{" "}
          <span className="font-medium">{stats.characterCount}</span>
        </span>
        <span>
          Words: <span className="font-medium">{stats.wordCount}</span>
        </span>
      </div>

      <div className="flex items-center space-x-4">
        <span>
          Last sync:{" "}
          <span className="font-medium">{formatLastSync(lastSync)}</span>
        </span>
        <div
          className={`w-2 h-2 rounded-full ${
            connectionStatus === "online"
              ? "bg-green-500"
              : connectionStatus === "connecting"
              ? "bg-yellow-500"
              : "bg-red-500"
          }`}
        />
      </div>
    </div>
  );
};

export default StatusBar;
