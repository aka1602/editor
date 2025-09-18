# 🚀 Collaborative Text Editor

A production-ready real-time collaborative text editor built with **React.js** and **Tailwind CSS**, demonstrating advanced frontend system design, conflict resolution, and real-time collaboration features.

## 🎯 Project Overview

This project implements a **Google Docs-inspired** collaborative text editor that allows multiple users to edit the same document simultaneously with real-time synchronization, intelligent conflict resolution, and seamless user experience.

### ⭐ Key Features

- ✅ **Real-time Collaborative Editing** - Multiple users can edit simultaneously
- ✅ **Intelligent Conflict Resolution** - Advanced Operational Transformation (OT) algorithm
- ✅ **Real-time Cursor Awareness** - See other users' cursors and selections in real-time
- ✅ **Undo/Redo System** - Works perfectly in collaborative mode
- ✅ **Offline Support** - Continue editing offline, sync when reconnected
- ✅ **Auto-save & Persistence** - Document state preserved across sessions
- ✅ **User Presence** - See who's online with color-coded indicators
- ✅ **Rich Text Formatting** - Bold, italic, underline support
- ✅ **SOLID Architecture** - Clean, maintainable, extensible codebase

## 🏗️ System Architecture

### 📐 SOLID Principles Implementation

The codebase follows **SOLID principles** throughout for maximum maintainability and extensibility:

#### 1. **Single Responsibility Principle (SRP)**

```
🎯 Each component has ONE clear responsibility:
├── PersistenceService      → Only handles data storage
├── UserColorService        → Only manages user colors
├── CursorTransformService  → Only transforms cursor positions
├── useEditorOperations     → Only handles text operations
├── useEditorHistory        → Only manages undo/redo
└── useEditorCursor         → Only manages cursor state
```

#### 2. **Open/Closed Principle (OCP)**

```javascript
// ✅ Components are open for extension, closed for modification
<BaseButton
  variant="primary|secondary|ghost|danger|success|warning"
  size="xs|sm|md|lg|xl"
  icon={<CustomIcon />}
  loading={true}
  // Extend functionality without modifying core
/>
```

#### 3. **Dependency Inversion Principle (DIP)**

```javascript
// ✅ Depend on abstractions, not concretions
useEditorOperations(content, userId, persistenceService);
//                                    ↑ Injectable dependency
```

## ⚡ Conflict Resolution System

### 🧠 Operational Transformation (OT) Algorithm

Our conflict resolution uses a sophisticated **Operational Transformation** algorithm that ensures all users converge to the same document state regardless of operation timing.

#### 🔄 How OT Works

```javascript
// Example: Two users type at the same position simultaneously
User A: Insert "Hello" at position 5
User B: Insert "World" at position 5

// Without OT: Conflicts and inconsistency
// With OT: Deterministic resolution based on user priority
Result: "HelloWorld" or "WorldHello" (consistent across all users)
```

#### 🎯 Conflict Resolution Strategies

1. **INSERT vs INSERT at Same Position**

   ```javascript
   // Deterministic ordering by user ID
   if (op1.userId < op2.userId) {
     return [op1, { ...op2, position: op2.position + op1.content.length }];
   }
   ```

2. **INSERT vs DELETE Conflicts**

   ```javascript
   // Smart positioning - insert moves to safe location
   if (insertPos >= deleteStart && insertPos < deleteEnd) {
     return [{ ...insertOp, position: deleteStart }, deleteOp];
   }
   ```

3. **DELETE vs DELETE Overlaps**
   ```javascript
   // Intelligent merging of overlapping deletions
   const mergedDelete = {
     position: Math.min(op1.position, op2.position),
     length: Math.max(op1.end, op2.end) - Math.min(op1.position, op2.position),
   };
   ```

### 🎨 Real-time Cursor Awareness

#### 👁️ Cursor Tracking System

```javascript
// Real-time cursor position synchronization
const cursorData = {
  userId: "user1",
  position: 42,
  selection: { start: 10, end: 20 },
  timestamp: Date.now(),
};

// Broadcast to all connected users
collaborationService.sendCursorPosition(cursorData);
```

#### 🎨 Visual Cursor Rendering

