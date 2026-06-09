import { useState, useRef } from 'react'
import './Admin.css'
import './Admin.css'

interface User {
    id: number
    employeeId: string
    name: string
    email: string
    department: string
    position: string
    role: 'admin' | 'approver' | 'user'
    status: 'active' | 'inactive'
    mailConfigured: boolean
}

interface MailServerConfig {
    id: number
    name: string
    type: 'imap' | 'pop3'
    host: string
    port: number
    ssl: boolean
    smtpHost: string
    smtpPort: number
    smtpSsl: boolean
    isDefault: boolean
}

interface Resource {
    id: number
    name: string
    category: 'room' | 'car' | 'equipment'
    capacity?: number
}

export default function Admin() {
    const [activeTab, setActiveTab] = useState<'users' | 'mailservers' | 'system' | 'resources' | 'server'>('users')
    const [searchTerm, setSearchTerm] = useState('')
    const [showMailConfigModal, setShowMailConfigModal] = useState(false)
    const [selectedUserId, setSelectedUserId] = useState<number | null>(null)
    const [allowedIPs, setAllowedIPs] = useState('192.168.1.0/24\n10.0.0.0/8\n172.16.0.0/12')
    const [ipRestrictionEnabled, setIpRestrictionEnabled] = useState(true)
    const fileInputRef = useRef<HTMLInputElement>(null)

    // Resources State
    const [resources, setResources] = useState<Resource[]>(() => {
        const saved = localStorage.getItem('synapse_resources')
        if (saved) {
            try {
                return JSON.parse(saved)
            } catch (e) { console.error('Failed to parse resources', e) }
        }
        // Default Mock Data
        const defaults: Resource[] = [
            { id: 1, name: '大会議室', category: 'room', capacity: 20 },
            { id: 2, name: '第1会議室', category: 'room', capacity: 8 },
            { id: 3, name: '第2会議室', category: 'room', capacity: 8 },
            { id: 4, name: '応接室', category: 'room', capacity: 4 },
            { id: 5, name: '公用車A (プリウス)', category: 'car', capacity: 4 },
            { id: 6, name: '公用車B (ハイエース)', category: 'car', capacity: 8 },
            { id: 7, name: 'プロジェクターA', category: 'equipment' },
            { id: 8, name: 'Web会議用カメラ', category: 'equipment' },
        ]
        localStorage.setItem('synapse_resources', JSON.stringify(defaults))
        return defaults
    })
    const [newResource, setNewResource] = useState<Partial<Resource>>({ category: 'room', name: '' })

    const addResource = () => {
        if (!newResource.name) return
        const newItem: Resource = {
            id: Date.now(),
            name: newResource.name,
            category: (newResource.category as any) || 'room',
            capacity: newResource.capacity ? Number(newResource.capacity) : undefined
        }
        const updated = [...resources, newItem]
        setResources(updated)
        localStorage.setItem('synapse_resources', JSON.stringify(updated))
        setNewResource({ category: 'room', name: '', capacity: undefined })
    }

    const deleteResource = (id: number) => {
        if (!window.confirm('このリソースを削除しますか？\n（既存の予約には影響しませんが、新規予約で選択できなくなります）')) return
        const updated = resources.filter(r => r.id !== id)
        setResources(updated)
        localStorage.setItem('synapse_resources', JSON.stringify(updated))
    }

    const handleCSVImport = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (!file) return

        // Mock CSV Processing
        setTimeout(() => {
            const newUsers: User[] = [
                { id: users.length + 1, employeeId: `EMP${100 + users.length + 1}`, name: '新規 太郎', email: 'new.taro@example.lg.jp', department: 'デジタル推進課', position: '主事', role: 'user', status: 'active', mailConfigured: true },
                { id: users.length + 2, employeeId: `EMP${100 + users.length + 2}`, name: '新規 花子', email: 'new.hanako@example.lg.jp', department: 'デジタル推進課', position: '主事', role: 'user', status: 'active', mailConfigured: true }
            ]
            setUsers(prev => [...prev, ...newUsers])
            alert(`${file.name} を正常に読み込みました。\n${newUsers.length}件のユーザーを追加し、独自ドメインメール設定を適用しました。`)
            if (fileInputRef.current) fileInputRef.current.value = ''
        }, 1000)
    }

    // User Data Management
    const [users, setUsers] = useState<User[]>(() => {
        const saved = localStorage.getItem('synapse_users')
        if (saved) {
            try { return JSON.parse(saved) } catch (e) { console.error(e) }
        }
        // Default Mock Users
        const defaults: User[] = [
            { id: 1, employeeId: 'EMP001', name: '田中 太郎', email: 'tanaka@example.lg.jp', department: '総務課', position: '課長', role: 'approver', status: 'active', mailConfigured: true },
            { id: 2, employeeId: 'EMP002', name: '佐藤 花子', email: 'sato@example.lg.jp', department: '総務課', position: '主任', role: 'user', status: 'active', mailConfigured: true },
            { id: 3, employeeId: 'EMP003', name: '鈴木 一郎', email: 'suzuki@example.lg.jp', department: '企画課', position: '係長', role: 'user', status: 'active', mailConfigured: false },
            { id: 4, employeeId: 'EMP004', name: '山本 美咲', email: 'yamamoto@example.lg.jp', department: '企画課', position: '主任', role: 'user', status: 'active', mailConfigured: true },
            { id: 5, employeeId: 'admin', name: '渡辺 健太', email: 'admin@example.lg.jp', department: '情報システム課', position: '課長', role: 'admin', status: 'active', mailConfigured: true },
            { id: 6, employeeId: 'EMP005', name: '伊藤 直子', email: 'ito@example.lg.jp', department: '財務課', position: '係長', role: 'approver', status: 'active', mailConfigured: false },
            { id: 7, employeeId: 'EMP006', name: '木村 大輔', email: 'kimura@example.lg.jp', department: '財務課', position: '主任', role: 'user', status: 'inactive', mailConfigured: false },
            { id: 8, employeeId: 'EMP007', name: '高橋 大輔', email: 'takahashi@example.lg.jp', department: '営業部', position: '部長', role: 'approver', status: 'active', mailConfigured: true },
            { id: 9, employeeId: 'EMP008', name: '小林 さくら', email: 'kobayashi@example.lg.jp', department: '人事課', position: '課長', role: 'approver', status: 'active', mailConfigured: true },
        ]
        localStorage.setItem('synapse_users', JSON.stringify(defaults))
        return defaults
    })

    // Persist users on change
    const updateUsers = (newUsers: User[]) => {
        setUsers(newUsers)
        localStorage.setItem('synapse_users', JSON.stringify(newUsers))
    }

    // Modal States
    const [showUserModal, setShowUserModal] = useState(false)
    const [editingUser, setEditingUser] = useState<Partial<User>>({})
    const [initialPassword, setInitialPassword] = useState('')

    const handleSaveUser = () => {
        if (!editingUser.name || !editingUser.employeeId || !editingUser.email) {
            alert('必須項目を入力してください')
            return
        }

        const newUser: User = {
            id: editingUser.id || Date.now(),
            employeeId: editingUser.employeeId,
            name: editingUser.name,
            email: editingUser.email,
            department: editingUser.department || '未所属',
            position: editingUser.position || '一般',
            role: editingUser.role || 'user',
            status: editingUser.status || 'active',
            mailConfigured: editingUser.mailConfigured || false,
            // In a real app, password should be hashed and handled securely.
            // For this demo, we'll store it if provided (e.g. for initial login simulation)
            // password: initialPassword 
        }

        if (editingUser.id) {
            // Update
            const updated = users.map(u => u.id === newUser.id ? newUser : u)
            updateUsers(updated)
        } else {
            // Create
            updateUsers([...users, newUser])
            alert(`ユーザー「${newUser.name}」を作成しました。\n初期パスワード: ${initialPassword || '設定なし'}`)
        }
        setShowUserModal(false)
        setEditingUser({})
        setInitialPassword('')
    }

    const handleDeleteUser = (id: number) => {
        if (!window.confirm('本当にこのユーザーを削除しますか？\nこの操作は取り消せません。')) return
        updateUsers(users.filter(u => u.id !== id))
    }

    const startEditUser = (user: User) => {
        setEditingUser(user)
        setInitialPassword('') // Don't show existing password
        setShowUserModal(true)
    }

    const startAddUser = () => {
        setEditingUser({
            role: 'user',
            status: 'active',
            department: '総務課',
            position: '主事'
        })
        setInitialPassword('Password123') // Default suggestion
        setShowUserModal(true)
    }

    const mailServers: MailServerConfig[] = [
        {
            id: 1,
            name: '庁内メールサーバー（メイン）',
            type: 'imap',
            host: 'mail.example.lg.jp',
            port: 993,
            ssl: true,
            smtpHost: 'smtp.example.lg.jp',
            smtpPort: 465,
            smtpSsl: true,
            isDefault: true,
        },
        {
            id: 2,
            name: '外部連携用サーバー',
            type: 'pop3',
            host: 'pop3.external.example.jp',
            port: 995,
            ssl: true,
            smtpHost: 'smtp.external.example.jp',
            smtpPort: 587,
            smtpSsl: false,
            isDefault: false,
        },
    ]

    const filteredUsers = users.filter(u =>
        u.name.includes(searchTerm) ||
        u.department.includes(searchTerm) ||
        u.email.includes(searchTerm) ||
        u.employeeId.includes(searchTerm)
    )

    const stats = {
        total: users.length,
        active: users.filter(u => u.status === 'active').length,
        admins: users.filter(u => u.role === 'admin').length,
        mailConfigured: users.filter(u => u.mailConfigured).length,
    }

    const getRoleBadge = (role: string) => {
        switch (role) {
            case 'admin':
                return <span className="role-badge admin">管理者</span>
            case 'approver':
                return <span className="role-badge approver">承認者</span>
            default:
                return <span className="role-badge user">ユーザー</span>
        }
    }

    const openMailConfig = (userId: number) => {
        setSelectedUserId(userId)
        setShowMailConfigModal(true)
    }

    return (
        <div className="admin-page">
            <header className="admin-header">
                <h1>システム管理</h1>
                <p>ユーザー・メールサーバーの管理を行います</p>
            </header>

            {/* タブ切り替え */}
            <div className="admin-tabs">
                <button
                    className={`admin-tab ${activeTab === 'users' ? 'active' : ''}`}
                    onClick={() => setActiveTab('users')}
                >
                    <span>👥</span> ユーザー管理
                </button>
                <button
                    className={`admin-tab ${activeTab === 'mailservers' ? 'active' : ''}`}
                    onClick={() => setActiveTab('mailservers')}
                >
                    <span>📧</span> メールサーバー設定
                </button>
                <button
                    className={`admin-tab ${activeTab === 'system' ? 'active' : ''}`}
                    onClick={() => setActiveTab('system')}
                >
                    <span>⚙️</span> システム設定
                </button>
                <button
                    className={`admin-tab ${activeTab === 'resources' ? 'active' : ''}`}
                    onClick={() => setActiveTab('resources')}
                >
                    <span>🏢</span> 設備・備品管理
                </button>
                <button
                    className={`admin-tab ${activeTab === 'server' ? 'active' : ''}`}
                    onClick={() => setActiveTab('server')}
                >
                    <span>🖥️</span> サーバー設定
                </button>
            </div>

            {activeTab === 'users' && (
                <>
                    {/* 検索バー */}
                    <div className="admin-search">
                        <input
                            type="text"
                            placeholder="ユーザーを検索（名前、部署、メール、職員ID）..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                        <button className="add-user-btn" onClick={startAddUser}>+ 新規ユーザー追加</button>
                    </div>

                    {/* 統計カード */}
                    <div className="admin-stats">
                        <div className="stat-card">
                            <span className="stat-icon">👥</span>
                            <div className="stat-info">
                                <span className="stat-value">{stats.total}</span>
                                <span className="stat-label">総ユーザー数</span>
                            </div>
                        </div>
                        <div className="stat-card">
                            <span className="stat-icon">✅</span>
                            <div className="stat-info">
                                <span className="stat-value">{stats.active}</span>
                                <span className="stat-label">アクティブ</span>
                            </div>
                        </div>
                        <div className="stat-card">
                            <span className="stat-icon">🔐</span>
                            <div className="stat-info">
                                <span className="stat-value">{stats.admins}</span>
                                <span className="stat-label">管理者</span>
                            </div>
                        </div>
                        <div className="stat-card">
                            <span className="stat-icon">📧</span>
                            <div className="stat-info">
                                <span className="stat-value">{stats.mailConfigured}</span>
                                <span className="stat-label">メール設定済み</span>
                            </div>
                        </div>
                    </div>

                    {/* ユーザーテーブル */}
                    <div className="admin-table-container">
                        <table className="admin-table">
                            <thead>
                                <tr>
                                    <th>職員ID</th>
                                    <th>名前</th>
                                    <th>メールアドレス</th>
                                    <th>部署</th>
                                    <th>役職</th>
                                    <th>権限</th>
                                    <th>メール設定</th>
                                    <th>状態</th>
                                    <th>操作</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredUsers.map((user) => (
                                    <tr key={user.id} className={user.status === 'inactive' ? 'inactive' : ''}>
                                        <td className="employee-id">{user.employeeId}</td>
                                        <td className="user-name">{user.name}</td>
                                        <td className="user-email">{user.email}</td>
                                        <td>{user.department}</td>
                                        <td>{user.position}</td>
                                        <td>{getRoleBadge(user.role)}</td>
                                        <td>
                                            <span className={`mail-status ${user.mailConfigured ? 'configured' : 'not-configured'}`}>
                                                {user.mailConfigured ? '✓ 設定済み' : '未設定'}
                                            </span>
                                        </td>
                                        <td>
                                            <span className={`status-badge ${user.status}`}>
                                                {user.status === 'active' ? '有効' : '無効'}
                                            </span>
                                        </td>
                                        <td className="actions">
                                            <button className="action-link" title="編集" onClick={() => startEditUser(user)}>✏️</button>
                                            <button
                                                className="action-link"
                                                title="メール設定"
                                                onClick={() => openMailConfig(user.id)}
                                            >
                                                📧
                                            </button>
                                            <button className="action-link delete" title="削除" onClick={() => handleDeleteUser(user.id)}>🗑️</button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {/* 一括操作 */}
                    <div className="bulk-actions">
                        <button className="bulk-btn">
                            📧 全員にデフォルトメール設定を適用
                        </button>
                        <input
                            type="file"
                            ref={fileInputRef}
                            style={{ display: 'none' }}
                            accept=".csv"
                            onChange={handleCSVImport}
                        />
                        <button className="bulk-btn" onClick={() => fileInputRef.current?.click()}>
                            📥 ユーザー一括インポート (CSV)
                        </button>
                    </div>
                </>
            )}

            {activeTab === 'mailservers' && (
                <div className="mailserver-section">
                    <div className="section-header">
                        <h2>メールサーバー設定</h2>
                        <p>全職員のメールサーバー設定を集中管理できます。デフォルトサーバーを設定すると、新規ユーザーに自動適用されます。</p>
                        <button className="add-server-btn">+ 新規サーバー追加</button>
                    </div>

                    <div className="server-cards">
                        {mailServers.map((server) => (
                            <div key={server.id} className={`server-card ${server.isDefault ? 'default' : ''}`}>
                                {server.isDefault && <span className="default-badge">デフォルト</span>}
                                <h3>{server.name}</h3>

                                <div className="server-details">
                                    <div className="server-section">
                                        <h4>受信サーバー ({server.type.toUpperCase()})</h4>
                                        <div className="server-info">
                                            <div className="info-row">
                                                <span className="label">ホスト:</span>
                                                <span className="value">{server.host}</span>
                                            </div>
                                            <div className="info-row">
                                                <span className="label">ポート:</span>
                                                <span className="value">{server.port}</span>
                                            </div>
                                            <div className="info-row">
                                                <span className="label">SSL/TLS:</span>
                                                <span className={`value ${server.ssl ? 'enabled' : 'disabled'}`}>
                                                    {server.ssl ? '有効' : '無効'}
                                                </span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="server-section">
                                        <h4>送信サーバー (SMTP)</h4>
                                        <div className="server-info">
                                            <div className="info-row">
                                                <span className="label">ホスト:</span>
                                                <span className="value">{server.smtpHost}</span>
                                            </div>
                                            <div className="info-row">
                                                <span className="label">ポート:</span>
                                                <span className="value">{server.smtpPort}</span>
                                            </div>
                                            <div className="info-row">
                                                <span className="label">SSL/TLS:</span>
                                                <span className={`value ${server.smtpSsl ? 'enabled' : 'disabled'}`}>
                                                    {server.smtpSsl ? '有効 (SSL)' : '有効 (STARTTLS)'}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="server-actions">
                                    <button className="server-action-btn">編集</button>
                                    {!server.isDefault && (
                                        <button className="server-action-btn default-action">デフォルトに設定</button>
                                    )}
                                    <button className="server-action-btn test">接続テスト</button>
                                    {!server.isDefault && (
                                        <button className="server-action-btn danger">削除</button>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* 一括適用セクション */}
                    <div className="bulk-apply-section">
                        <h3>一括設定</h3>
                        <p>デフォルトのメールサーバー設定を全職員または選択した職員に適用します。</p>
                        <div className="bulk-apply-options">
                            <button className="bulk-apply-btn">
                                📧 デフォルト設定を未設定の職員に適用 ({users.filter(u => !u.mailConfigured).length}人)
                            </button>
                            <button className="bulk-apply-btn secondary">
                                🔄 デフォルト設定を全職員に再適用
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {activeTab === 'system' && (
                <div className="system-section">
                    <div className="setting-card">
                        <h3>サーバー移行・接続設定</h3>
                        <p className="setting-desc">現在接続中のサーバー：<span className="current-server badge">Cloudflare (Test Environment)</span></p>

                        <div className="setting-row">
                            <div className="setting-actions">
                                <button className="btn-secondary" onClick={() => alert('設定ファイルをエクスポートしました')}>⬇️ 設定エクスポート</button>
                                <button className="btn-secondary" onClick={() => alert('設定ファイルをインポートしました')}>⬆️ 設定インポート</button>
                            </div>
                        </div>

                        <hr className="divider" />

                        <h4>接続先切り替え</h4>
                        <p className="help-text">運用サーバーを切り替える場合は、接続情報を入力してください。</p>
                        <div className="form-group">
                            <label>接続サーバー種別</label>
                            <select className="input-select">
                                <option>Cloudflare (現在)</option>
                                <option>Windows Server (自社オンプレミス)</option>
                                <option>AWS / Azure / GCP</option>
                            </select>
                        </div>
                        <div className="form-group">
                            <label>ホスト名 / Endpoint URL</label>
                            <input type="text" className="input-text" placeholder="https://api.internal.example.lg.jp" />
                        </div>
                        <div className="form-group">
                            <label>管理者APIキー</label>
                            <input type="password" className="input-text" placeholder="••••••••••••••••" />
                        </div>
                        <div className="setting-submit">
                            <button className="btn-primary" onClick={() => alert('接続設定を保存しました。再起動後に適用されます。')}>保存して再起動</button>
                        </div>
                    </div>

                    <div className="setting-card">
                        <h3>セキュリティ設定 (IP制限)</h3>
                        <div className="toggle-row">
                            <span>イントラネット接続制限 (IPフィルタリング)</span>
                            <label className="toggle-switch">
                                <input
                                    type="checkbox"
                                    checked={ipRestrictionEnabled}
                                    onChange={(e) => setIpRestrictionEnabled(e.target.checked)}
                                />
                                <span className="slider"></span>
                            </label>
                        </div>
                        <p className="help-text">有効にすると、許可リストに含まれないIPアドレスからのアクセスを遮断します。</p>

                        <div className={`ip-config ${!ipRestrictionEnabled ? 'disabled' : ''}`}>
                            <label>許可するIPアドレス範囲 (CIDR形式, 改行区切り)</label>
                            <textarea
                                className="input-textarea"
                                value={allowedIPs}
                                onChange={(e) => setAllowedIPs(e.target.value)}
                                rows={5}
                            />
                            <div className="ip-status">
                                <p>
                                    庁内ネットワークのグローバルIPまたはVPNのIP範囲を指定してください。<br />
                                    あなたの現在のIP: <span className="highlight-ip">10.0.1.5 (Allowed)</span>
                                </p>
                            </div>
                            <button className="btn-save" disabled={!ipRestrictionEnabled} onClick={() => alert('セキュリティ設定を更新しました')}>設定を保存</button>
                        </div>
                    </div>
                </div>
            )}

            {
                activeTab === 'resources' && (
                    <div className="resources-section">
                        <div className="section-header">
                            <h2>設備・備品リソース管理</h2>
                            <p>予約システムで使用する会議室、公用車、備品の登録・削除を行います。</p>
                        </div>

                        <div className="resource-layout">
                            {/* List */}
                            <div className="resource-list-card card">
                                <h3>登録済みリソース一覧</h3>
                                <div className="admin-table-container">
                                    <table className="admin-table">
                                        <thead>
                                            <tr>
                                                <th>種別</th>
                                                <th>名称</th>
                                                <th>定員</th>
                                                <th>操作</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {resources.map(r => (
                                                <tr key={r.id}>
                                                    <td>
                                                        <span className={`resource-badge ${r.category}`}>
                                                            {r.category === 'room' ? '会議室' : r.category === 'car' ? '車両' : '備品'}
                                                        </span>
                                                    </td>
                                                    <td style={{ fontWeight: 500 }}>{r.name}</td>
                                                    <td>{r.capacity ? `${r.capacity}名` : '-'}</td>
                                                    <td>
                                                        <button className="action-btn delete" onClick={() => deleteResource(r.id)}>削除</button>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>

                            {/* Add Form */}
                            <div className="resource-form-card card">
                                <h3>新規追加</h3>
                                <div className="form-group">
                                    <label>種別</label>
                                    <select
                                        value={newResource.category}
                                        onChange={e => setNewResource({ ...newResource, category: e.target.value as any })}
                                    >
                                        <option value="room">会議室</option>
                                        <option value="car">公用車</option>
                                        <option value="equipment">備品</option>
                                    </select>
                                </div>
                                <div className="form-group">
                                    <label>リソース名称</label>
                                    <input
                                        type="text"
                                        placeholder="例: 第3会議室"
                                        value={newResource.name || ''}
                                        onChange={e => setNewResource({ ...newResource, name: e.target.value })}
                                    />
                                </div>
                                <div className="form-group">
                                    <label>定員 (任意)</label>
                                    <input
                                        type="number"
                                        placeholder="例: 10"
                                        value={newResource.capacity || ''}
                                        onChange={e => setNewResource({ ...newResource, capacity: Number(e.target.value) })}
                                    />
                                </div>
                                <button className="btn-add-resource" onClick={addResource} disabled={!newResource.name}>
                                    + 追加する
                                </button>
                            </div>
                        </div>
                    </div>
                )
            }

            {/* 個別メール設定モーダル */}
            {
                showMailConfigModal && selectedUserId && (
                    <div className="modal-overlay">
                        <div className="modal-content mail-config-modal">
                            <header className="modal-header">
                                <h3>メール設定 - {users.find(u => u.id === selectedUserId)?.name}</h3>
                                <button className="close-btn" onClick={() => setShowMailConfigModal(false)}>×</button>
                            </header>
                            <div className="modal-body">
                                <div className="form-group">
                                    <label>設定方法</label>
                                    <div className="radio-group">
                                        <label className="radio-option">
                                            <input type="radio" name="configMethod" defaultChecked />
                                            <span>デフォルトサーバーを使用</span>
                                        </label>
                                        <label className="radio-option">
                                            <input type="radio" name="configMethod" />
                                            <span>個別設定</span>
                                        </label>
                                    </div>
                                </div>

                                <div className="form-group">
                                    <label>サーバー選択</label>
                                    <select>
                                        {mailServers.map(s => (
                                            <option key={s.id} value={s.id}>
                                                {s.name} {s.isDefault ? '(デフォルト)' : ''}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div className="form-group">
                                    <label>ユーザー名</label>
                                    <input
                                        type="text"
                                        defaultValue={users.find(u => u.id === selectedUserId)?.email}
                                        placeholder="メールサーバーのユーザー名"
                                    />
                                </div>

                                <div className="form-group">
                                    <label>パスワード</label>
                                    <input type="password" placeholder="メールサーバーのパスワード" />
                                </div>
                            </div>
                            <footer className="modal-footer">
                                <button className="test-btn">接続テスト</button>
                                <button className="cancel-btn" onClick={() => setShowMailConfigModal(false)}>キャンセル</button>
                                <button className="save-btn">保存</button>
                            </footer>
                        </div>
                    </div>
                )
            }
            {showUserModal && (
                <div className="modal-overlay">
                    <div className="modal-content user-edit-modal">
                        <header className="modal-header">
                            <h3>{editingUser.id ? 'ユーザー編集' : '新規ユーザー追加'}</h3>
                            <button className="close-btn" onClick={() => setShowUserModal(false)}>×</button>
                        </header>
                        <div className="modal-body">
                            <div className="form-row">
                                <div className="form-group half">
                                    <label>職員ID <span className="required">*</span></label>
                                    <input
                                        type="text"
                                        value={editingUser.employeeId || ''}
                                        onChange={e => setEditingUser({ ...editingUser, employeeId: e.target.value })}
                                        placeholder="EMP001"
                                    />
                                </div>
                                <div className="form-group half">
                                    <label>氏名 <span className="required">*</span></label>
                                    <input
                                        type="text"
                                        value={editingUser.name || ''}
                                        onChange={e => setEditingUser({ ...editingUser, name: e.target.value })}
                                        placeholder="山田 太郎"
                                    />
                                </div>
                            </div>

                            <div className="form-group">
                                <label>メールアドレス <span className="required">*</span></label>
                                <input
                                    type="email"
                                    value={editingUser.email || ''}
                                    onChange={e => setEditingUser({ ...editingUser, email: e.target.value })}
                                    placeholder="tarou@example.lg.jp"
                                />
                            </div>

                            <div className="form-row">
                                <div className="form-group half">
                                    <label>部署</label>
                                    <select
                                        value={editingUser.department || ''}
                                        onChange={e => setEditingUser({ ...editingUser, department: e.target.value })}
                                    >
                                        <option value="総務課">総務課</option>
                                        <option value="企画課">企画課</option>
                                        <option value="財政課">財政課</option>
                                        <option value="広報課">広報課</option>
                                        <option value="情報システム課">情報システム課</option>
                                        <option value="財務課">財務課</option>
                                        <option value="営業部">営業部</option>
                                        <option value="人事課">人事課</option>
                                        <option value="市民課">市民課</option>
                                        <option value="役員室">役員室</option>
                                    </select>
                                </div>
                                <div className="form-group half">
                                    <label>役職</label>
                                    <input
                                        type="text"
                                        value={editingUser.position || ''}
                                        onChange={e => setEditingUser({ ...editingUser, position: e.target.value })}
                                        placeholder="主事"
                                    />
                                </div>
                            </div>

                            <div className="form-row">
                                <div className="form-group half">
                                    <label>権限ロール</label>
                                    <select
                                        value={editingUser.role || 'user'}
                                        onChange={e => setEditingUser({ ...editingUser, role: e.target.value as any })}
                                    >
                                        <option value="user">一般ユーザー</option>
                                        <option value="approver">承認者</option>
                                        <option value="admin">システム管理者</option>
                                    </select>
                                </div>
                                <div className="form-group half">
                                    <label>アカウント状態</label>
                                    <select
                                        value={editingUser.status || 'active'}
                                        onChange={e => setEditingUser({ ...editingUser, status: e.target.value as any })}
                                    >
                                        <option value="active">有効</option>
                                        <option value="inactive">無効（停止中）</option>
                                    </select>
                                </div>
                            </div>

                            {!editingUser.id && (
                                <div className="form-group highlight-box">
                                    <label>初期パスワード設定</label>
                                    <input
                                        type="text"
                                        value={initialPassword}
                                        onChange={e => setInitialPassword(e.target.value)}
                                        placeholder="初期ログイン用パスワード"
                                    />
                                    <p className="help-text">ユーザーに通知する初期パスワードを設定してください。</p>
                                </div>
                            )}
                        </div>
                        <footer className="modal-footer">
                            <button className="cancel-btn" onClick={() => setShowUserModal(false)}>キャンセル</button>
                            <button className="save-btn" onClick={handleSaveUser}>
                                {editingUser.id ? '更新する' : '作成する'}
                            </button>
                        </footer>
                    </div>
                </div>
            )}

            {/* サーバー設定タブ */}
            {activeTab === 'server' && (
                <div className="admin-content">
                    <div className="section-card">
                        <h2>🖥️ サーバー・ホスティング設定</h2>
                        <p>アプリのホスティング環境とストレージ設定を管理します。</p>

                        <div className="settings-grid">
                            <div className="setting-group">
                                <h3>ホスティング環境</h3>
                                <div className="form-group">
                                    <label>ホスティングタイプ</label>
                                    <select className="form-input" defaultValue="cloudflare-r2">
                                        <option value="cloudflare-r2">Cloudflare R2（推奨）</option>
                                        <option value="on-premise">オンプレミス（社内サーバー）</option>
                                        <option value="custom">カスタム</option>
                                    </select>
                                </div>
                                <div className="form-group">
                                    <label>APIエンドポイント</label>
                                    <input
                                        type="text"
                                        className="form-input"
                                        placeholder="例: https://api.example.lg.jp"
                                        disabled
                                    />
                                    <small>※ フロントエンドのみの場合は空欄</small>
                                </div>
                            </div>

                            <div className="setting-group">
                                <h3>ストレージ設定</h3>
                                <div className="form-group">
                                    <label>ストレージタイプ</label>
                                    <select className="form-input" defaultValue="r2">
                                        <option value="r2">Cloudflare R2</option>
                                        <option value="local">ローカル</option>
                                        <option value="s3">AWS S3</option>
                                    </select>
                                </div>
                                <div className="form-group">
                                    <label>バケット名</label>
                                    <input
                                        type="text"
                                        className="form-input"
                                        defaultValue="synapse-attachments"
                                    />
                                </div>
                            </div>

                            <div className="setting-group">
                                <h3>メールサーバー接続</h3>
                                <p className="setting-desc">職場の独自ドメインメールサーバーに接続します。</p>
                                <div className="form-row">
                                    <div className="form-group">
                                        <label>IMAPホスト</label>
                                        <input type="text" className="form-input" placeholder="mail.example.lg.jp" />
                                    </div>
                                    <div className="form-group">
                                        <label>IMAPポート</label>
                                        <input type="number" className="form-input" defaultValue={993} />
                                    </div>
                                </div>
                                <div className="form-row">
                                    <div className="form-group">
                                        <label>SMTPホスト</label>
                                        <input type="text" className="form-input" placeholder="smtp.example.lg.jp" />
                                    </div>
                                    <div className="form-group">
                                        <label>SMTPポート</label>
                                        <input type="number" className="form-input" defaultValue={587} />
                                    </div>
                                </div>
                                <div className="form-group">
                                    <label>ドメイン</label>
                                    <input type="text" className="form-input" placeholder="example.lg.jp" />
                                </div>
                                <div className="form-group">
                                    <label className="checkbox-label">
                                        <input type="checkbox" defaultChecked />
                                        SSL/TLSを使用
                                    </label>
                                </div>
                            </div>
                        </div>

                        <div className="setting-actions">
                            <button className="btn-secondary">接続テスト</button>
                            <button className="btn-primary">設定を保存</button>
                        </div>

                        <div className="deploy-info">
                            <h3>📦 デプロイ情報</h3>
                            <p>Cloudflare R2へのデプロイは以下のコマンドで行います：</p>
                            <pre className="code-block">./deploy.sh production</pre>
                            <p className="info-text">
                                ※ 事前に <code>npm install -g wrangler</code> と <code>wrangler login</code> が必要です。
                            </p>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}
