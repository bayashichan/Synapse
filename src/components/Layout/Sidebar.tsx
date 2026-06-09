import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import './Sidebar.css'

// アイコンコンポーネント（SVG）
const DashboardIcon = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <rect x="3" y="3" width="7" height="7" rx="1" />
        <rect x="14" y="3" width="7" height="7" rx="1" />
        <rect x="3" y="14" width="7" height="7" rx="1" />
        <rect x="14" y="14" width="7" height="7" rx="1" />
    </svg>
)

const ChatIcon = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
    </svg>
)

const MailIcon = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <rect x="2" y="4" width="20" height="16" rx="2" />
        <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
    </svg>
)

const WorkflowIcon = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M16 3h5v5M8 3H3v5M3 16v5h5M16 21h5v-5" />
        <path d="M21 3 3 21" />
    </svg>
)

const BookingIcon = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
        <line x1="16" y1="2" x2="16" y2="6" />
        <line x1="8" y1="2" x2="8" y2="6" />
        <line x1="3" y1="10" x2="21" y2="10" />
    </svg>
)

const AdminIcon = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <circle cx="12" cy="12" r="3" />
        <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
    </svg>
)

const LogoutIcon = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
        <polyline points="16 17 21 12 16 7" />
        <line x1="21" y1="12" x2="9" y2="12" />
    </svg>
)

interface NavItem {
    path: string
    label: string
    icon: React.ReactNode
    badge?: number
    adminOnly?: boolean
}

interface SidebarProps {
    chatCount?: number
    mailCount?: number
    workflowCount?: number
}

export default function Sidebar({ chatCount = 3, mailCount = 5, workflowCount = 2 }: SidebarProps) {
    const { user, logout } = useAuth()
    const navigate = useNavigate()

    const navItems: NavItem[] = [
        { path: '/dashboard', label: 'ダッシュボード', icon: <DashboardIcon /> },
        { path: '/chat', label: '庁内チャット', icon: <ChatIcon />, badge: chatCount },
        { path: '/mail', label: '外部メール', icon: <MailIcon />, badge: mailCount },
        { path: '/workflow', label: '決裁・回覧', icon: <WorkflowIcon />, badge: workflowCount },
        { path: '/booking', label: '設備予約', icon: <BookingIcon /> },
        { path: '/admin', label: '管理', icon: <AdminIcon />, adminOnly: true },
    ]

    // 管理者のみ管理メニューを表示
    const visibleNavItems = navItems.filter(item =>
        !item.adminOnly || user?.role === 'admin'
    )

    const handleLogout = () => {
        logout()
        navigate('/login')
    }

    return (
        <aside className="sidebar">
            {/* ロゴ */}
            <div className="sidebar-logo">
                <div className="logo-icon">
                    <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
                        <circle cx="16" cy="16" r="14" stroke="url(#logoGradient)" strokeWidth="2" />
                        <circle cx="16" cy="16" r="6" fill="url(#logoGradient)" />
                        <defs>
                            <linearGradient id="logoGradient" x1="0" y1="0" x2="32" y2="32">
                                <stop stopColor="#38b2ac" />
                                <stop offset="1" stopColor="#4299e1" />
                            </linearGradient>
                        </defs>
                    </svg>
                </div>
                <span className="logo-text">Synapse</span>
            </div>

            {/* ナビゲーション */}
            <nav className="sidebar-nav">
                {visibleNavItems.map((item) => (
                    <NavLink
                        key={item.path}
                        to={item.path}
                        className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
                    >
                        <span className="nav-icon">{item.icon}</span>
                        <span className="nav-label">{item.label}</span>
                        {item.badge && item.badge > 0 && (
                            <span className="nav-badge">{item.badge}</span>
                        )}
                    </NavLink>
                ))}
            </nav>

            {/* ユーザー情報 */}
            <div className="sidebar-user">
                <div className="user-avatar">
                    <span>{user?.avatar || user?.name?.charAt(0) || '?'}</span>
                </div>
                <div className="user-info">
                    <span className="user-name">{user?.name || 'ゲスト'}</span>
                    <span className="user-dept">{user?.department || ''}</span>
                </div>
                <button className="logout-btn" onClick={handleLogout} title="ログアウト">
                    <LogoutIcon />
                </button>
            </div>
        </aside>
    )
}
