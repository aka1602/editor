# 🎯 Collaborative Text Editor - Complete System Flow

## 📊 Architecture Overview Diagram

```mermaid
graph TB
    subgraph "Browser Tab 1 - User1"
        U1[👤 User1 Types]
        CE1[CollaborativeEditor]
        TE1[TextEditor Component]
        UE1[useEditor Hook]
        UC1[useCollaboration Hook]
        CS1[CollaborationService]
    end

    subgraph "Browser Tab 2 - User2"
        U2[👤 User2 Types]
        CE2[CollaborativeEditor]
        TE2[TextEditor Component]
        UE2[useEditor Hook]
        UC2[useCollaboration Hook]
        CS2[CollaborationService]
    end

    subgraph "Cross-Tab Communication"
        BC[BroadcastChannel API]
    end

    U1 --> TE1
    TE1 --> UE1
    UE1 --> UC1
    UC1 --> CS1
    CS1 --> BC
    BC --> CS2
    CS2 --> UC2
    UC2 --> UE2
    UE2 --> TE2

    U2 --> TE2
    TE2 --> UE2
    UE2 --> UC2
    UC2 --> CS2
    CS2 --> BC
    BC --> CS1
    CS1 --> UC1
    UC1 --> UE1
    UE1 --> TE1
```

## 🔄 Detailed Data Flow Diagram

```mermaid
sequenceDiagram
    participant U1 as User1 Tab
    participant TE1 as TextEditor
    participant UE1 as useEditor
    participant UC1 as useCollaboration
    participant CS1 as CollabService
    participant BC as BroadcastChannel
    participant CS2 as CollabService
    participant UC2 as useCollaboration
    participant UE2 as useEditor
    participant TE2 as TextEditor
    participant U2 as User2 Tab

    Note over U1,U2: User1 types "Hello"

    U1->>TE1: onInput("Hello")
    TE1->>UE1: handleInput(event)
    UE1->>UE1: calculateOperation(oldContent, newContent)
    UE1->>UE1: setContent(newContent)
    UE1-->>TE1: return operation
    TE1->>UC1: sendOperation(operation)
    UC1->>CS1: sendOperation(operation)
    CS1->>BC: postMessage({type: 'operation', data: operation})

    BC->>CS2: message event
    CS2->>CS2: handleMessage(event)
    CS2->>UC2: emit('operation', {operation, userId})
    UC2->>UC2: handleRemoteOperation(data)
    UC2->>UC2: OperationalTransform.transform(operation, localOps)
    UC2->>UE2: applyOperation(transformedOperation)
    UE2->>UE2: OperationalTransform.applyOperation(content, operation)
    UE2->>UE2: setContent(newContent)
    UE2->>TE2: content prop update
    TE2->>TE2: DOM update with new content
    TE2->>U2: Display "Hello"
```

## 🏗️ Service Architecture Diagram

```mermaid
graph TB
    subgraph "UI Layer"
        CE[CollaborativeEditor]
        TE[TextEditor]
        UC[UserControls]
        TB[Toolbar]
        SB[StatusBar]
    end

    subgraph "Hook Layer"
        UE[useEditor]
        UCH[useCollaboration]
        UEO[useEditorOperations]
        UEH[useEditorHistory]
        UECR[useEditorCursor]
    end

    subgraph "Service Layer"
        CS[CollaborationService]
        OT[OperationalTransform]
        PS[PersistenceService]
        UCS[UserColorService]
        CTS[CursorTransformService]
    end

    subgraph "Interface Layer"
        ISS[IStorageService]
        IEO[IEditorOperations]
        IHM[IHistoryManager]
    end

    subgraph "Implementation Layer"
        LSS[LocalStorageService]
    end

    CE --> TE
    CE --> UC
    CE --> TB
    CE --> SB

    CE --> UE
    CE --> UCH

    UE --> UEO
    UE --> UEH
    UE --> UECR

    UCH --> CS
    UEO --> OT
    UEO --> PS
    UCH --> UCS
    UCH --> CTS

    PS --> ISS
    UEO --> IEO
    UEH --> IHM

    ISS --> LSS
```

## 🎯 Operation Flow Diagram

