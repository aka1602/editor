import { useState, useCallback, useRef } from 'react';
import FormattingService from '../services/FormattingService.js';

const useFormatting = () => {
    const [activeFormats, setActiveFormats] = useState([]);
    const formattingService = useRef(new FormattingService()).current;

    const updateActiveFormats = useCallback(() => {
        const selection = window.getSelection();
        if (selection && selection.rangeCount > 0) {
            const formats = formattingService.getActiveFormats(selection);
            setActiveFormats(formats);
        } else {
            setActiveFormats([]);
        }
    }, [formattingService]);

    const applyFormat = useCallback((formatType) => {
        const selection = window.getSelection();
        if (selection && selection.rangeCount > 0) {
            const success = formattingService.toggleFormat(formatType, selection);
            if (success) {
                updateActiveFormats();
                return true;
            }
        }
        return false;
    }, [formattingService, updateActiveFormats]);

    const hasFormat = useCallback((formatType) => {
        return activeFormats.includes(formatType);
    }, [activeFormats]);

    return {
        activeFormats,
        applyFormat,
        hasFormat,
        updateActiveFormats
    };
};

export default useFormatting;
