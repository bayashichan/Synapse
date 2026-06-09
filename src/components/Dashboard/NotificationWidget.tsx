import { Link } from 'react-router-dom'
import './NotificationWidget.css'

interface NotificationItem {
    type: 'chat' | 'mail' | 'workflow'
    label: string
    count: number
    path: string
    color: string
}

export default function NotificationWidget() {
    const notifications: NotificationItem[] = [
        { type: 'chat', label: '未読チャット', count: 3, path: '/chat', color: '#38b2ac' },
        { type: 'mail', label: '未読メール', count: 5, path: '/mail', color: '#4299e1' },
        { type: 'workflow', label: '承認待ち', count: 2, path: '/workflow', color: '#ed8936' },
    ]

    return (
        <div className="card notification-widget">
            <div className="card-header">
                <h3 className="card-title">通知</h3>
            </div>
            <div className="notification-list">
                {notifications.map((item) => (
                    <Link key={item.type} to={item.path} className="notification-item">
                        <div
                            className="notification-indicator"
                            style={{ backgroundColor: item.color }}
                        />
                        <span className="notification-label">{item.label}</span>
                        <span className="notification-count" style={{ backgroundColor: item.color }}>
                            {item.count}
                        </span>
                    </Link>
                ))}
            </div>
        </div>
    )
}