```mermaid
flowchart TD
    Start([User Types Character])

    subgraph "Input Processing"
        Input[TextEditor.handleInput]
        Extract[Extract newContent from DOM]
        Compare[Compare with oldContent]
        CalcOp[calculateOperation]
    end

    subgraph "Operation Generation"
        CheckType{Insert or Delete?}
        Insert[Create INSERT operation]
        Delete[Create DELETE operation]
        OpData[Operation: {type, position, content, userId, timestamp}]
    end

    subgraph "Local Application"
        SetContent[setContent(newContent)]
        SaveLocal[persistence.saveContent]
        UpdateDOM[DOM reflects change immediately]
    end

    subgraph "Broadcast"
        SendCollab[collaboration.sendOperation]
        CheckConn{Connected?}
        Queue[Queue operation]
        Broadcast[BroadcastChannel.postMessage]
    end

    subgraph "Remote Reception"
        Receive[Other tabs receive message]
        Filter{Same user?}
        Ignore[Ignore message]
        Transform[Apply OT transformation]
        Apply[Apply to remote editor]
        UpdateRemote[Update remote DOM]
    end

    Start --> Input
    Input --> Extract
    Extract --> Compare
    Compare --> CalcOp
    CalcOp --> CheckType

    CheckType -->|Text added| Insert
    CheckType -->|Text removed| Delete
    Insert --> OpData
    Delete --> OpData

    OpData --> SetContent
    SetContent --> SaveLocal
    SaveLocal --> UpdateDOM

    OpData --> SendCollab
    SendCollab --> CheckConn
    CheckConn -->|No| Queue
    CheckConn -->|Yes| Broadcast

    Broadcast --> Receive
    Receive --> Filter
    Filter -->|Yes| Ignore
    Filter -->|No| Transform
    Transform --> Apply
    Apply --> UpdateRemote
```

## 🎨 Cursor Synchronization Flow

```mermaid
sequenceDiagram
    participant U1 as User1
    participant TE1 as TextEditor1
    participant UC1 as useCollaboration1
    participant CS1 as CollabService1
    participant BC as BroadcastChannel
    participant CS2 as CollabService2
    participant UC2 as useCollaboration2
    participant TE2 as TextEditor2
    participant U2 as User2

    Note over U1,U2: Cursor Position Sync

    U1->>TE1: Move cursor/selection
    TE1->>TE1: updateCursorPosition()
    TE1->>UC1: sendCursorPosition(position, selection)
    UC1->>CS1: sendCursorPosition(position, selection)
    CS1->>BC: postMessage({type: 'cursor_position', data: {position, selection}})

    BC->>CS2: message event
    CS2->>UC2: emit('cursorPosition', {position, selection, userId})
    UC2->>UC2: handleRemoteCursorUpdate(data)

    Note over UC2: Filter out current user
    UC2->>UC2: if (remoteUserId !== currentUserId)
    UC2->>UC2: setRemoteCursors(Map with new cursor)
    UC2->>TE2: remoteCursors prop update
    TE2->>TE2: renderRemoteCursors()
    TE2->>U2: Show colored cursor for User1
```

## 🔄 Operational Transformation Flow

```mermaid
flowchart TD
    subgraph "Concurrent Operations"
        Op1[User1: INSERT 'A' at pos 5]
        Op2[User2: INSERT 'B' at pos 5]
    end

    subgraph "OT Algorithm"
        Conflict{Same position?}
        Priority{User1 < User2?}
        Transform1[Op1: pos=5, Op2: pos=6]
        Transform2[Op1: pos=6, Op2: pos=5]
    end

    subgraph "Resolution"
        Result1[Result: 'AB' at position 5]
        Result2[Result: 'BA' at position 5]
        Consistent[All tabs show same result]
    end

    Op1 --> Conflict
    Op2 --> Conflict
    Conflict -->|Yes| Priority
    Priority -->|Yes| Transform1
    Priority -->|No| Transform2
    Transform1 --> Result1
    Transform2 --> Result2
    Result1 --> Consistent
    Result2 --> Consistent
```

## 📦 Data Structures & Objects

```mermaid
classDiagram
    class Operation {
        +string id
        +string type
        +number position
        +string content
        +number length
        +string userId
        +number timestamp
    }

    class CursorState {
        +number position
        +Selection selection
        +PixelPosition pixelPosition
        +number timestamp
    }

    class Selection {
        +number start
        +number end
    }

    class PixelPosition {
        +number x
        +number y
        +number height
    }

    class CollaborationState {
        +Set~string~ activeUsers
        +Map~string,CursorState~ remoteCursors
        +string connectionStatus
        +Operation[] pendingOperations
        +Operation[] localOperations
    }

    class EditorState {
        +string content
        +string[] history
        +number historyIndex
        +number cursorPosition
        +Selection selection
    }

    Operation --> CursorState : transforms
    CursorState --> Selection : contains
    CursorState --> PixelPosition : contains
    CollaborationState --> CursorState : manages
    CollaborationState --> Operation : tracks
    EditorState --> Selection : contains
```

