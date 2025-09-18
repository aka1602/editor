/**
 * Editor Operations Interface
 * Interface Segregation Principle - focused interface for editing operations
 */
class IEditorOperations {
    /**
     * Insert text at position
     */
    insertText(position, text) {
        throw new Error('Method must be implemented');
    }

    /**
     * Delete text at position
     */
    deleteText(position, length) {
        throw new Error('Method must be implemented');
    }

    /**
     * Replace text in range
     */
    replaceText(startPosition, endPosition, newText) {
        throw new Error('Method must be implemented');
    }

    /**
     * Get text content
     */
    getContent() {
        throw new Error('Method must be implemented');
    }

    /**
     * Set text content
     */
    setContent(content) {
        throw new Error('Method must be implemented');
    }
}

export default IEditorOperations;
