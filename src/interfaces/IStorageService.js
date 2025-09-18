/**
 * Storage Service Interface
 * Dependency Inversion Principle - depend on abstractions, not concretions
 */
class IStorageService {
    /**
     * Save data
     * @param {string} key 
     * @param {any} data 
     * @returns {Promise<boolean>}
     */
    async save(key, data) {
        throw new Error('Method must be implemented');
    }

    /**
     * Load data
     * @param {string} key 
     * @param {any} fallback 
     * @returns {Promise<any>}
     */
    async load(key, fallback = null) {
        throw new Error('Method must be implemented');
    }

    /**
     * Remove data
     * @param {string} key 
     * @returns {Promise<boolean>}
     */
    async remove(key) {
        throw new Error('Method must be implemented');
    }

    /**
     * Check if key exists
     * @param {string} key 
     * @returns {Promise<boolean>}
     */
    async exists(key) {
        throw new Error('Method must be implemented');
    }
}

export default IStorageService;
