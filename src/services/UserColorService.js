class UserColorService {
    constructor() {
        this.colors = {
            user1: '#3B82F6', // Blue
            user2: '#EF4444', // Red
            user3: '#10B981', // Green  
            user4: '#8B5CF6'  // Purple
        };

        this.userNames = {
            user1: 'User 1 (Blue)',
            user2: 'User 2 (Red)',
            user3: 'User 3 (Green)',
            user4: 'User 4 (Purple)'
        };
    }

    getUserColor(userId) {
        return this.colors[userId] || '#6B7280';
    }

    getUserName(userId) {
        return this.userNames[userId] || userId;
    }

    getAllUsers() {
        return Object.keys(this.colors).map(userId => ({
            id: userId,
            name: this.getUserName(userId),
            color: this.getUserColor(userId)
        }));
    }

    getUserCursorClass(userId) {
        return `user-cursor-${userId.replace('user', '')}`;
    }

    getUserSelectionClass(userId) {
        return `user-selection-${userId.replace('user', '')}`;
    }

    addUserColor(userId, color, name) {
        this.colors[userId] = color;
        this.userNames[userId] = name;
    }

    removeUserColor(userId) {
        delete this.colors[userId];
        delete this.userNames[userId];
    }
}

export default UserColorService;
