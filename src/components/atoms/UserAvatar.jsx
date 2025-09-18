import React from "react";

const UserAvatar = ({ userId, userName, isActive = false, className = "" }) => {
  const userColors = {
    user1: "bg-user-1",
    user2: "bg-user-2",
    user3: "bg-user-3",
    user4: "bg-user-4",
  };

  const color = userColors[userId] || "bg-gray-500";
  const initials = userName
    ? userName
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
    : userId.slice(-1).toUpperCase();

  return (
    <div className={`relative ${className}`}>
      <div
        className={`w-8 h-8 rounded-full ${color} flex items-center justify-center text-white text-xs font-medium`}
      >
        {initials}
      </div>
      {isActive && (
        <div className="absolute -bottom-1 -right-1 w-3 h-3 bg-green-500 border-2 border-white rounded-full"></div>
      )}
    </div>
  );
};

export default UserAvatar;
