import { MESSAGE_TYPES, CONNECTION_STATUS } from '../types/index.js';
import OperationalTransform from './OperationalTransform.js';

class CollaborationService {
    constructor(channelName = 'collaborative-editor') {
        this.channelName = channelName;
        this.channel = null;
        this.userId = null;
        this.listeners = new Map();
        this.connectionStatus = CONNECTION_STATUS.OFFLINE;
        this.heartbeatInterval = null;
        this.activeUsers = new Set();
        this.pendingOperations = [];
        this.isOnline = navigator.onLine;

        this.setupEventListeners();
    }

    initialize(userId) {
        this.userId = userId;
        this.setupBroadcastChannel();
        this.startHeartbeat();
        this.notifyUserJoin();
        this.setConnectionStatus(CONNECTION_STATUS.ONLINE);
    }

    setupBroadcastChannel() {
        try {
            this.channel = new BroadcastChannel(this.channelName);
            this.channel.addEventListener('message', this.handleMessage.bind(this));
            this.setConnectionStatus(CONNECTION_STATUS.ONLINE);
        } catch (error) {
            console.error('Failed to create BroadcastChannel:', error);
            this.setConnectionStatus(CONNECTION_STATUS.OFFLINE);
        }
    }

    setupEventListeners() {
        window.addEventListener('online', () => {
            this.isOnline = true;
            this.reconnect();
        });

        window.addEventListener('offline', () => {
            this.isOnline = false;
            this.setConnectionStatus(CONNECTION_STATUS.OFFLINE);
        });

        document.addEventListener('visibilitychange', () => {
            if (!document.hidden && this.isOnline) {
                this.reconnect();
                this.notifyUserJoin();
            }
        });
    }

    handleMessage(event) {
        const { type, data, userId } = event.data;

        if (userId === this.userId) {
            return;
        }

        switch (type) {
            case MESSAGE_TYPES.OPERATION:
                this.handleOperation(data, userId);
                break;
            case MESSAGE_TYPES.CURSOR_POSITION:
                this.handleCursorPosition(data, userId);
                break;
            case MESSAGE_TYPES.USER_JOIN:
                this.handleUserJoin(userId);
                break;
            case MESSAGE_TYPES.USER_LEAVE:
                this.handleUserLeave(userId);
                break;
            case MESSAGE_TYPES.HEARTBEAT:
                this.handleHeartbeat(userId);
                break;
        }
    }

    sendOperation(operation) {
        if (!this.isConnected()) {
            this.pendingOperations.push(operation);
            return;
        }
        this.broadcast({
            type: MESSAGE_TYPES.OPERATION,
            data: operation,
            userId: this.userId
        });
    }

    sendCursorPosition(position, selection = null) {
        if (!this.isConnected()) return;

        const cursorData = { position, selection, timestamp: Date.now() };

        this.broadcast({
            type: MESSAGE_TYPES.CURSOR_POSITION,
            data: cursorData,
            userId: this.userId
        });
    }

    handleOperation(operation, userId) {
        this.emit('operation', { operation, userId });
    }

    handleCursorPosition(data, userId) {
        this.emit('cursorPosition', { ...data, userId });
    }

    handleUserJoin(userId) {
        this.activeUsers.add(userId);
        this.emit('userJoin', { userId });
    }

    handleUserLeave(userId) {
        this.activeUsers.delete(userId);
        this.emit('userLeave', { userId });
    }

    handleHeartbeat(userId) {
        this.activeUsers.add(userId);
    }

    notifyUserJoin() {
        if (this.userId) {
            this.broadcast({
                type: MESSAGE_TYPES.USER_JOIN,
                userId: this.userId
            });
        }
    }

    updateUserId(newUserId) {
        const oldUserId = this.userId;

        if (oldUserId) {
            this.broadcast({
                type: MESSAGE_TYPES.USER_LEAVE,
                userId: oldUserId
            });
        }

        this.userId = newUserId;
        this.notifyUserJoin();
    }

    notifyUserLeave() {
        this.broadcast({
            type: MESSAGE_TYPES.USER_LEAVE,
            userId: this.userId
        });
    }

    startHeartbeat() {
        this.heartbeatInterval = setInterval(() => {
            if (this.isConnected()) {
                this.broadcast({
                    type: MESSAGE_TYPES.HEARTBEAT,
                    userId: this.userId
                });
            }
        }, 5000);
    }

    broadcast(message) {
        if (this.channel && this.channel.readyState !== 'closed') {
            try {
                this.channel.postMessage(message);
            } catch (error) {
                if (error.name === 'InvalidStateError') {
                    this.setupBroadcastChannel();
                }
                this.setConnectionStatus(CONNECTION_STATUS.OFFLINE);
            }
        } else if (!this.channel || this.channel.readyState === 'closed') {
            this.setupBroadcastChannel();
        }
    }

    reconnect() {
        if (!this.isOnline) return;

        this.setConnectionStatus(CONNECTION_STATUS.CONNECTING);

        setTimeout(() => {
            if (this.channel) {
                this.setConnectionStatus(CONNECTION_STATUS.ONLINE);
                this.notifyUserJoin();
                this.syncPendingOperations();
            } else {
                this.setupBroadcastChannel();
            }
        }, 1000);
    }

    syncPendingOperations() {
        while (this.pendingOperations.length > 0) {
            const operation = this.pendingOperations.shift();
            this.sendOperation(operation);
        }
    }

    setConnectionStatus(status) {
        this.connectionStatus = status;
        this.emit('connectionStatusChange', { status });
    }

    isConnected() {
        const connected = this.connectionStatus === CONNECTION_STATUS.ONLINE && this.isOnline;
        if (this.lastConnectionStatus !== connected) {
            this.lastConnectionStatus = connected;
        }
        return connected;
    }

    getActiveUsers() {
        return Array.from(this.activeUsers);
    }

    on(event, callback) {
        if (!this.listeners.has(event)) {
            this.listeners.set(event, []);
        }
        this.listeners.get(event).push(callback);
    }

    off(event, callback) {
        if (this.listeners.has(event)) {
            const callbacks = this.listeners.get(event);
            const index = callbacks.indexOf(callback);
            if (index > -1) {
                callbacks.splice(index, 1);
            }
        }
    }

    emit(event, data) {
        if (this.listeners.has(event)) {
            this.listeners.get(event).forEach(callback => callback(data));
        }
    }

    destroy() {
        if (this.heartbeatInterval) {
            clearInterval(this.heartbeatInterval);
        }

        this.notifyUserLeave();

        if (this.channel) {
            this.channel.close();
        }

        this.listeners.clear();
        this.activeUsers.clear();
        this.pendingOperations = [];
    }
}

export default CollaborationService;
