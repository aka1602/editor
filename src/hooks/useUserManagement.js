import { useState, useCallback } from 'react';

const useUserManagement = () => {
    const getInitialUser = () => {
        try {
            return localStorage.getItem("collaborative-editor-user") || "user1";
        } catch {
            return "user1";
        }
    };

    const [currentUser, setCurrentUser] = useState(getInitialUser);
    const [userSwitchNotification, setUserSwitchNotification] = useState(null);

    const userNames = {
        user1: "User 1 (Blue)",
        user2: "User 2 (Red)",
        user3: "User 3 (Green)",
        user4: "User 4 (Purple)",
    };

    const handleUserChange = useCallback((newUserId) => {
        if (newUserId === currentUser) return;

        setCurrentUser(newUserId);
        localStorage.setItem("collaborative-editor-user", newUserId);

        setUserSwitchNotification(
            `Switched to ${userNames[newUserId] || newUserId}`
        );
        setTimeout(() => setUserSwitchNotification(null), 3000);
    }, [currentUser, userNames]);

    const clearNotification = useCallback(() => {
        setUserSwitchNotification(null);
    }, []);

    return {
        currentUser,
        userSwitchNotification,
        handleUserChange,
        clearNotification,
    };
};

export default useUserManagement;
