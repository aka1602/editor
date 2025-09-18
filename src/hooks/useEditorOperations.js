import { useState, useCallback } from 'react';
import OperationalTransform from '../services/OperationalTransform.js';
import PersistenceService from '../services/PersistenceService.js';

const useEditorOperations = (initialContent = '', userId, persistenceService = null) => {
    const persistence = persistenceService || new PersistenceService();

    const [content, setContent] = useState(() => {
        return persistence.loadContent(initialContent);
    });

    const applyOperation = useCallback((operation) => {
        if (operation.userId !== userId && operation.type !== 'user_leave') {
            setContent(prevContent => {
                const newContent = OperationalTransform.applyOperation(prevContent, operation);
                persistence.saveContent(newContent);
                return newContent;
            });
        }
    }, [userId, persistence]);

    const insertText = useCallback((position, text) => {
        const operation = OperationalTransform.createInsertOperation(position, text, userId);
        const newContent = OperationalTransform.applyOperation(content, operation);
        setContent(newContent);
        persistence.saveContent(newContent);
        return operation;
    }, [content, userId, persistence]);

    const deleteText = useCallback((position, length) => {
        const operation = OperationalTransform.createDeleteOperation(position, length, userId);
        const newContent = OperationalTransform.applyOperation(content, operation);
        setContent(newContent);
        persistence.saveContent(newContent);
        return operation;
    }, [content, userId, persistence]);

    /**
     * Replace text in range
     */
    const replaceText = useCallback((startPosition, endPosition, newText) => {
        const deleteLength = endPosition - startPosition;
        const deleteOp = OperationalTransform.createDeleteOperation(startPosition, deleteLength, userId);
        const insertOp = OperationalTransform.createInsertOperation(startPosition, newText, userId);

        let newContent = OperationalTransform.applyOperation(content, deleteOp);
        newContent = OperationalTransform.applyOperation(newContent, insertOp);

        setContent(newContent);
        persistence.saveContent(newContent);

        return [deleteOp, insertOp];
    }, [content, userId, persistence]);

    const calculateOperation = useCallback((oldContent, newContent) => {
        if (oldContent === newContent) return null;

        if (newContent.length > oldContent.length) {
            const insertPosition = findInsertPosition(oldContent, newContent);
            const insertedText = newContent.slice(insertPosition, insertPosition + (newContent.length - oldContent.length));
            return OperationalTransform.createInsertOperation(insertPosition, insertedText, userId);
        } else {
            const deletePosition = findDeletePosition(oldContent, newContent);
            const deleteLength = oldContent.length - newContent.length;
            return OperationalTransform.createDeleteOperation(deletePosition, deleteLength, userId);
        }
    }, [userId]);

    const handleInput = useCallback((event) => {
        const target = event.target;
        const newContent = target.textContent || '';

        if (content === newContent) return null;

        const operation = calculateOperation(content, newContent);
        setContent(newContent);
        persistence.saveContent(newContent);

        return operation;
    }, [content, persistence, userId, calculateOperation]);

    const findInsertPosition = (oldContent, newContent) => {
        for (let i = 0; i < Math.min(oldContent.length, newContent.length); i++) {
            if (oldContent[i] !== newContent[i]) {
                return i;
            }
        }
        return oldContent.length;
    };

    const findDeletePosition = (oldContent, newContent) => {
        for (let i = 0; i < Math.min(oldContent.length, newContent.length); i++) {
            if (oldContent[i] !== newContent[i]) {
                return i;
            }
        }
        return newContent.length;
    };

    const getStats = useCallback(() => {
        const characterCount = content.length;
        const wordCount = content.trim() ? content.trim().split(/\s+/).length : 0;
        return { characterCount, wordCount };
    }, [content]);

    return {
        content,
        setContent,
        applyOperation,
        insertText,
        deleteText,
        replaceText,
        handleInput,
        getStats
    };
};

export default useEditorOperations;
