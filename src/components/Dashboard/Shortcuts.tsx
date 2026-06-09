import { Link } from 'react-router-dom'
import './Shortcuts.css'

interface ShortcutItem {
    icon: string
    label: string
    path: string
    color: string
}

export default function Shortcuts() {
    const shortcuts: ShortcutItem[] = [
        { icon: '📝', label: '新規起案', path: '/workflow', color: '#38b2ac' },
        { icon: '📅', label: '設備予約', path: '/booking', color: '#4299e1' },
        { icon: '📨', label: 'メール作成', path: '/mail', color: '#ed8936' },
        { icon: '👥', label: 'グループ', path: '/chat', color: '#9f7aea' },
    ]

    return (
        <div className="card shortcuts-widget">
            <div className="card-header">
                <h3 className="card-title">⚡ ショートカット</h3>
            </div>
            <div className="shortcuts-grid">
                {shortcuts.map((item) => (
                    <Link
                        key={item.label}
                        to={item.path}
                        className="shortcut-item"
                        style={{ '--accent-color': item.color } as React.CSSProperties}
                    >
                        <span className="shortcut-icon">{item.icon}</span>
                        <span className="shortcut-label">{item.label}</span>
                    </Link>
                ))}
            </div>
        </div>
    )
}