```javascript
// Dynamic cursor rendering with user colors
{
  remoteCursors.map(([userId, cursor]) => (
    <div
      key={userId}
      className="cursor-indicator animate-pulse"
      style={{
        left: cursor.pixelPosition.x,
        top: cursor.pixelPosition.y,
        backgroundColor: getUserColor(userId),
        boxShadow: `0 0 2px ${getUserColor(userId)}`,
      }}
    />
  ));
}
```

#### 🔄 Cursor Position Transformation

```javascript
// Transform cursor positions after text operations
class CursorTransformService {
  static transformCursorPosition(position, operation) {
    switch (operation.type) {
      case "insert":
        return operation.position <= position
          ? position + operation.content.length
          : position;
      case "delete":
        return operation.position < position
          ? Math.max(operation.position, position - operation.length)
          : position;
    }
  }
}
```

## 🌐 Real-time Communication

### 📡 BroadcastChannel API

We use the **BroadcastChannel API** for seamless cross-tab communication without requiring a backend server:

```javascript
// Cross-tab communication setup
class CollaborationService {
  constructor() {
    this.channel = new BroadcastChannel("collaborative-editor");
    this.channel.addEventListener("message", this.handleMessage);
  }

  // Broadcast operations to all tabs
  sendOperation(operation) {
    this.channel.postMessage({
      type: "operation",
      data: operation,
      userId: this.userId,
      timestamp: Date.now(),
    });
  }
}
```

### 🔄 Message Types

```javascript
const MESSAGE_TYPES = {
  OPERATION: "operation", // Text edit operations
  CURSOR_POSITION: "cursor_position", // Cursor movements
  USER_JOIN: "user_join", // User connects
  USER_LEAVE: "user_leave", // User disconnects
  HEARTBEAT: "heartbeat", // Keep-alive signal
};
```

## 🧪 Testing Collaboration

### 📋 Multi-User Testing Guide

1. **Setup Multiple Users**

   ```bash
   # Open multiple browser tabs
   Tab 1: User 1 (Blue)   → http://localhost:3000
   Tab 2: User 2 (Red)    → http://localhost:3000
   Tab 3: User 3 (Green)  → http://localhost:3000
   Tab 4: User 4 (Purple) → http://localhost:3000
   ```

2. **Test Scenarios**

   ```
   ✅ Simultaneous typing at same position
   ✅ Overlapping text selections
   ✅ Rapid insert/delete operations
   ✅ Undo/redo in collaborative mode
   ✅ Network disconnection/reconnection
   ✅ User switching without page reload
   ```

3. **Conflict Resolution Testing**

   ```
   🎯 Same Position Typing:
   User1: Type "Hello" at position 10
   User2: Type "World" at position 10 simultaneously
   Result: Deterministic merge → "HelloWorld"

   🎯 Overlapping Deletions:
   User1: Delete characters 5-15
   User2: Delete characters 10-20
   Result: Intelligent merge → Delete 5-20
   ```

## 🚀 Getting Started

### 📦 Installation

```bash
# Clone the repository
git clone <repository-url>
cd collaborative-text-editor

# Install dependencies
npm install

# Start development server
npm run dev

# Open in browser
open http://localhost:3000
```

### 🎮 Usage

1. **Single User Mode**

   - Start typing immediately
   - Use Ctrl+Z/Y for undo/redo
   - Format text with Ctrl+B/I/U

2. **Multi-User Mode**
   - Open multiple tabs
   - Select different users from dropdown
   - Start collaborative editing!

### ⌨️ Keyboard Shortcuts

```
Ctrl + Z     → Undo
Ctrl + Y     → Redo
Ctrl + B     → Bold
Ctrl + I     → Italic
Ctrl + U     → Underline
```

## 🔧 Tech Stack

- **React.js 18** - Modern React with hooks
- **Tailwind CSS 3** - Utility-first styling
- **Vite** - Fast build tool and dev server
- **BroadcastChannel API** - Cross-tab communication
- **Operational Transformation** - Conflict resolution

## 🎯 Architecture Highlights

- **SOLID Principles** throughout codebase
- **Atomic Design** component structure
- **Dependency Injection** for services
- **Interface Segregation** for clean contracts
- **Event-driven Architecture** for real-time updates

---

**Built with ❤️ using modern web technologies and clean architecture principles.**

🚀 **Experience the future of collaborative editing!**
