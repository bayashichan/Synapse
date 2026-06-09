import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import './Login.css'

export default function Login() {
    const [employeeId, setEmployeeId] = useState('')
    const [password, setPassword] = useState('')
    const [error, setError] = useState('')
    const [isLoading, setIsLoading] = useState(false)
    const { login } = useAuth()
    const navigate = useNavigate()

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setError('')
        setIsLoading(true)

        try {
            const success = await login(employeeId, password)
            if (success) {
                navigate('/dashboard')
            } else {
                setError('職員IDまたはパスワードが正しくありません')
            }
        } catch (err) {
            setError('ログインに失敗しました。もう一度お試しください。')
        } finally {
            setIsLoading(false)
        }
    }

    return (
        <div className="login-page">
            <div className="login-container">
                {/* ロゴ */}
                <div className="login-logo">
                    <svg width="60" height="60" viewBox="0 0 32 32" fill="none">
                        <circle cx="16" cy="16" r="14" stroke="url(#loginGradient)" strokeWidth="2" />
                        <circle cx="16" cy="16" r="6" fill="url(#loginGradient)" />
                        <defs>
                            <linearGradient id="loginGradient" x1="0" y1="0" x2="32" y2="32">
                                <stop stopColor="#38b2ac" />
                                <stop offset="1" stopColor="#4299e1" />
                            </linearGradient>
                        </defs>
                    </svg>
                    <h1>Synapse</h1>
                    <p className="login-subtitle">庁内ポータルシステム</p>
                </div>

                {/* ログインフォーム */}
                <form className="login-form" onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label htmlFor="employeeId">職員ID</label>
                        <input
                            type="text"
                            id="employeeId"
                            value={employeeId}
                            onChange={(e) => setEmployeeId(e.target.value)}
                            placeholder="職員IDを入力"
                            required
                            autoComplete="username"
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="password">パスワード</label>
                        <input
                            type="password"
                            id="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="パスワードを入力"
                            required
                            autoComplete="current-password"
                        />
                    </div>

                    {error && (
                        <div className="error-message">
                            <span>⚠️</span> {error}
                        </div>
                    )}

                    <button
                        type="submit"
                        className="login-btn"
                        disabled={isLoading}
                    >
                        {isLoading ? 'ログイン中...' : 'ログイン'}
                    </button>

                    <div className="login-help">
                        <button
                            type="button"
                            className="forgot-password-link"
                            onClick={() => alert('パスワードまたはIDをお忘れの場合は、システム管理者に直接お問い合わせください。\n\n※セキュリティのため、自動リセット機能は無効化されています。')}
                        >
                            パスワードをお忘れですか？
                        </button>
                    </div>
                </form>

                {/* デモ用ログイン情報 */}
                <div className="demo-info">
                    <p className="demo-title">📋 デモ用ログイン情報</p>
                    <div className="demo-credentials">
                        <div className="demo-item">
                            <span className="demo-label">一般ユーザー:</span>
                            <code>EMP001 / password123</code>
                        </div>
                        <div className="demo-item">
                            <span className="demo-label">管理者:</span>
                            <code>admin / admin</code>
                        </div>
                    </div>
                </div>

                <footer className="login-footer">
                    <p>© 2024 Synapse Portal System</p>
                </footer>
            </div>
        </div>
    )
}
