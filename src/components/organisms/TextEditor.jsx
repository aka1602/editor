import React, { useEffect, useCallback, useRef } from "react";

const TextEditor = ({
  content,
  onInput,
  onCursorChange,
  onCompositionStart,
  onCompositionEnd,
  editorRef,
  remoteCursors = new Map(),
  getUserColor,
  className = "",
}) => {
  const isUserTypingRef = useRef(false);
  const contentUpdateTimeoutRef = useRef(null);
  const initializedRef = useRef(false);

  const handleInput = useCallback(
    (event) => {
      isUserTypingRef.current = true;
      if (onInput) {
        onInput(event);
      }

      if (contentUpdateTimeoutRef.current) {
        clearTimeout(contentUpdateTimeoutRef.current);
      }
      contentUpdateTimeoutRef.current = setTimeout(() => {
        isUserTypingRef.current = false;
        if (onCursorChange) {
          onCursorChange();
        }
      }, 1000);
    },
    [onInput, onCursorChange]
  );

  const handleSelectionChange = useCallback(() => {
    if (onCursorChange) {
      onCursorChange();
    }
  }, [onCursorChange]);

  useEffect(() => {
    if (!editorRef.current) return;

    if (!initializedRef.current) {
      editorRef.current.textContent = content;
      initializedRef.current = true;
      return;
    }

    if (!isUserTypingRef.current && editorRef.current.textContent !== content) {
      editorRef.current.textContent = content;
    }
  }, [content]);

  const getTextPositionFromRange = (range) => {
    if (!editorRef.current) return 0;

    const walker = document.createTreeWalker(
      editorRef.current,
      NodeFilter.SHOW_TEXT,
      null,
      false
    );

    let position = 0;
    let node;

    while ((node = walker.nextNode())) {
      if (node === range.startContainer) {
        return position + range.startOffset;
      }
      position += node.textContent.length;
    }

    return position;
  };

  useEffect(() => {
    const editor = editorRef.current;
    if (!editor) return;

    editor.addEventListener("input", handleInput);
    editor.addEventListener("compositionstart", onCompositionStart);
    editor.addEventListener("compositionend", onCompositionEnd);
    document.addEventListener("selectionchange", handleSelectionChange);

    return () => {
      editor.removeEventListener("input", handleInput);
      editor.removeEventListener("compositionstart", onCompositionStart);
      editor.removeEventListener("compositionend", onCompositionEnd);
      document.removeEventListener("selectionchange", handleSelectionChange);

      if (contentUpdateTimeoutRef.current) {
        clearTimeout(contentUpdateTimeoutRef.current);
      }
    };
  }, [
    handleInput,
    onCompositionStart,
    onCompositionEnd,
    handleSelectionChange,
  ]);

  const renderRemoteCursors = () => {
    if (!editorRef.current || remoteCursors.size === 0) return null;

    const cursors = [];
    for (const [userId, cursor] of remoteCursors) {
      const color = getUserColor(userId);
      const position = getCursorPosition(cursor.position);

      if (position && position.left >= 0 && position.top >= 0) {
        cursors.push(
          <div
            key={`cursor-${userId}`}
            className="absolute pointer-events-none"
            style={{
              left: position.left - 1,
              top: position.top,
              width: "2px",
              backgroundColor: color,
              height: position.height || 20,
              borderRadius: "1px",
              zIndex: 1000,
              animation: "blink 1s infinite",
            }}
          />
        );

        if (cursor.selection) {
          const selectionRects = getSelectionRects(cursor.selection);
          selectionRects.forEach((rect, index) => {
            cursors.push(
              <div
                key={`selection-${userId}-${index}`}
                className="selection-indicator"
                style={{
                  left: rect.left,
                  top: rect.top,
                  width: rect.width,
                  height: rect.height,
                  backgroundColor: color,
                  opacity: 0.25,
                  border: `1px solid ${color}`,
                  borderOpacity: 0.5,
                  borderRadius: "2px",
                  zIndex: 998,
                }}
              />
            );
          });
        }

        cursors.push(
          <div
            key={`label-${userId}`}
            className="absolute text-xs text-white px-2 py-1 rounded pointer-events-none shadow-lg"
            style={{
              left: Math.max(0, position.left - 15),
              top: Math.max(0, position.top - 28),
              backgroundColor: color,
              fontSize: "10px",
              fontWeight: "600",
              whiteSpace: "nowrap",
              zIndex: 1001,
              border: `1px solid ${color}`,
            }}
          >
            {userId.replace("user", "User ")}
          </div>
        );
      }
    }

    return cursors;
  };

  const getCursorPosition = (textPosition) => {
    if (!editorRef.current) return null;

    try {
      const range = document.createRange();
      const textNode = editorRef.current.firstChild;

      if (!textNode || textNode.nodeType !== Node.TEXT_NODE) {
        return { left: 0, top: 0, height: 20 };
      }

      const offset = Math.min(textPosition, textNode.textContent.length);
      range.setStart(textNode, offset);
      range.collapse(true);

      const rect = range.getBoundingClientRect();
      const editorRect = editorRef.current.getBoundingClientRect();

      return {
        left: rect.left - editorRect.left,
        top: rect.top - editorRect.top,
        height: rect.height || 20,
      };
    } catch (error) {
      return { left: 0, top: 0, height: 20 };
    }
  };

  const getSelectionRects = (selection) => {
    if (!editorRef.current || !selection) return [];

    try {
      const range = document.createRange();
      const textNode = editorRef.current.firstChild;

      if (!textNode || textNode.nodeType !== Node.TEXT_NODE) return [];

      const startOffset = Math.min(
        selection.start,
        textNode.textContent.length
      );
      const endOffset = Math.min(selection.end, textNode.textContent.length);

      range.setStart(textNode, startOffset);
      range.setEnd(textNode, endOffset);

      const rects = range.getClientRects();
      const editorRect = editorRef.current.getBoundingClientRect();

      return Array.from(rects).map((rect) => ({
        left: rect.left - editorRect.left,
        top: rect.top - editorRect.top,
        width: rect.width,
        height: rect.height,
      }));
    } catch (error) {
      return [];
    }
  };

  return (
    <div className="relative">
      <div
        ref={editorRef}
        className={`editor-content ${className}`}
        contentEditable
        suppressContentEditableWarning
        spellCheck={false}
        style={{ minHeight: "400px" }}
        onInput={handleInput}
        onKeyDown={(e) => {
          isUserTypingRef.current = true;
          // Let browser handle typing naturally
        }}
        onKeyPress={(e) => {
          isUserTypingRef.current = true;
          // Let browser handle typing naturally
        }}
        onSelectionChange={handleSelectionChange}
        onKeyUp={handleSelectionChange}
        onMouseUp={handleSelectionChange}
        onFocus={handleSelectionChange}
      ></div>

      <div className="absolute inset-0 pointer-events-none">
        {renderRemoteCursors()}
      </div>
    </div>
  );
};

export default TextEditor;
