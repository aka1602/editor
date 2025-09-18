class CursorTransformService {
    static transformCursorPosition(position, operation) {
        if (operation.type === 'insert') {
            if (operation.position <= position) {
                return position + operation.content.length;
            }
        } else if (operation.type === 'delete') {
            if (operation.position < position) {
                return Math.max(operation.position, position - operation.length);
            }
        }
        return position;
    }

    static transformSelection(selection, operation) {
        if (!selection) return null;

        return {
            start: this.transformCursorPosition(selection.start, operation),
            end: this.transformCursorPosition(selection.end, operation)
        };
    }

    static transformCursors(cursors, operation) {
        const transformedCursors = new Map();

        for (const [userId, cursor] of cursors) {
            const transformedPosition = this.transformCursorPosition(cursor.position, operation);
            const transformedSelection = this.transformSelection(cursor.selection, operation);

            transformedCursors.set(userId, {
                position: transformedPosition,
                selection: transformedSelection
            });
        }

        return transformedCursors;
    }

    static isCursorAffected(cursorPosition, operation) {
        if (operation.type === 'insert') {
            return operation.position <= cursorPosition;
        } else if (operation.type === 'delete') {
            return operation.position < cursorPosition &&
                cursorPosition <= operation.position + operation.length;
        }
        return false;
    }

    static getCursorOffset(operation) {
        if (operation.type === 'insert') {
            return operation.content.length;
        } else if (operation.type === 'delete') {
            return -operation.length;
        }
        return 0;
    }
}

export default CursorTransformService;
