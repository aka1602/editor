import React from "react";
import Select from "../atoms/Select.jsx";
import StatusIndicator from "../atoms/StatusIndicator.jsx";
import UserAvatar from "../atoms/UserAvatar.jsx";

const UserControls = ({
  currentUser,
  onUserChange,
  connectionStatus,
  activeUsers = [],
}) => {
  const userOptions = [
    { value: "user1", label: "User 1 (Blue)" },
    { value: "user2", label: "User 2 (Red)" },
    { value: "user3", label: "User 3 (Green)" },
    { value: "user4", label: "User 4 (Purple)" },
  ];

  const handleUserChange = (event) => {
    onUserChange(event.target.value);
  };

  return (
    <div className="flex items-center space-x-6">
      <div className="flex items-center space-x-2">
        <label
          htmlFor="userSelect"
          className="text-sm font-medium text-gray-700"
        >
          User:
        </label>
        <Select
          id="userSelect"
          value={currentUser}
          onChange={handleUserChange}
          options={userOptions}
          className="w-40"
        />
      </div>

      <StatusIndicator status={connectionStatus} />

      <div className="flex items-center space-x-2">
        <span className="text-sm font-medium text-gray-700">Active Users:</span>
        <div className="flex space-x-1">
          {activeUsers.length > 0 ? (
            activeUsers.map((userId) => (
              <UserAvatar
                key={userId}
                userId={userId}
                userName={userOptions.find((u) => u.value === userId)?.label}
                isActive={true}
              />
            ))
          ) : (
            <span className="text-sm text-gray-500">None</span>
          )}
        </div>
      </div>
    </div>
  );
};

export default UserControls;
