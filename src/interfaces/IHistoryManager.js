/**
 * History Manager Interface
 * Interface Segregation Principle - focused interface for history management
 */
class IHistoryManager {
    /**
     * Add state to history
     */
    addToHistory(state) {
        throw new Error('Method must be implemented');
    }

    /**
     * Undo last operation
     */
    undo() {
        throw new Error('Method must be implemented');
    }

    /**
     * Redo last undone operation
     */
    redo() {
        throw new Error('Method must be implemented');
    }

    /**
     * Check if undo is possible
     */
    canUndo() {
        throw new Error('Method must be implemented');
    }

    /**
     * Check if redo is possible
     */
    canRedo() {
        throw new Error('Method must be implemented');
    }

    /**
     * Clear history
     */
    clearHistory() {
        throw new Error('Method must be implemented');
    }

    /**
     * Get current history index
     */
    getCurrentIndex() {
        throw new Error('Method must be implemented');
    }

    /**
     * Get history length
     */
    getHistoryLength() {
        throw new Error('Method must be implemented');
    }
}

export default IHistoryManager;
