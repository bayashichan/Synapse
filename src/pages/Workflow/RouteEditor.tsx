import { useState } from 'react'
import './RouteEditor.css'
import { getEmployees, DEPARTMENTS, type Employee } from '../../data/employees'

interface User {
    id: number
    name: string
    department: string
    position: string
    avatar?: string
}

export interface RouteStep {
    id: string
    user: User
    type: 'approval' | 'circulation'
}

interface RouteEditorProps {
    onSave: (steps: RouteStep[]) => void
    onCancel: () => void
    initialSteps?: RouteStep[]
}

// Convert Employee to User format
const employeeToUser = (e: Employee): User => ({
    id: e.id,
    name: e.name,
    department: e.department,
    position: e.position,
    avatar: e.avatar || '👤'
})

// Get all users from shared employee data
const getAllUsers = (): User[] => getEmployees().map(employeeToUser)

interface RoutePreset {
    id: string
    name: string
    steps: RouteStep[]
}

const DEFAULT_PRESETS: RoutePreset[] = [
    {
        id: 'preset-standard',
        name: '標準決裁ルート（課長→部長）',
        steps: [
            { id: 'p1-1', type: 'approval', user: { id: 1, name: '田中 太郎', department: '総務課', position: '課長', avatar: '👨‍💼' } },
            { id: 'p1-2', type: 'approval', user: { id: 6, name: '高橋 大輔', department: '総務課', position: '部長', avatar: '👨‍💼' } },
        ]
    },
    {
        id: 'preset-system',
        name: 'システム関連申請（情シス確認）',
        steps: [
            { id: 'p2-1', type: 'approval', user: { id: 5, name: '渡辺 健太', department: '情報システム課', position: '課長補佐', avatar: '👨‍🔧' } },
            { id: 'p2-2', type: 'approval', user: { id: 1, name: '田中 太郎', department: '総務課', position: '課長', avatar: '👨‍💼' } },
        ]
    }
]

