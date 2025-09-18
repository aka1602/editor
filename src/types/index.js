// Operation types for Operational Transformation
export const OPERATION_TYPES = {
    INSERT: 'insert',
    DELETE: 'delete',
    RETAIN: 'retain'
};

// User types
export const USER_TYPES = {
    USER1: 'user1',
    USER2: 'user2',
    USER3: 'user3',
    USER4: 'user4'
};

// Connection status
export const CONNECTION_STATUS = {
    ONLINE: 'online',
    OFFLINE: 'offline',
    CONNECTING: 'connecting'
};

// Message types for collaboration
export const MESSAGE_TYPES = {
    OPERATION: 'operation',
    CURSOR_POSITION: 'cursor_position',
    USER_JOIN: 'user_join',
    USER_LEAVE: 'user_leave',
    HEARTBEAT: 'heartbeat'
};
