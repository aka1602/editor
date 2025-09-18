import { useState, useCallback, useRef } from 'react';

const useEditorCursor = () => {
    const [cursorPosition, setCursorPosition] = useState(0);
    const [selection, setSelection] = useState(null);
    const editorRef = useRef(null);
    const isComposingRef = useRef(false);

    const updateCursorPosition = useCallback(() => {
        if (!editorRef.current) return;

        const selection = window.getSelection();
        if (selection.rangeCount > 0 && editorRef.current.contains(selection.anchorNode)) {
            const range = selection.getRangeAt(0);
            const position = getTextPosition(editorRef.current, range.startContainer, range.startOffset);
            setCursorPosition(position);

            if (range.startOffset !== range.endOffset || range.startContainer !== range.endContainer) {
                const endPosition = getTextPosition(editorRef.current, range.endContainer, range.endOffset);
                setSelection({
                    start: Math.min(position, endPosition),
                    end: Math.max(position, endPosition)
                });
            } else {
                setSelection(null);
            }
        }
    }, []);

    const setCursorPositionInDOM = useCallback((position) => {
        if (!editorRef.current) return;

        const { node, offset } = getNodeAndOffsetFromPosition(editorRef.current, position);
        if (node) {
            const range = document.createRange();
            range.setStart(node, offset);
            range.collapse(true);

            const selection = window.getSelection();
            selection.removeAllRanges();
            selection.addRange(range);

            setCursorPosition(position);
        }
    }, []);

    const setSelectionInDOM = useCallback((start, end) => {
        if (!editorRef.current) return;

        const startNode = getNodeAndOffsetFromPosition(editorRef.current, start);
        const endNode = getNodeAndOffsetFromPosition(editorRef.current, end);

        if (startNode.node && endNode.node) {
            const range = document.createRange();
            range.setStart(startNode.node, startNode.offset);
            range.setEnd(endNode.node, endNode.offset);

            const selection = window.getSelection();
            selection.removeAllRanges();
            selection.addRange(range);

            setSelection({ start, end });
        }
    }, []);

    const getTextPosition = (root, node, offset) => {
        let position = 0;
        const walker = document.createTreeWalker(
            root,
            NodeFilter.SHOW_TEXT,
            null,
            false
        );

        let currentNode;
        while (currentNode = walker.nextNode()) {
            if (currentNode === node) {
                return position + offset;
            }
            position += currentNode.textContent.length;
        }

        return position;
    };

    const getNodeAndOffsetFromPosition = (root, position) => {
        let currentPosition = 0;
        const walker = document.createTreeWalker(
            root,
            NodeFilter.SHOW_TEXT,
            null,
            false
        );

        let node;
        while (node = walker.nextNode()) {
            const nodeLength = node.textContent.length;
            if (currentPosition + nodeLength >= position) {
                return {
                    node,
                    offset: position - currentPosition
                };
            }
            currentPosition += nodeLength;
        }

        return { node: null, offset: 0 };
    };

    const handleCompositionStart = useCallback(() => {
        isComposingRef.current = true;
    }, []);

    const handleCompositionEnd = useCallback(() => {
        isComposingRef.current = false;
    }, []);

    const getCursorInfo = () => {
        return {
            position: cursorPosition,
            selection,
            isComposing: isComposingRef.current
        };
    };

    return {
        cursorPosition,
        selection,
        editorRef,
        isComposingRef,
        updateCursorPosition,
        setCursorPositionInDOM,
        setSelectionInDOM,
        handleCompositionStart,
        handleCompositionEnd,
        getCursorInfo
    };
};

export default useEditorCursor;