export default function RouteEditor({ onSave, onCancel, initialSteps = [] }: RouteEditorProps) {
    const [steps, setSteps] = useState<RouteStep[]>(initialSteps)
    const [searchTerm, setSearchTerm] = useState('')
    const [selectedDept, setSelectedDept] = useState<string>('all')
    const [draggedUser, setDraggedUser] = useState<User | null>(null)
    const [draggedStepIndex, setDraggedStepIndex] = useState<number | null>(null)

    // Get users from shared data
    const allUsers = getAllUsers()

    // Preset State
    const [presets, setPresets] = useState<RoutePreset[]>(() => {
        const saved = localStorage.getItem('workflow_route_presets')
        if (saved) {
            try {
                return JSON.parse(saved)
            } catch {
                return DEFAULT_PRESETS
            }
        }
        return DEFAULT_PRESETS
    })
    const [newPresetName, setNewPresetName] = useState('')
    const [showPresetSave, setShowPresetSave] = useState(false)

    const handleLoadPreset = (presetId: string) => {
        const preset = presets.find(p => p.id === presetId)
        if (preset) {
            // Regenerate IDs to avoid conflicts
            const newSteps = preset.steps.map(s => ({
                ...s,
                id: `step-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
            }))
            setSteps(newSteps)
        }
    }

    const handleSavePreset = () => {
        if (!newPresetName.trim()) {
            alert('プリセット名を入力してください')
            return
        }
        const newPreset: RoutePreset = {
            id: `preset-${Date.now()}`,
            name: newPresetName,
            steps: steps
        }
        const updatedPresets = [...presets, newPreset]
        setPresets(updatedPresets)
        localStorage.setItem('workflow_route_presets', JSON.stringify(updatedPresets))
        setNewPresetName('')
        setShowPresetSave(false)
        alert('プリセットを保存しました')
    }

    const startPresetSave = () => {
        if (steps.length === 0) {
            alert('保存するルートステップがありません')
            return
        }
        setShowPresetSave(true)
    }

    // Filter users by department and search term
    const filteredUsers = allUsers.filter(u => {
        const matchesDept = selectedDept === 'all' || u.department === selectedDept
        const matchesSearch = searchTerm === '' ||
            u.name.includes(searchTerm) ||
            u.department.includes(searchTerm) ||
            u.position.includes(searchTerm)
        return matchesDept && matchesSearch
    })

    // --- Drag Handlers for New Users ---
    const handleUserDragStart = (e: React.DragEvent, user: User) => {
        setDraggedUser(user)
        setDraggedStepIndex(null) // Reset step drag
        e.dataTransfer.effectAllowed = 'copy'
        // Create invisible drag image if needed, or default
    }

    // --- Drag Handlers for Existing Steps ---
    const handleStepDragStart = (e: React.DragEvent, index: number) => {
        setDraggedStepIndex(index)
        setDraggedUser(null) // Reset user drag
        e.dataTransfer.effectAllowed = 'move'
    }

    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault()
    }

    // Improved step reordering logic
    // We will drop "between" steps. 
    // For simplicity, we can just allow drop ON a step to swap or insert before.
    // Let's implement "Insert Before" logic.

    const handleStepDrop = (targetIndex: number) => {
        if (draggedUser) {
            // Check for duplicate user in route
            if (steps.some(s => s.user.id === draggedUser.id)) {
                alert(`${draggedUser.name}さんは既にルートに含まれています。\n同一人物を複数回追加することはできません。`)
                setDraggedUser(null)
                return
            }

            // Insert new user at targetIndex
            const newStep: RouteStep = {
                id: `step-${Date.now()}`,
                user: draggedUser,
                type: 'approval'
            }
            const newSteps = [...steps]
            newSteps.splice(targetIndex, 0, newStep)
            setSteps(newSteps)
            setDraggedUser(null)
        } else if (draggedStepIndex !== null) {
            // Move step
            if (draggedStepIndex === targetIndex) return

            const newSteps = [...steps]
            const [movedItem] = newSteps.splice(draggedStepIndex, 1)
            // If we removed an item BEFORE the target, the target index shifts down by 1
            newSteps.splice(targetIndex, 0, movedItem) // Logic error potential here

            // Easy swap way:
            // newSteps = arrayWithoutMovedItem
            // newSteps.splice(targetIndex, 0, movedItem) -- this inserts BEFORE the item currently at targetIndex (in the reduced array)
            // If I drag item 0 to item 2 (which is index 2).
            // [A, B, C, D] -> remove A -> [B, C, D]. target is C (index 1 now). splice(1, 0, A) -> [B, A, C, D].
            // Visually I dropped on C, and it inserted before C.

            // Let's stick to: Remove, then Insert at Index.
            // However, if draggedStepIndex < targetIndex, we need to subtract 1 is wrong?
            // No, standard DnD sortable libraries handle this carefully.
            // Simple approach: Move `movedItem` to `targetIndex`.

            // Correct logic:
            const items = [...steps]
            const item = items[draggedStepIndex]
            items.splice(draggedStepIndex, 1)
            // If we drop ON index 2 (item C), we want to be buffer C?
            // Let's assume drop on target inserts BEFORE target.
            // if dragged < target, target index has shifted -1.
            const finalIndex = draggedStepIndex < targetIndex ? targetIndex - 1 : targetIndex
            items.splice(finalIndex, 0, item)
            setSteps(items)
            setDraggedStepIndex(null)
        }
    }

    const removeStep = (index: number) => {
        const newSteps = [...steps]
        newSteps.splice(index, 1)
        setSteps(newSteps)
    }

    return (
        <div className="route-editor-overlay">
            <div className="route-editor-modal">
                <header className="route-editor-header">
                    <h2>承認ルート編集</h2>
                    <button className="close-btn" onClick={onCancel}>×</button>
                </header>

                <div className="preset-toolbar">
                    <div className="preset-group">
                        <select
                            onChange={(e) => {
                                if (e.target.value) {
                                    handleLoadPreset(e.target.value);
                                    e.target.value = ''; // Reset selection
                                }
                            }}
                            className="preset-select"
                        >
                            <option value="">プリセット読込...</option>
                            {presets.map(p => (
                                <option key={p.id} value={p.id}>{p.name} ({p.steps.length}名)</option>
                            ))}
                        </select>
                    </div>
                    <div className="preset-group">
                        {showPresetSave ? (
                            <div className="preset-save-form">
                                <input
                                    type="text"
                                    placeholder="プリセット名..."
                                    value={newPresetName}
                                    onChange={(e) => setNewPresetName(e.target.value)}
                                    autoFocus
                                />
                                <button className="btn-small primary" onClick={handleSavePreset}>保存</button>
                                <button className="btn-small" onClick={() => setShowPresetSave(false)}>取消</button>
                            </div>
                        ) : (
                            <button className="btn-text" onClick={startPresetSave}>
                                💾 現在のルートをプリセット保存
                            </button>
                        )}
                    </div>
                </div>

                <div className="route-editor-content">
                    {/* Flow Area */}
                    <div
                        className="flow-pane"
                        onDragOver={handleDragOver}
                        onDrop={(e) => {
                            e.preventDefault()
                            // Handle drop on empty space (append to end of steps)
                            // Check if drop target is the pane itself or specific drop zones
                            const target = e.target as HTMLElement
                            const isDropZone =
                                target === e.currentTarget ||
                                target.classList.contains('flow-drop-zone') ||
                                target.classList.contains('flow-start') ||
                                target.classList.contains('flow-end') ||
                                target.classList.contains('empty-state') ||
                                target.closest('.flow-drop-zone') !== null

                            if (isDropZone && draggedUser) {
                                // Check for duplicate user in route
                                if (steps.some(s => s.user.id === draggedUser.id)) {
                                    alert(`${draggedUser.name}さんは既にルートに含まれています。\n同一人物を複数回追加することはできません。`)
                                    setDraggedUser(null)
                                    return
                                }
                                const newStep: RouteStep = { id: `step-${Date.now()}`, user: draggedUser, type: 'approval' }
                                setSteps([...steps, newStep])
                                setDraggedUser(null)
                            } else if (isDropZone && draggedStepIndex !== null) {
                                // If dropped on container background, move to end
                                const items = [...steps]
                                const item = items[draggedStepIndex]
                                items.splice(draggedStepIndex, 1)
                                items.push(item)
                                setSteps(items)
                                setDraggedStepIndex(null)
                            }
                        }}
                    >
                        <div className="flow-start">起案</div>

                        <div className="flow-drop-zone">
                            {steps.length === 0 && (
                                <div className="empty-state">
                                    右側のリストから承認者をドラッグ＆ドロップしてください
                                </div>
                            )}

                            {steps.map((step, index) => (
                                <div
                                    key={step.id}
                                    className="flow-step-container"
                                    onDragOver={handleDragOver}
                                    onDrop={(e) => {
                                        e.stopPropagation() // Prevent container drop
                                        handleStepDrop(index)
                                    }}
                                >
                                    {index > 0 && <div className="flow-arrow">↓</div>}
                                    <div
                                        className="flow-step"
                                        draggable
                                        onDragStart={(e) => handleStepDragStart(e, index)}
                                    // Handlers moved to container
                                    >
                                        <div className="step-info">
                                            <div className="step-number">{index + 1}</div>
                                            <div className="step-user-avatar">{step.user.avatar}</div>
                                            <div className="step-details">
                                                <span className="step-name">{step.user.name}</span>
                                                <span className="step-dept">{step.user.department} {step.user.position}</span>
                                            </div>
                                        </div>
                                        <div className="step-actions">
                                            <button className="remove-btn" onClick={() => removeStep(index)}>×</button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="flow-end">決裁・完了</div>
                    </div>

                    {/* User Selection */}
                    <div className="users-pane">
                        <h3>職員リスト</h3>
                        <input
                            type="text"
                            className="search-box"
                            placeholder="名前や役職で検索..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />

                        {/* Department filter */}
                        <div className="dept-filter">
                            <button
                                className={`dept-btn ${selectedDept === 'all' ? 'active' : ''}`}
                                onClick={() => setSelectedDept('all')}
                            >
                                全部署
                            </button>
                            {DEPARTMENTS.map(dept => (
                                <button
                                    key={dept}
                                    className={`dept-btn ${selectedDept === dept ? 'active' : ''}`}
                                    onClick={() => setSelectedDept(dept)}
                                >
                                    {dept}
                                </button>
                            ))}
                        </div>

                        <div className="users-list">
                            {filteredUsers.length === 0 ? (
                                <div className="no-users">該当する職員がいません</div>
                            ) : (
                                filteredUsers.map(user => (
                                    <div
                                        key={user.id}
                                        className="draggable-user"
                                        draggable
                                        onDragStart={(e) => handleUserDragStart(e, user)}
                                    >
                                        <span>{user.avatar}</span>
                                        <div>
                                            <div style={{ fontWeight: 'bold' }}>{user.name}</div>
                                            <div style={{ fontSize: '0.8rem', color: '#666' }}>{user.department} {user.position}</div>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>

                <footer className="route-editor-footer">
                    <button className="btn btn-secondary" onClick={onCancel}>キャンセル</button>
                    <button className="btn btn-primary" onClick={() => onSave(steps)}>このルートを適用</button>
                </footer>
            </div>
        </div>
    )
}