## 🔄 State Update Flow

```mermaid
stateDiagram-v2
    [*] --> Idle

    Idle --> Typing : User starts typing
    Typing --> GeneratingOp : Calculate operation
    GeneratingOp --> LocalUpdate : Apply locally
    LocalUpdate --> Broadcasting : Send to others
    Broadcasting --> Idle : Complete

    Idle --> ReceivingOp : Remote operation arrives
    ReceivingOp --> Transforming : Apply OT
    Transforming --> RemoteUpdate : Update content
    RemoteUpdate --> Idle : Complete

    Idle --> CursorMove : User moves cursor
    CursorMove --> CursorBroadcast : Send position
    CursorBroadcast --> Idle : Complete

    Idle --> ReceivingCursor : Remote cursor update
    ReceivingCursor --> CursorRender : Show remote cursor
    CursorRender --> Idle : Complete
```

## 🏭 Service Responsibilities

### CollaborationService

- **Purpose**: Cross-tab communication hub
- **Input**: Operations, cursor positions, user events
- **Output**: Broadcast messages via BroadcastChannel
- **State**: Active users, connection status, pending operations

### OperationalTransform

- **Purpose**: Conflict resolution algorithm
- **Input**: Two concurrent operations
- **Output**: Transformed operations that maintain consistency
- **Methods**: transform(), applyOperation(), createOperation()

### PersistenceService

- **Purpose**: Data storage and retrieval
- **Input**: Document content, metadata
- **Output**: Saved/loaded content from localStorage
- **Interface**: IStorageService abstraction

### UserColorService

- **Purpose**: Assign unique colors to users
- **Input**: User ID
- **Output**: Consistent color mapping
- **State**: Color assignments per user

### CursorTransformService

- **Purpose**: Update cursor positions after operations
- **Input**: Cursor position, operation
- **Output**: Transformed cursor position
- **Logic**: Position adjustment based on operation type

## 🎯 Component Interaction Flow

```mermaid
graph LR
    subgraph "User Action"
        UA[User Types/Clicks]
    end

    subgraph "Component Tree"
        CE[CollaborativeEditor]
        TE[TextEditor]
        UC[UserControls]
    end

    subgraph "State Management"
        UE[useEditor]
        UCH[useCollaboration]
        State[React State]
    end

    subgraph "Services"
        CS[CollaborationService]
        OT[OperationalTransform]
        PS[PersistenceService]
    end

    subgraph "External APIs"
        BC[BroadcastChannel]
        LS[localStorage]
    end

    UA --> TE
    TE --> UE
    UE --> State
    State --> TE

    UE --> OT
    UE --> PS
    PS --> LS

    UCH --> CS
    CS --> BC
    BC --> CS
    CS --> UCH

    CE --> UC
    UC --> UCH
```

## 🔧 Error Handling Flow

```mermaid
flowchart TD
    Error[Error Occurs]

    subgraph "Error Types"
        ConnErr[Connection Error]
        OTErr[OT Transform Error]
        DOMErr[DOM Update Error]
        StorageErr[Storage Error]
    end

    subgraph "Recovery Strategies"
        Reconnect[Auto-reconnect]
        Queue[Queue operations]
        Fallback[Use fallback values]
        Retry[Retry operation]
        Degrade[Graceful degradation]
    end

    subgraph "User Feedback"
        Status[Update status indicator]
        Notify[Show notification]
        Log[Console logging]
    end

    Error --> ConnErr
    Error --> OTErr
    Error --> DOMErr
    Error --> StorageErr

    ConnErr --> Reconnect
    ConnErr --> Queue
    OTErr --> Retry
    OTErr --> Fallback
    DOMErr --> Retry
    StorageErr --> Degrade

    Reconnect --> Status
    Queue --> Notify
    Retry --> Log
    Fallback --> Log
    Degrade --> Notify
```

This comprehensive flow shows how every piece of the collaborative editor works together, from user input to cross-tab synchronization, with proper error handling and state management throughout the system.
