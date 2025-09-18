import { useCallback, useEffect } from 'react';
import useEditorOperations from './useEditorOperations.js';
import useEditorHistory from './useEditorHistory.js';
import useEditorCursor from './useEditorCursor.js';
import PersistenceService from '../services/PersistenceService.js';

const useEditor = (initialContent = '', userId) => {
    const persistenceService = new PersistenceService();
    const initialPersistedContent = persistenceService.loadContent(initialContent);

    const operations = useEditorOperations(initialPersistedContent, userId, persistenceService);
    const history = useEditorHistory(initialPersistedContent);
    const cursor = useEditorCursor();

    const applyOperation = useCallback((operation) => {
        operations.applyOperation(operation);
    }, [operations]);

    const insertText = useCallback((position, text) => {
        const operation = operations.insertText(position, text);
        history.addToHistory(operations.content);
        return operation;
    }, [operations, history]);

    const deleteText = useCallback((position, length) => {
        const operation = operations.deleteText(position, length);
        history.addToHistory(operations.content);
        return operation;
    }, [operations, history]);

    const handleInput = useCallback((event) => {
        if (cursor.isComposingRef.current) return;

        const operation = operations.handleInput(event);
        if (operation) {
            history.addToHistory(operations.content);
            return operation;
        }
        return null;
    }, [operations, history, cursor]);

    const undo = useCallback(() => {
        const previousContent = history.undo();
        if (previousContent !== null) {
            operations.setContent(previousContent);
            if (cursor.editorRef.current) {
                cursor.editorRef.current.textContent = previousContent;
            }
        }
    }, [history, operations, cursor]);

    const redo = useCallback(() => {
        const nextContent = history.redo();
        if (nextContent !== null) {
            operations.setContent(nextContent);
            if (cursor.editorRef.current) {
                cursor.editorRef.current.textContent = nextContent;
            }
        }
    }, [history, operations, cursor]);

    useEffect(() => {
        if (operations.content !== history.getCurrentState()) {
            history.addToHistory(operations.content);
        }
    }, [operations.content, history]);

    useEffect(() => {
        cursor.updateCursorPosition();
    }, [operations.content, cursor]);

    return {
        content: operations.content,
        applyOperation,
        insertText,
        deleteText,
        handleInput,
        getStats: operations.getStats,

        cursorPosition: cursor.cursorPosition,
        selection: cursor.selection,
        editorRef: cursor.editorRef,
        updateCursorPosition: cursor.updateCursorPosition,
        setCursorPositionInDOM: cursor.setCursorPositionInDOM,
        handleCompositionStart: cursor.handleCompositionStart,
        handleCompositionEnd: cursor.handleCompositionEnd,

        undo,
        redo,
        canUndo: history.canUndo,
        canRedo: history.canRedo
    };
};

export default useEditor;
