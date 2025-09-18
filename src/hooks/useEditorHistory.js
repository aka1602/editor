import { useState, useCallback } from 'react';

const useEditorHistory = (initialContent = '', maxHistorySize = 50) => {
    const [history, setHistory] = useState([initialContent]);
    const [historyIndex, setHistoryIndex] = useState(0);

    const addToHistory = useCallback((state) => {
        setHistory(prev => {
            const newHistory = prev.slice(0, historyIndex + 1);
            newHistory.push(state);
            return newHistory.slice(-maxHistorySize);
        });
        setHistoryIndex(prev => Math.min(prev + 1, maxHistorySize - 1));
    }, [historyIndex, maxHistorySize]);

    const undo = useCallback(() => {
        if (historyIndex > 0) {
            const newIndex = historyIndex - 1;
            setHistoryIndex(newIndex);
            return history[newIndex];
        }
        return null;
    }, [history, historyIndex]);

    const redo = useCallback(() => {
        if (historyIndex < history.length - 1) {
            const newIndex = historyIndex + 1;
            setHistoryIndex(newIndex);
            return history[newIndex];
        }
        return null;
    }, [history, historyIndex]);

    const canUndo = historyIndex > 0;

    const canRedo = historyIndex < history.length - 1;

    const clearHistory = useCallback(() => {
        setHistory([]);
        setHistoryIndex(0);
    }, []);

    const resetHistory = useCallback((content) => {
        setHistory([content]);
        setHistoryIndex(0);
    }, []);

    const getCurrentState = () => {
        return history[historyIndex];
    };

    const getHistoryInfo = () => {
        return {
            length: history.length,
            index: historyIndex,
            canUndo,
            canRedo
        };
    };

    return {
        addToHistory,
        undo,
        redo,
        canUndo,
        canRedo,
        clearHistory,
        resetHistory,
        getCurrentState,
        getHistoryInfo
    };
};

export default useEditorHistory;
