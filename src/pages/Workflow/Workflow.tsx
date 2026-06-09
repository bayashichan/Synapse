import { useState, useEffect } from 'react'
import './Workflow.css'
import RouteEditor, { type RouteStep } from './RouteEditor'

interface WorkflowItem {
    id: number
    title: string
    type: 'approval' | 'circulation'
    status: 'pending' | 'approved' | 'rejected' | 'circulating' | 'confirmed'
    author: string
    department: string
    date: string
    currentStep: number
    totalSteps: number
    content?: string
    approvedBy?: string[] // User IDs or names who have already approved/confirmed
    routeId?: string // Selected route preset ID
    completedAt?: string // ISO date string when completed (for 30-day auto-delete)
    archived?: boolean // Manual archive flag
}

// Route Presets (shared with RouteEditor)
interface RoutePreset {
    id: string
    name: string
    stepsCount: number
}

const getRoutePresets = (): RoutePreset[] => {
    const saved = localStorage.getItem('workflow_route_presets')
    if (saved) {
        try {
            const presets = JSON.parse(saved)
            return presets.map((p: any) => ({ id: p.id, name: p.name, stepsCount: p.steps?.length || 0 }))
        } catch { return [] }
    }
    return [
        { id: 'preset-standard', name: '標準決裁ルート（課長→部長）', stepsCount: 2 },
        { id: 'preset-system', name: 'システム関連申請（情シス確認）', stepsCount: 2 }
    ]
}

const INITIAL_WORKFLOWS: WorkflowItem[] = [
    {
        id: 1,
        title: '令和7年度予算要求書',
        type: 'approval',
        status: 'pending',
        author: '田中 太郎',
        department: '総務課',
        date: '2024/12/20',
        currentStep: 2,
        totalSteps: 4,
        content: '来年度の予算として、以下の項目を要求いたします。\n\n1. 情報機器更新費: 500万円\n2. 研修費: 200万円\n3. 備品購入費: 100万円\n\n合計: 800万円',
    },
    {
        id: 2,
        title: '出張命令書（東京出張）',
        type: 'approval',
        status: 'pending',
        author: '佐藤 花子',
        department: '企画課',
        date: '2024/12/19',
        currentStep: 1,
        totalSteps: 3,
        content: '出張目的: 全国自治体DX推進会議への参加\n出張先: 東京都千代田区\n期間: 2025年1月15日～17日\n予算: 交通費・宿泊費 合計5万円',
    },
    {
        id: 3,
        title: '週報（12月第3週）',
        type: 'circulation',
        status: 'circulating',
        author: '鈴木 一郎',
        department: '財政課',
        date: '2024/12/18',
        currentStep: 3,
        totalSteps: 5,
        content: '今週の業務報告\n\n・予算査定資料の作成\n・各課ヒアリング（3課完了）\n・来週の予定：首長レク準備',
    },
]

