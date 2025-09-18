import React from "react";

const StatusIndicator = ({ status, className = "" }) => {
  const statusConfig = {
    online: {
      color: "bg-green-500",
      text: "Online",
      dot: true,
    },
    offline: {
      color: "bg-red-500",
      text: "Offline",
      dot: true,
    },
    connecting: {
      color: "bg-yellow-500",
      text: "Connecting...",
      dot: true,
    },
  };

  const config = statusConfig[status] || statusConfig.offline;

  return (
    <div className={`flex items-center space-x-2 ${className}`}>
      {config.dot && (
        <div className={`w-2 h-2 rounded-full ${config.color}`}></div>
      )}
      <span className="text-sm font-medium text-gray-700">{config.text}</span>
    </div>
  );
};

export default StatusIndicator;
