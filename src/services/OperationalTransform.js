import { OPERATION_TYPES } from '../types/index.js';

class OperationalTransform {
    static transform(op1, op2) {
        if (op1.type === OPERATION_TYPES.INSERT && op2.type === OPERATION_TYPES.INSERT) {
            if (op1.position === op2.position) {
                if (op1.userId < op2.userId) {
                    return [op1, { ...op2, position: op2.position + op1.content.length }];
                } else {
                    return [{ ...op1, position: op1.position + op2.content.length }, op2];
                }
            }
        }

        if (op1.type === OPERATION_TYPES.INSERT && op2.type === OPERATION_TYPES.DELETE) {
            if (op1.position >= op2.position && op1.position < op2.position + op2.length) {
                return [{ ...op1, position: op2.position }, op2];
            }
        }

        if (op2.type === OPERATION_TYPES.INSERT && op1.type === OPERATION_TYPES.DELETE) {
            if (op2.position >= op1.position && op2.position < op1.position + op1.length) {
                return [op1, { ...op2, position: op1.position }];
            }
        }

        if (op1.type === OPERATION_TYPES.DELETE && op2.type === OPERATION_TYPES.DELETE) {
            if (this.rangesOverlap(op1.position, op1.position + op1.length, op2.position, op2.position + op2.length)) {
                const startPos = Math.min(op1.position, op2.position);
                const endPos = Math.max(op1.position + op1.length, op2.position + op2.length);
                const mergedDelete = {
                    ...op1,
                    position: startPos,
                    length: endPos - startPos
                };
                return [mergedDelete, null];
            }
        }

        const transformedOp1 = this.transformOperation(op1, op2);
        const transformedOp2 = this.transformOperation(op2, op1);

        return [transformedOp1, transformedOp2];
    }

    static operationsConflict(op1, op2) {
        const op1End = op1.position + (op1.type === OPERATION_TYPES.DELETE ? op1.length : 0);
        const op2End = op2.position + (op2.type === OPERATION_TYPES.DELETE ? op2.length : 0);

        return !(op1End <= op2.position || op2End <= op1.position);
    }

    static transformOperation(op, otherOp) {
        const newOp = { ...op };

        if (otherOp.type === OPERATION_TYPES.INSERT) {
            if (otherOp.position <= op.position) {
                newOp.position += otherOp.content.length;
            }
        } else if (otherOp.type === OPERATION_TYPES.DELETE) {
            if (otherOp.position < op.position) {
                newOp.position = Math.max(otherOp.position, op.position - otherOp.length);
            }
        }

        return newOp;
    }

    static applyOperation(text, operation) {
        const { type, position, content, length } = operation;

        switch (type) {
            case OPERATION_TYPES.INSERT:
                return text.slice(0, position) + content + text.slice(position);

            case OPERATION_TYPES.DELETE:
                return text.slice(0, position) + text.slice(position + length);

            case OPERATION_TYPES.RETAIN:
                return text;

            default:
                throw new Error(`Unknown operation type: ${type}`);
        }
    }

    static createInsertOperation(position, content, userId, timestamp = Date.now()) {
        return {
            id: this.generateOperationId(),
            type: OPERATION_TYPES.INSERT,
            position,
            content,
            userId,
            timestamp
        };
    }

    static createDeleteOperation(position, length, userId, timestamp = Date.now()) {
        return {
            id: this.generateOperationId(),
            type: OPERATION_TYPES.DELETE,
            position,
            length,
            userId,
            timestamp
        };
    }

    static generateOperationId() {
        return `op_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    }

    static rangesOverlap(start1, end1, start2, end2) {
        return start1 < end2 && start2 < end1;
    }

    static compose(op1, op2) {
        if (op1.type === OPERATION_TYPES.INSERT && op2.type === OPERATION_TYPES.INSERT) {
            if (op1.position + op1.content.length === op2.position) {
                return {
                    ...op1,
                    content: op1.content + op2.content
                };
            }
        }

        return null;
    }
}

export default OperationalTransform;
