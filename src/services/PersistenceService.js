/**
 * Persistence service following Single Responsibility Principle
 * Only responsible for saving/loading document state
 */
class PersistenceService {
    constructor(storageKey = 'collaborative-editor-content') {
        this.storageKey = storageKey;
    }

    /**
     * Save content to localStorage
     */
    saveContent(content) {
        try {
            const data = {
                content,
                timestamp: Date.now()
            };
            localStorage.setItem(this.storageKey, JSON.stringify(data));
            return true;
        } catch (error) {
            console.warn('Failed to persist content:', error);
            return false;
        }
    }

    /**
     * Load content from localStorage
     */
    loadContent(fallback = '') {
        try {
            const saved = localStorage.getItem(this.storageKey);
            if (saved) {
                const data = JSON.parse(saved);
                return data.content;
            }
        } catch (error) {
            console.warn('Failed to load content:', error);
        }
        return fallback;
    }

    /**
     * Clear stored content
     */
    clearContent() {
        try {
            localStorage.removeItem(this.storageKey);
            return true;
        } catch (error) {
            console.warn('Failed to clear content:', error);
            return false;
        }
    }

    /**
     * Get content metadata
     */
    getContentMetadata() {
        try {
            const saved = localStorage.getItem(this.storageKey);
            if (saved) {
                const data = JSON.parse(saved);
                return {
                    timestamp: data.timestamp,
                    size: data.content.length
                };
            }
        } catch (error) {
            console.warn('Failed to get content metadata:', error);
        }
        return null;
    }
}

export default PersistenceService;