export default function Workflow() {
    const [activeTab, setActiveTab] = useState<'approval' | 'circulation' | 'completed'>('approval')
    const [showRouteEditor, setShowRouteEditor] = useState(false)
    const [showNewModal, setShowNewModal] = useState(false)
    const [selectedItem, setSelectedItem] = useState<WorkflowItem | null>(null)
    const [showDetailModal, setShowDetailModal] = useState(false)

    // State-based workflow data
    const [workflows, setWorkflows] = useState<WorkflowItem[]>(() => {
        const saved = localStorage.getItem('synapse_workflows')
        return saved ? JSON.parse(saved) : INITIAL_WORKFLOWS
    })

    // Route presets for selection (make it stateful so we can update)
    const [routePresets, setRoutePresets] = useState<RoutePreset[]>(getRoutePresets)

    // Inline route editor state (for creating new route from new workflow modal)
    const [showInlineRouteEditor, setShowInlineRouteEditor] = useState(false)

    // Current user mock
    const CURRENT_USER = '渡辺 健太'

    // New workflow form state
    const [newWorkflow, setNewWorkflow] = useState({
        title: '',
        type: 'approval' as 'approval' | 'circulation',
        content: '',
        routeId: ''
    })

    const updateWorkflows = (updated: WorkflowItem[]) => {
        setWorkflows(updated)
        localStorage.setItem('synapse_workflows', JSON.stringify(updated))
    }

    const handleRouteSave = (steps: RouteStep[]) => {
        console.log('Saved route:', steps)
        alert(`承認ルートを保存しました（ステップ数: ${steps.length}）`)
        setShowRouteEditor(false)
    }

    // Handler for inline route creation (from new workflow modal)
    const handleInlineRouteSave = (steps: RouteStep[]) => {
        if (steps.length === 0) {
            alert('ルートに承認者を追加してください')
            return
        }

        const presetName = prompt('ルート名を入力してください:')
        if (!presetName) return

        const newPresetId = `preset-${Date.now()}`
        const newPreset = {
            id: newPresetId,
            name: presetName,
            steps: steps
        }

        // Save to localStorage
        const saved = localStorage.getItem('workflow_route_presets')
        const existingPresets = saved ? JSON.parse(saved) : []
        const updatedPresets = [...existingPresets, newPreset]
        localStorage.setItem('workflow_route_presets', JSON.stringify(updatedPresets))

        // Update state
        setRoutePresets([...routePresets, { id: newPresetId, name: presetName, stepsCount: steps.length }])
        setNewWorkflow({ ...newWorkflow, routeId: newPresetId })
        setShowInlineRouteEditor(false)
        alert(`「${presetName}」を保存しました`)
    }

    // Handle route dropdown change
    const handleRouteSelectionChange = (value: string) => {
        if (value === '__NEW__') {
            setShowInlineRouteEditor(true)
        } else {
            setNewWorkflow({ ...newWorkflow, routeId: value })
        }
    }

    useEffect(() => {
        if (Notification.permission === 'default') {
            Notification.requestPermission()
        }

        const timer = setTimeout(() => {
            if (Notification.permission === 'granted') {
                new Notification('承認依頼のお知らせ', {
                    body: '田中 太郎さんから「消耗品購入申請書」の承認依頼が届いています。',
                    icon: '/vite.svg'
                })
            }
        }, 5000)
        return () => clearTimeout(timer)
    }, [])

    // Auto-delete completed workflows after 30 days
    useEffect(() => {
        const THIRTY_DAYS_MS = 30 * 24 * 60 * 60 * 1000
        const now = new Date().getTime()

        const stillValid = workflows.filter(w => {
            if (!w.completedAt) return true // Not completed yet
            if (w.archived) return false // Already archived

            const completedTime = new Date(w.completedAt).getTime()
            return (now - completedTime) < THIRTY_DAYS_MS
        })

        if (stillValid.length !== workflows.length) {
            updateWorkflows(stillValid)
        }
    }, [])

    // Filter workflows based on active tab
    const filteredWorkflows = workflows.filter(w => {
        if (activeTab === 'approval') {
            return w.type === 'approval' && w.status === 'pending'
        } else if (activeTab === 'circulation') {
            return w.type === 'circulation' && w.status === 'circulating'
        } else if (activeTab === 'completed') {
            return ['approved', 'confirmed', 'rejected'].includes(w.status)
        }
        return false
    })

    const getStatusBadge = (status: string) => {
        switch (status) {
            case 'pending':
                return <span className="status-badge pending">承認待ち</span>
            case 'approved':
                return <span className="status-badge approved">承認済み</span>
            case 'rejected':
                return <span className="status-badge rejected">差戻し</span>
            case 'circulating':
                return <span className="status-badge circulating">回覧中</span>
            case 'confirmed':
                return <span className="status-badge approved">確認済み</span>
            default:
                return null
        }
    }

    // Check if current user already approved
    const hasUserApproved = (item: WorkflowItem) => {
        return item.approvedBy?.includes(CURRENT_USER) || false
    }

    const handleApprove = (id: number) => {
        const item = workflows.find(w => w.id === id)
        if (!item) return

        // Prevent duplicate approval
        if (hasUserApproved(item)) {
            alert('既に承認済みです')
            return
        }

        const updated = workflows.map(w => {
            if (w.id === id) {
                const newStep = w.currentStep + 1
                const newApprovedBy = [...(w.approvedBy || []), CURRENT_USER]
                const isCompleted = newStep >= w.totalSteps
                return {
                    ...w,
                    currentStep: newStep,
                    status: isCompleted ? 'approved' : 'pending',
                    approvedBy: newApprovedBy,
                    completedAt: isCompleted ? new Date().toISOString() : undefined
                } as WorkflowItem
            }
            return w
        })
        updateWorkflows(updated)
        setShowDetailModal(false)
        setSelectedItem(null)
        alert('承認しました')
    }

    const handleReject = (id: number) => {
        const reason = prompt('差戻し理由を入力してください:')
        if (!reason) return

        const updated = workflows.map(w => {
            if (w.id === id) {
                return { ...w, status: 'rejected', completedAt: new Date().toISOString() } as WorkflowItem
            }
            return w
        })
        updateWorkflows(updated)
        setShowDetailModal(false)
        setSelectedItem(null)
        alert(`差戻しました\n理由: ${reason}`)
    }

    const handleConfirm = (id: number) => {
        const item = workflows.find(w => w.id === id)
        if (!item) return

        // Prevent duplicate confirmation
        if (hasUserApproved(item)) {
            alert('既に確認済みです')
            return
        }

        const updated = workflows.map(w => {
            if (w.id === id) {
                const newStep = w.currentStep + 1
                const newApprovedBy = [...(w.approvedBy || []), CURRENT_USER]
                const isCompleted = newStep >= w.totalSteps
                return {
                    ...w,
                    currentStep: newStep,
                    status: isCompleted ? 'confirmed' : 'circulating',
                    approvedBy: newApprovedBy,
                    completedAt: isCompleted ? new Date().toISOString() : undefined
                } as WorkflowItem
            }
            return w
        })
        updateWorkflows(updated)
        setShowDetailModal(false)
        setSelectedItem(null)
        alert('確認しました')
    }

    // Manual archive handler
    const handleArchive = (id: number) => {
        if (!confirm('この案件を削除しますか？')) return
        const updated = workflows.filter(w => w.id !== id)
        updateWorkflows(updated)
        setShowDetailModal(false)
        setSelectedItem(null)
    }

    const handleCreateWorkflow = () => {
        if (!newWorkflow.title.trim()) {
            alert('件名を入力してください')
            return
        }
        if (!newWorkflow.routeId) {
            alert('承認ルートを選択してください')
            return
        }
        const selectedRoute = routePresets.find(r => r.id === newWorkflow.routeId)
        const item: WorkflowItem = {
            id: Date.now(),
            title: newWorkflow.title,
            type: newWorkflow.type,
            status: newWorkflow.type === 'approval' ? 'pending' : 'circulating',
            author: CURRENT_USER,
            department: '情報システム課',
            date: new Date().toLocaleDateString('ja-JP'),
            currentStep: 0,
            totalSteps: selectedRoute?.stepsCount || 3,
            content: newWorkflow.content,
            approvedBy: [],
            routeId: newWorkflow.routeId
        }
        updateWorkflows([...workflows, item])
        setShowNewModal(false)
        setNewWorkflow({ title: '', type: 'approval', content: '', routeId: '' })
        alert('起案しました')
    }

    const openDetail = (item: WorkflowItem) => {
        setSelectedItem(item)
        setShowDetailModal(true)
    }

    return (
        <div className="workflow-page">
            <header className="workflow-header">
                <h1>決裁・回覧</h1>
                <div style={{ display: 'flex', gap: '12px' }}>
                    <button className="btn btn-secondary" onClick={() => setShowRouteEditor(true)}>
                        <span style={{ fontSize: '1.2rem', marginRight: '6px' }}>🛠️</span>
                        ルート編集
                    </button>
                    <button className="btn btn-primary" onClick={() => setShowNewModal(true)}>
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <line x1="12" y1="5" x2="12" y2="19" />
                            <line x1="5" y1="12" x2="19" y2="12" />
                        </svg>
                        新規起案
                    </button>
                </div>
            </header>

            {/* タブ */}
            <div className="workflow-tabs">
                <button
                    className={`tab-btn ${activeTab === 'approval' ? 'active' : ''}`}
                    onClick={() => setActiveTab('approval')}
                >
                    決裁
                    <span className="tab-count">{workflows.filter(w => w.type === 'approval' && w.status === 'pending').length}</span>
                </button>
                <button
                    className={`tab-btn ${activeTab === 'circulation' ? 'active' : ''}`}
                    onClick={() => setActiveTab('circulation')}
                >
                    回覧
                    <span className="tab-count">{workflows.filter(w => w.type === 'circulation' && w.status === 'circulating').length}</span>
                </button>
                <button
                    className={`tab-btn ${activeTab === 'completed' ? 'active' : ''}`}
                    onClick={() => setActiveTab('completed')}
                >
                    完了済み
                    <span className="tab-count">{workflows.filter(w => ['approved', 'confirmed', 'rejected'].includes(w.status)).length}</span>
                </button>
            </div>

            {/* ワークフローリスト */}
            <div className="workflow-list">
                {filteredWorkflows.map((item, index) => (
                    <div
                        key={item.id}
                        className="workflow-card card"
                        style={{ animationDelay: `${index * 100}ms` }}
                    >
                        <div className="workflow-card-header">
                            <h3>{item.title}</h3>
                            {getStatusBadge(item.status)}
                        </div>
                        <div className="workflow-meta">
                            <span className="workflow-author">
                                <span className="meta-label">起案者:</span> {item.author}（{item.department}）
                            </span>
                            <span className="workflow-date">
                                <span className="meta-label">起案日:</span> {item.date}
                            </span>
                        </div>
                        <div className="workflow-progress">
                            <div className="progress-label">
                                進捗: {item.currentStep} / {item.totalSteps}
                            </div>
                            <div className="progress-bar">
                                <div
                                    className="progress-fill"
                                    style={{ width: `${(item.currentStep / item.totalSteps) * 100}%` }}
                                />
                            </div>
                        </div>
                        <div className="workflow-actions">
                            <button className="btn btn-primary" onClick={() => openDetail(item)}>詳細を開く</button>
                        </div>
                    </div>
                ))}
            </div>

            {showRouteEditor && (
                <RouteEditor
                    onSave={handleRouteSave}
                    onCancel={() => setShowRouteEditor(false)}
                    initialSteps={[
                        { id: 'default-1', type: 'approval', user: { id: 101, name: '田中 太郎', department: '総務課', position: '課長', avatar: '👨‍💼' } },
                        { id: 'default-2', type: 'approval', user: { id: 105, name: '渡辺 健太', department: '情報システム課', position: '課長補佐', avatar: '👨‍🔧' } }
                    ]}
                />
            )}

            {/* Detail Modal */}
            {showDetailModal && selectedItem && (
                <div className="modal-overlay">
                    <div className="modal-content workflow-detail-modal">
                        <header className="modal-header">
                            <h3>{selectedItem.title}</h3>
                            <button className="close-btn" onClick={() => setShowDetailModal(false)}>×</button>
                        </header>
                        <div className="modal-body">
                            <div className="detail-meta">
                                <p><strong>起案者:</strong> {selectedItem.author}（{selectedItem.department}）</p>
                                <p><strong>起案日:</strong> {selectedItem.date}</p>
                                <p><strong>ステータス:</strong> {getStatusBadge(selectedItem.status)}</p>
                            </div>

                            {/* Route Progress Visualization */}
                            <div className="route-progress-section">
                                <h4>承認・回覧ルート進捗</h4>
                                <div className="route-steps-visual">
                                    {Array.from({ length: selectedItem.totalSteps }, (_, i) => (
                                        <div key={i} className="route-step-item">
                                            <div className={`route-step-circle ${i < selectedItem.currentStep ? 'completed' : i === selectedItem.currentStep ? 'current' : 'pending'}`}>
                                                {i < selectedItem.currentStep ? '✓' : i + 1}
                                            </div>
                                            <span className="route-step-label">
                                                {selectedItem.approvedBy?.[i] || (i === selectedItem.currentStep ? '（あなたの番）' : `承認者${i + 1}`)}
                                            </span>
                                            {i < selectedItem.totalSteps - 1 && <div className={`route-step-line ${i < selectedItem.currentStep ? 'completed' : ''}`} />}
                                        </div>
                                    ))}
                                </div>
                                <p className="route-progress-text">
                                    {selectedItem.currentStep} / {selectedItem.totalSteps} 完了
                                    {selectedItem.currentStep < selectedItem.totalSteps && ` — 残り${selectedItem.totalSteps - selectedItem.currentStep}名`}
                                </p>
                            </div>

                            <div className="detail-content">
                                <h4>内容</h4>
                                <pre>{selectedItem.content || '（内容なし）'}</pre>
                            </div>
                        </div>
                        <footer className="modal-footer">
                            {/* Hide action buttons if current user is the author */}
                            {selectedItem.author !== CURRENT_USER && selectedItem.type === 'approval' && selectedItem.status === 'pending' && (
                                <>
                                    <button className="btn btn-ghost" onClick={() => handleReject(selectedItem.id)}>差戻し</button>
                                    <button className="btn btn-primary" onClick={() => handleApprove(selectedItem.id)}>承認する</button>
                                </>
                            )}
                            {selectedItem.author !== CURRENT_USER && selectedItem.type === 'circulation' && selectedItem.status === 'circulating' && (
                                <button className="btn btn-primary" onClick={() => handleConfirm(selectedItem.id)}>確認しました</button>
                            )}
                            {/* Author can see progress message */}
                            {selectedItem.author === CURRENT_USER && (selectedItem.status === 'pending' || selectedItem.status === 'circulating') && (
                                <span className="author-status-message">あなたが起案した案件です。承認ルートの進捗を確認できます。</span>
                            )}
                            {/* Show delete button for completed items */}
                            {(selectedItem.status === 'approved' || selectedItem.status === 'confirmed' || selectedItem.status === 'rejected') && (
                                <button className="btn btn-ghost" style={{ color: '#e53e3e' }} onClick={() => handleArchive(selectedItem.id)}>
                                    🗑️ 削除
                                </button>
                            )}
                            <button className="btn btn-secondary" onClick={() => setShowDetailModal(false)}>閉じる</button>
                        </footer>
                    </div>
                </div>
            )}

            {/* New Workflow Modal */}
            {showNewModal && (
                <div className="modal-overlay">
                    <div className="modal-content">
                        <header className="modal-header">
                            <h3>新規起案</h3>
                            <button className="close-btn" onClick={() => setShowNewModal(false)}>×</button>
                        </header>
                        <div className="modal-body">
                            <div className="form-group">
                                <label>種別</label>
                                <select
                                    value={newWorkflow.type}
                                    onChange={(e) => setNewWorkflow({ ...newWorkflow, type: e.target.value as any })}
                                >
                                    <option value="approval">決裁</option>
                                    <option value="circulation">回覧</option>
                                </select>
                            </div>
                            <div className="form-group">
                                <label>件名</label>
                                <input
                                    type="text"
                                    placeholder="件名を入力..."
                                    value={newWorkflow.title}
                                    onChange={(e) => setNewWorkflow({ ...newWorkflow, title: e.target.value })}
                                />
                            </div>
                            <div className="form-group">
                                <label>承認・回覧ルート <span style={{ color: '#e53e3e' }}>*</span></label>
                                <select
                                    value={newWorkflow.routeId}
                                    onChange={(e) => handleRouteSelectionChange(e.target.value)}
                                >
                                    <option value="">ルートを選択してください...</option>
                                    {routePresets.map(r => (
                                        <option key={r.id} value={r.id}>{r.name}（{r.stepsCount}名）</option>
                                    ))}
                                    <option value="__NEW__" style={{ fontWeight: 'bold', color: '#3182ce' }}>➕ 新規ルートを作成...</option>
                                </select>
                            </div>
                            <div className="form-group">
                                <label>内容</label>
                                <textarea
                                    rows={6}
                                    placeholder="起案内容を入力..."
                                    value={newWorkflow.content}
                                    onChange={(e) => setNewWorkflow({ ...newWorkflow, content: e.target.value })}
                                />
                            </div>
                        </div>
                        <footer className="modal-footer">
                            <button className="btn btn-secondary" onClick={() => setShowNewModal(false)}>キャンセル</button>
                            <button className="btn btn-primary" onClick={handleCreateWorkflow}>起案する</button>
                        </footer>
                    </div>
                </div>
            )}

            {/* Inline Route Editor (from new workflow modal) */}
            {showInlineRouteEditor && (
                <RouteEditor
                    onSave={handleInlineRouteSave}
                    onCancel={() => setShowInlineRouteEditor(false)}
                    initialSteps={[]}
                />
            )}
        </div>
    )
}

