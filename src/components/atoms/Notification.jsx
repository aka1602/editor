import React from "react";

const Notification = ({ message, type = "success", onClose }) => {
  if (!message) return null;

  const typeStyles = {
    success: "from-green-500 to-blue-500",
    error: "from-red-500 to-pink-500",
    warning: "from-yellow-500 to-orange-500",
    info: "from-blue-500 to-purple-500",
  };

  return (
    <div
      className={`fixed top-4 right-4 bg-gradient-to-r ${typeStyles[type]} text-white px-6 py-3 rounded-lg shadow-xl z-50 transform transition-all duration-300 animate-pulse`}
    >
      <div className="flex items-center space-x-2">
        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
          <path
            fillRule="evenodd"
            d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
            clipRule="evenodd"
          />
        </svg>
        <span className="font-medium">{message}</span>
        {onClose && (
          <button
            onClick={onClose}
            className="ml-2 text-white hover:text-gray-200"
          >
            ×
          </button>
        )}
      </div>
    </div>
  );
};

export default Notification;
