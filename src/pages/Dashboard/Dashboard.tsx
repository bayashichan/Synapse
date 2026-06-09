import BulletinBoard from '../../components/Dashboard/BulletinBoard'
import FormLibrary from '../../components/Dashboard/FormLibrary'
import NotificationWidget from '../../components/Dashboard/NotificationWidget'
import Shortcuts from '../../components/Dashboard/Shortcuts'
import './Dashboard.css'

export default function Dashboard() {
    return (
        <div className="dashboard">
            <header className="dashboard-header">
                <h1>ダッシュボード</h1>
                <p className="dashboard-date">
                    {new Date().toLocaleDateString('ja-JP', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                        weekday: 'long'
                    })}
                </p>
            </header>

            <div className="dashboard-grid">
                {/* 通知ウィジェット */}
                <div className="dashboard-item notifications">
                    <NotificationWidget />
                </div>

                {/* 掲示板 */}
                <div className="dashboard-item bulletin">
                    <BulletinBoard />
                </div>

                {/* ショートカット */}
                <div className="dashboard-item shortcuts">
                    <Shortcuts />
                </div>

                {/* 様式ダウンロード */}
                <div className="dashboard-item forms">
                    <FormLibrary />
                </div>
            </div>
        </div>
    )
}
