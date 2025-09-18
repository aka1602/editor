class FormattingService {
    constructor() {
        this.formatMap = {
            bold: { tag: 'strong', style: 'font-weight: bold' },
            italic: { tag: 'em', style: 'font-style: italic' },
            underline: { tag: 'u', style: 'text-decoration: underline' }
        };
    }

    applyFormat(formatType, selection) {
        if (!selection || selection.rangeCount === 0) return false;

        const range = selection.getRangeAt(0);
        if (range.collapsed) return false;

        const format = this.formatMap[formatType];
        if (!format) return false;

        try {
            const selectedText = range.extractContents();
            const wrapper = document.createElement(format.tag);
            wrapper.appendChild(selectedText);
            range.insertNode(wrapper);

            selection.removeAllRanges();
            const newRange = document.createRange();
            newRange.selectNodeContents(wrapper);
            selection.addRange(newRange);

            return true;
        } catch (error) {
            console.warn('Formatting failed:', error);
            return false;
        }
    }

    removeFormat(formatType, selection) {
        if (!selection || selection.rangeCount === 0) return false;

        const range = selection.getRangeAt(0);
        const format = this.formatMap[formatType];
        if (!format) return false;

        try {
            const ancestor = range.commonAncestorContainer;
            const elements = ancestor.querySelectorAll ?
                ancestor.querySelectorAll(format.tag) :
                [];

            for (const element of elements) {
                if (range.intersectsNode(element)) {
                    const parent = element.parentNode;
                    while (element.firstChild) {
                        parent.insertBefore(element.firstChild, element);
                    }
                    parent.removeChild(element);
                }
            }

            return true;
        } catch (error) {
            console.warn('Format removal failed:', error);
            return false;
        }
    }

    toggleFormat(formatType, selection) {
        if (!selection || selection.rangeCount === 0) return false;

        const range = selection.getRangeAt(0);
        const format = this.formatMap[formatType];
        if (!format) return false;

        const hasFormat = this.hasFormat(formatType, selection);

        if (hasFormat) {
            return this.removeFormat(formatType, selection);
        } else {
            return this.applyFormat(formatType, selection);
        }
    }

    hasFormat(formatType, selection) {
        if (!selection || selection.rangeCount === 0) return false;

        const range = selection.getRangeAt(0);
        const format = this.formatMap[formatType];
        if (!format) return false;

        let node = range.startContainer;
        while (node && node !== document.body) {
            if (node.nodeType === Node.ELEMENT_NODE &&
                node.tagName.toLowerCase() === format.tag.toLowerCase()) {
                return true;
            }
            node = node.parentNode;
        }

        return false;
    }

    getActiveFormats(selection) {
        const activeFormats = [];

        for (const [formatType] of Object.entries(this.formatMap)) {
            if (this.hasFormat(formatType, selection)) {
                activeFormats.push(formatType);
            }
        }

        return activeFormats;
    }
}

export default FormattingService;
