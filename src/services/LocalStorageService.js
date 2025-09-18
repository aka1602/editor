import IStorageService from '../interfaces/IStorageService.js';

class LocalStorageService extends IStorageService {
    async save(key, data) {
        try {
            const serialized = JSON.stringify(data);
            localStorage.setItem(key, serialized);
            return true;
        } catch (error) {
            console.warn(`Failed to save to localStorage: ${error.message}`);
            return false;
        }
    }

    async load(key, fallback = null) {
        try {
            const item = localStorage.getItem(key);
            if (item !== null) {
                return JSON.parse(item);
            }
        } catch (error) {
            console.warn(`Failed to load from localStorage: ${error.message}`);
        }
        return fallback;
    }

    async remove(key) {
        try {
            localStorage.removeItem(key);
            return true;
        } catch (error) {
            console.warn(`Failed to remove from localStorage: ${error.message}`);
            return false;
        }
    }

    async exists(key) {
        try {
            return localStorage.getItem(key) !== null;
        } catch (error) {
            console.warn(`Failed to check localStorage: ${error.message}`);
            return false;
        }
    }

    async clear() {
        try {
            localStorage.clear();
            return true;
        } catch (error) {
            console.warn(`Failed to clear localStorage: ${error.message}`);
            return false;
        }
    }

    async getAllKeys() {
        try {
            return Object.keys(localStorage);
        } catch (error) {
            console.warn(`Failed to get localStorage keys: ${error.message}`);
            return [];
        }
    }
}

export default LocalStorageService;
