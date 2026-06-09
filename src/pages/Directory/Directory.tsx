import { useState } from 'react'
import './Directory.css'

// Shared Types (Admin.tsxのUser定義と合わせるか、簡易的にマッピングする)
interface AdminUser {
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

interface DirectoryUser {
    id: number
    name: string
    kana: string
    department: string
    position: string
    email: string
    status: 'online' | 'offline' | 'busy'
    phone?: string
}

export default function Directory() {
    const [searchTerm, setSearchTerm] = useState('')
    const [selectedDept, setSelectedDept] = useState<string>('all')

    // Load users from localStorage (shared with Admin)
    const [users] = useState<DirectoryUser[]>(() => {
        const saved = localStorage.getItem('synapse_users')
        if (!saved) return [] // Should allow mock fallback if empty?

        try {
            const adminUsers: AdminUser[] = JSON.parse(saved)
            // Map AdminUser to DirectoryUser
            return adminUsers.filter(u => u.status === 'active').map(u => ({
                id: u.id,
                name: u.name,
                kana: '', // Admin data doesn't have kana yet, use empty or placeholder
                department: u.department,
                position: u.position,
                email: u.email,
                status: 'online', // Mock status for now
                phone: `内線: ${100 + (u.id % 900)}` // Mock phone
            }))
        } catch (e) {
            console.error('Failed to load users for directory', e)
            return []
        }
    })

    const departments = Array.from(new Set(users.map(u => u.department)))

    const filteredUsers = users.filter(user => {
        const matchesSearch =
            user.name.includes(searchTerm) ||
            user.department.includes(searchTerm)

        const matchesDept = selectedDept === 'all' || user.department === selectedDept

        return matchesSearch && matchesDept
    })

    return (
        <div className="directory-page">
            <header className="directory-header">
                <div className="header-title">
                    <h1>職員名簿</h1>
                    <p>全職員の連絡先・所属一覧</p>
                </div>
                <div className="directory-search-area">
                    <div className="search-box">
                        <span className="search-icon">🔍</span>
                        <input
                            type="text"
                            placeholder="名前、部署で検索..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </div>
            </header>

            <div className="directory-content">
                <aside className="directory-sidebar">
                    <h3>部署フィルター</h3>
                    <ul>
                        <li
                            className={selectedDept === 'all' ? 'active' : ''}
                            onClick={() => setSelectedDept('all')}
                        >
                            すべて ({users.length})
                        </li>
                        {departments.map(dept => (
                            <li
                                key={dept}
                                className={selectedDept === dept ? 'active' : ''}
                                onClick={() => setSelectedDept(dept)}
                            >
                                {dept} ({users.filter(u => u.department === dept).length})
                            </li>
                        ))}
                    </ul>
                </aside>

                <main className="directory-grid">
                    {filteredUsers.length === 0 ? (
                        <div className="empty-state">
                            <p>該当する職員が見つかりません。</p>
                            <p className="sub-text">（管理画面でユーザーを追加してください）</p>
                        </div>
                    ) : (
                        filteredUsers.map(user => (
                            <div key={user.id} className="user-card">
                                <div className="user-card-header">
                                    <div className={`user-avatar ${user.status}`}>
                                        {user.name.charAt(0)}
                                        <span className={`status-dot ${user.status}`} />
                                    </div>
                                    <div className="user-info-primary">
                                        <h2>{user.name}</h2>
                                        <span className="kana">{user.department} {user.position}</span>
                                    </div>
                                </div>
                                <div className="user-card-body">
                                    <div className="info-row">
                                        <span className="label">所属</span>
                                        <span className="value dept-badge">{user.department}</span>
                                    </div>
                                    <div className="info-row">
                                        <span className="label">役職</span>
                                        <span className="value">{user.position}</span>
                                    </div>
                                    <div className="info-row">
                                        <span className="label">Mail</span>
                                        <span className="value email">{user.email}</span>
                                    </div>
                                    {user.phone && (
                                        <div className="info-row">
                                            <span className="label">TEL</span>
                                            <span className="value">{user.phone}</span>
                                        </div>
                                    )}
                                </div>
                                <div className="user-card-actions">
                                    <button className="action-btn chat" title="チャット">💬 Chat</button>
                                    <button className="action-btn email" title="メール">📧 Mail</button>
                                </div>
                            </div>
                        ))
                    )}
                </main>
            </div>
        </div>
    )
}
