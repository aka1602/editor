import { useState, useEffect, useCallback, useRef } from 'react';
import CollaborationService from '../services/CollaborationService.js';
import OperationalTransform from '../services/OperationalTransform.js';
import CursorTransformService from '../services/CursorTransformService.js';
import UserColorService from '../services/UserColorService.js';
import { CONNECTION_STATUS } from '../types/index.js';

const useCollaboration = (userId, onOperation, onCursorUpdate) => {
    const [connectionStatus, setConnectionStatus] = useState(CONNECTION_STATUS.OFFLINE);
    const [activeUsers, setActiveUsers] = useState([]);
    const [remoteCursors, setRemoteCursors] = useState(new Map());
    const collaborationServiceRef = useRef(null);
    const localOperationsRef = useRef([]);
    const onOperationRef = useRef(onOperation);
    const onCursorUpdateRef = useRef(onCursorUpdate);
    const currentUserIdRef = useRef(userId);

    const userColorService = useRef(new UserColorService()).current;

    useEffect(() => {
        onOperationRef.current = onOperation;
    }, [onOperation]);

    useEffect(() => {
        onCursorUpdateRef.current = onCursorUpdate;
    }, [onCursorUpdate]);

    useEffect(() => {
        currentUserIdRef.current = userId;
    }, [userId]);

    const handleRemoteOperation = useCallback((data) => {
        const { operation, userId: remoteUserId } = data;

        let transformedOperation = operation;
        for (const localOp of localOperationsRef.current) {
            const [transformed] = OperationalTransform.transform(transformedOperation, localOp);
            transformedOperation = transformed;
        }

        if (onOperationRef.current) {
            onOperationRef.current(transformedOperation);
        }

        updateCursorPositionsAfterOperation(transformedOperation);
    }, []);

    const handleRemoteCursorUpdate = useCallback((data) => {
        const { position, selection, userId: remoteUserId } = data;

        if (remoteUserId === currentUserIdRef.current) {
            return;
        }

        setRemoteCursors(prev => {
            const newCursors = new Map(prev);
            newCursors.set(remoteUserId, { position, selection });
            return newCursors;
        });

        if (onCursorUpdateRef.current) {
            onCursorUpdateRef.current({ userId: remoteUserId, position, selection });
        }
    }, []);

    const handleUserJoin = useCallback((data) => {
        setActiveUsers(prev => {
            if (!prev.includes(data.userId)) {
                return [...prev, data.userId];
            }
            return prev;
        });
    }, []);

    const handleUserLeave = useCallback((data) => {
        setActiveUsers(prev => prev.filter(id => id !== data.userId));
        setRemoteCursors(prev => {
            const newCursors = new Map(prev);
            newCursors.delete(data.userId);
            return newCursors;
        });
    }, []);

    const handleConnectionStatusChange = useCallback((data) => {
        setConnectionStatus(data.status);
    }, []);

    const sendOperation = useCallback((operation) => {
        if (collaborationServiceRef.current) {
            localOperationsRef.current.push(operation);
            collaborationServiceRef.current.sendOperation(operation);
            if (localOperationsRef.current.length > 10) {
                localOperationsRef.current = localOperationsRef.current.slice(-10);
            }
        }
    }, []);

    const sendCursorPosition = useCallback((position, selection = null) => {
        if (collaborationServiceRef.current) {
            collaborationServiceRef.current.sendCursorPosition(position, selection);
        }
    }, []);

    const updateCursorPositionsAfterOperation = useCallback((operation) => {
        setRemoteCursors(prev => {
            return CursorTransformService.transformCursors(prev, operation);
        });
    }, []);


    const getUserColor = useCallback((userId) => {
        return userColorService.getUserColor(userId);
    }, [userColorService]);

    const isConnected = useCallback(() => {
        return connectionStatus === CONNECTION_STATUS.ONLINE;
    }, [connectionStatus]);

    const getOtherActiveUsers = useCallback(() => {
        return activeUsers.filter(id => id !== currentUserIdRef.current);
    }, [activeUsers]);

    const reconnect = useCallback(() => {
        if (collaborationServiceRef.current) {
            collaborationServiceRef.current.reconnect();
        }
    }, []);

    useEffect(() => {
        const service = new CollaborationService();
        collaborationServiceRef.current = service;

        service.on('operation', handleRemoteOperation);
        service.on('cursorPosition', handleRemoteCursorUpdate);
        service.on('userJoin', handleUserJoin);
        service.on('userLeave', handleUserLeave);
        service.on('connectionStatusChange', handleConnectionStatusChange);

        service.initialize(currentUserIdRef.current);

        return () => {
            service.destroy();
        };
    }, []);

    useEffect(() => {
        if (collaborationServiceRef.current && collaborationServiceRef.current.userId !== userId) {
            setRemoteCursors(new Map());
            collaborationServiceRef.current.updateUserId(userId);
            currentUserIdRef.current = userId;
        }
    }, [userId]);

    return {
        connectionStatus,
        activeUsers: getOtherActiveUsers(),
        remoteCursors,
        sendOperation,
        sendCursorPosition,
        getUserColor,
        isConnected,
        reconnect
    };
};

export default useCollaboration;
