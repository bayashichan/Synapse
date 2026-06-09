import { useState } from 'react'
import { linkifyText } from '../../utils/linkify'
import FilePreviewModal from '../../components/Common/FilePreviewModal'
import { getEmployees } from '../../data/employees'
import { getAllGroups, getCustomGroups, addCustomGroup, deleteCustomGroup } from '../../data/groups'
import type { ContactGroup } from '../../data/groups'
import './Mail.css'

// デフォルト署名
const DEFAULT_SIGNATURE = `
--
○○市役所
田中 太郎
TEL: 000-000-0000
Email: tanaka@example.lg.jp`

interface Email {
    id: number
    from: string
    fromEmail: string
    to?: string
    cc?: string[]
    bcc?: string[]
    subject: string
    preview: string
    body: string
    date: string
    time: string
    read: boolean
    starred: boolean
    hasAttachment: boolean
    attachments?: { name: string; size: string; type: string }[]
    folder: 'inbox' | 'sent' | 'draft' | 'trash'
}

// Recipient interface
interface Recipient {
    email: string
    name: string
    department?: string
}

// 共通職員データからアドレス帳を生成
const getAddressBook = (): Recipient[] => {
    return getEmployees().map(e => ({
        email: e.email,
        name: e.name,
        department: e.department
    }))
}


export default function Mail() {
    const [selectedEmail, setSelectedEmail] = useState<number | null>(null)
    const [activeFolder, setActiveFolder] = useState<string>('inbox')
    const [composeOpen, setComposeOpen] = useState(false)

    // 作成フォームの状態
    const [toRecipients, setToRecipients] = useState<Recipient[]>([])
    const [ccRecipients, setCcRecipients] = useState<Recipient[]>([])
    const [bccRecipients, setBccRecipients] = useState<Recipient[]>([])
    const [showCc, setShowCc] = useState(false)
    const [showBcc, setShowBcc] = useState(false)
    const [toInput, setToInput] = useState('')
    const [ccInput, setCcInput] = useState('')
    const [bccInput, setBccInput] = useState('')
    const [showToSuggestions, setShowToSuggestions] = useState(false)
    const [showCcSuggestions, setShowCcSuggestions] = useState(false)
    const [showBccSuggestions, setShowBccSuggestions] = useState(false)
    const [mailSubject, setMailSubject] = useState('')
    const [mailBody, setMailBody] = useState('')

    // 署名機能
    const [signature, setSignature] = useState(() => {
        const saved = localStorage.getItem('mail_signature')
        return saved !== null ? saved : DEFAULT_SIGNATURE
    })
    const [signatureEnabled, setSignatureEnabled] = useState(() => {
        return localStorage.getItem('mail_signature_enabled') !== 'false'
    })
    const [showSignatureSettings, setShowSignatureSettings] = useState(false)
    const [editingSignature, setEditingSignature] = useState(signature)

    // Email search
    const [emailSearchQuery, setEmailSearchQuery] = useState('')

    // アドレス帳選択モーダル
    const [showAddressBookModal, setShowAddressBookModal] = useState(false)
    const [addressBookTarget, setAddressBookTarget] = useState<'to' | 'cc' | 'bcc'>('to')
    const [addressBookSearch, setAddressBookSearch] = useState('')
    const [selectedPreset, setSelectedPreset] = useState<string>('all')

    const [previewFile, setPreviewFile] = useState<{ name: string, type: string } | null>(null)

    const folders = [
        { id: 'inbox', label: '受信トレイ', icon: '📥', count: 4 },
        { id: 'sent', label: '送信済み', icon: '📤', count: 0 },
        { id: 'draft', label: '下書き', icon: '📝', count: 1 },
        { id: 'starred', label: 'スター付き', icon: '⭐', count: 2 },
        { id: 'trash', label: 'ゴミ箱', icon: '🗑️', count: 0 },
    ]

    const emails: Email[] = [
        {
            id: 1,
            from: '株式会社ABC 営業部',
            fromEmail: 'sales@abc-corp.co.jp',
            subject: '【ご連絡】令和6年度契約更新について',
            preview: 'いつもお世話になっております。標記の件について、下記の通りご連絡申し上げます...',
            body: `いつもお世話になっております。

株式会社ABC 営業部の山田でございます。

標記の件について、下記の通りご連絡申し上げます。

令和6年度の契約更新につきまして、添付の資料をご確認いただき、
ご不明点等ございましたらお気軽にお問い合わせください。

よろしくお願いいたします。

---
株式会社ABC 営業部
山田 太郎
TEL: 03-1234-5678`,
            date: '12/23',
            time: '14:30',
            read: false,
            starred: true,
            hasAttachment: true,
            attachments: [
                { name: '契約更新_見積書.pdf', size: '245KB', type: 'pdf' },
                { name: '契約条件一覧.xlsx', size: '128KB', type: 'xlsx' },
            ],
            folder: 'inbox',
        },
        {
            id: 2,
            from: '○○市役所 総務部',
            fromEmail: 'soumu@city.example.lg.jp',
            subject: 'Re: 合同研修会の日程調整',
            preview: 'ご連絡ありがとうございます。ご提案いただいた日程で問題ございません...',
            body: `ご連絡ありがとうございます。

ご提案いただいた日程で問題ございません。
参加者リストを添付いたしますので、ご確認ください。

研修の詳細はこちら：https://www.example.lg.jp/training/2024

当日はよろしくお願いいたします。`,
            date: '12/23',
            time: '11:20',
            read: false,
            starred: false,
            hasAttachment: false,
            folder: 'inbox',
        },
        {
            id: 3,
            from: 'システム管理者',
            fromEmail: 'admin@example.lg.jp',
            subject: 'セキュリティアップデートのお知らせ',
            preview: '本日、セキュリティパッチを適用いたしました。特に作業は必要ありません...',
            body: `お疲れ様です。情報システム課です。

本日、セキュリティパッチを適用いたしました。
特に作業は必要ありませんが、動作に問題がある場合は
ご連絡ください。

情報システム課`,
            date: '12/22',
            time: '09:00',
            read: true,
            starred: false,
            hasAttachment: false,
            folder: 'inbox',
        },
        {
            id: 4,
            from: '△△コンサルティング',
            fromEmail: 'contact@consulting.co.jp',
            subject: 'DX推進支援サービスのご案内',
            preview: '貴庁のデジタルトランスフォーメーション推進をサポートする新サービスを...',
            body: `貴庁のデジタルトランスフォーメーション推進をサポートする
新サービスをご案内いたします。

詳細は添付資料をご覧ください。`,
            date: '12/18',
            time: '15:45',
            read: true,
            starred: true,
            hasAttachment: true,
            attachments: [
                { name: 'DX推進サービス資料.pdf', size: '2.1MB', type: 'pdf' },
            ],
            folder: 'inbox',
        },
    ]

    const filteredEmails = emails.filter(e => {
        // フォルダフィルター
        let matches = false
        if (activeFolder === 'starred') {
            matches = e.starred
        } else {
            matches = e.folder === activeFolder
        }

        // 検索フィルター
        if (matches && emailSearchQuery.trim()) {
            const query = emailSearchQuery.toLowerCase()
            matches = e.subject.toLowerCase().includes(query) ||
                e.body.toLowerCase().includes(query) ||
                e.from.toLowerCase().includes(query) ||
                e.fromEmail.toLowerCase().includes(query)
        }

        return matches
    })

    const selectedEmailData = emails.find(e => e.id === selectedEmail)

    const getFileIcon = (type: string) => {
        switch (type) {
            case 'pdf': return '📄'
            case 'xlsx': return '📊'
            case 'docx': return '📝'
            default: return '📎'
        }
    }

    // 宛先検索
    const filterSuggestions = (input: string, excludeList: Recipient[]) => {
        if (!input) return []
        const excludeEmails = excludeList.map(r => r.email)
        return getAddressBook().filter((a: Recipient) =>
            !excludeEmails.includes(a.email) &&
            (a.name.includes(input) || a.email.includes(input) || (a.department && a.department.includes(input)))
        )
    }

    // 宛先追加
    const addRecipient = (recipient: Recipient, type: 'to' | 'cc' | 'bcc') => {
        if (type === 'to') {
            setToRecipients([...toRecipients, recipient])
            setToInput('')
            setShowToSuggestions(false)
        } else if (type === 'cc') {
            setCcRecipients([...ccRecipients, recipient])
            setCcInput('')
            setShowCcSuggestions(false)
        } else {
            setBccRecipients([...bccRecipients, recipient])
            setBccInput('')
            setShowBccSuggestions(false)
        }
    }

    // 宛先削除
    const removeRecipient = (email: string, type: 'to' | 'cc' | 'bcc') => {
        if (type === 'to') {
            setToRecipients(toRecipients.filter(r => r.email !== email))
        } else if (type === 'cc') {
            setCcRecipients(ccRecipients.filter(r => r.email !== email))
        } else {
            setBccRecipients(bccRecipients.filter(r => r.email !== email))
        }
    }

    // 作成フォームリセット
    const resetComposeForm = () => {
        setToRecipients([])
        setCcRecipients([])
        setBccRecipients([])
        setShowCc(false)
        setShowBcc(false)
        setToInput('')
        setCcInput('')
        setBccInput('')
        setMailSubject('')
        setMailBody('')
        setComposeOpen(false)
    }

    // アドレス帳を開く
    const openAddressBook = (target: 'to' | 'cc' | 'bcc') => {
        setAddressBookTarget(target)
        setAddressBookSearch('')
        setShowAddressBookModal(true)
    }

    // プリセットに応じたアドレス帳をフィルタリング
    const getFilteredAddressBook = () => {
        let contacts = getAddressBook()

        // プリセットでフィルタ
        if (selectedPreset === 'executive') {
            contacts = contacts.filter(c =>
                c.department && (c.department.includes('部長') || c.department.includes('課長'))
            )
        } else if (selectedPreset === 'soumu') {
            contacts = contacts.filter(c => c.department === '総務課')
        } else if (selectedPreset === 'kikaku') {
            contacts = contacts.filter(c => c.department === '企画課')
        } else if (selectedPreset === 'zaisei') {
            contacts = contacts.filter(c => c.department === '財政課')
        }

        // 検索でフィルタ
        if (addressBookSearch.trim()) {
            contacts = contacts.filter(c =>
                c.name.includes(addressBookSearch) ||
                c.email.includes(addressBookSearch) ||
                (c.department && c.department.includes(addressBookSearch))
            )
        }

        return contacts.slice(0, 50) // 最大50件
    }

    // アドレス帳から宛先に追加
    const addFromAddressBook = (recipient: Recipient) => {
        if (addressBookTarget === 'to') {
            if (!toRecipients.some(r => r.email === recipient.email)) {
                setToRecipients([...toRecipients, recipient])
            }
        } else if (addressBookTarget === 'cc') {
            if (!ccRecipients.some(r => r.email === recipient.email)) {
                setCcRecipients([...ccRecipients, recipient])
            }
        } else if (addressBookTarget === 'bcc') {
            if (!bccRecipients.some(r => r.email === recipient.email)) {
                setBccRecipients([...bccRecipients, recipient])
            }
        }
    }

    // グループ全員を宛先に追加
    const addAllFromGroup = (recipients: Recipient[]) => {
        if (addressBookTarget === 'to') {
            const newRecipients = recipients.filter(r => !toRecipients.some(t => t.email === r.email))
            setToRecipients([...toRecipients, ...newRecipients])
        } else if (addressBookTarget === 'cc') {
            const newRecipients = recipients.filter(r => !ccRecipients.some(t => t.email === r.email))
            setCcRecipients([...ccRecipients, ...newRecipients])
        } else if (addressBookTarget === 'bcc') {
            const newRecipients = recipients.filter(r => !bccRecipients.some(t => t.email === r.email))
            setBccRecipients([...bccRecipients, ...newRecipients])
        }
    }

    // グループメンバーを取得
    const getGroupContacts = (groupId: string): Recipient[] => {
        const allContacts = getAddressBook()
        if (groupId === 'all') return allContacts
        if (groupId === 'executive') {
            return allContacts.filter(c => c.department && (c.department.includes('部長') || c.department.includes('課長')))
        }
        if (groupId === 'soumu') return allContacts.filter(c => c.department === '総務課')
        if (groupId === 'kikaku') return allContacts.filter(c => c.department === '企画課')
        if (groupId === 'zaisei') return allContacts.filter(c => c.department === '財政課')
        if (groupId === 'joho') return allContacts.filter(c => c.department === '情報システム課')
        if (groupId === 'shimin') return allContacts.filter(c => c.department === '市民課')
        return []
    }

    // 新規メール作成（署名付き）
    const openCompose = () => {
        setMailBody(signatureEnabled && signature ? `\n\n${signature}` : '')
        setComposeOpen(true)
    }

    // 署名設定を保存
    const saveSignatureSettings = () => {
        localStorage.setItem('mail_signature', editingSignature)
        localStorage.setItem('mail_signature_enabled', signatureEnabled.toString())
        setSignature(editingSignature)
        setShowSignatureSettings(false)
    }

    // 署名設定モーダルを開く
    const openSignatureSettings = () => {
        setEditingSignature(signature)
        setShowSignatureSettings(true)
    }

    return (
        <div className="mail-page modern">
            {/* サイドバー */}
            <aside className="mail-sidebar">
                <button className="compose-btn" onClick={openCompose}>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                        <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                    </svg>
                    <span>新規メール作成</span>
                </button>

                <nav className="mail-folders">
                    {folders.map((folder) => (
                        <button
                            key={folder.id}
                            className={`folder-item ${activeFolder === folder.id ? 'active' : ''}`}
                            onClick={() => {
                                setActiveFolder(folder.id)
                                setSelectedEmail(null)
                            }}
                        >
                            <span className="folder-icon">{folder.icon}</span>
                            <span className="folder-label">{folder.label}</span>
                            {folder.count > 0 && (
                                <span className="folder-count">{folder.count}</span>
                            )}
                        </button>
                    ))}
                </nav>

                <div className="mail-storage">
                    <div className="storage-label">ストレージ使用量</div>
                    <div className="storage-bar">
                        <div className="storage-fill" style={{ width: '35%' }} />
                    </div>
                    <div className="storage-text">3.5 GB / 10 GB</div>
                </div>

                <button className="signature-settings-btn" onClick={openSignatureSettings}>
                    ✍️ 署名設定
                </button>
            </aside>

            {/* メールリスト */}
            <div className="mail-list-container">
                <header className="mail-list-header">
                    <h2>{folders.find(f => f.id === activeFolder)?.label}</h2>
                    <div className="mail-list-actions">
                        <div className="mail-search-box">
                            <span className="search-icon">🔍</span>
                            <input
                                type="text"
                                className="mail-search-input"
                                placeholder="メールを検索..."
                                value={emailSearchQuery}
                                onChange={(e) => setEmailSearchQuery(e.target.value)}
                            />
                            {emailSearchQuery && (
                                <button
                                    className="search-clear-btn"
                                    onClick={() => setEmailSearchQuery('')}
                                >×</button>
                            )}
                        </div>
                        <button className="action-btn">
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <polyline points="1 4 1 10 7 10" />
                                <path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10" />
                            </svg>
                        </button>
                        <button className="action-btn">
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
                            </svg>
                        </button>
                    </div>
                </header>

                <div className="mail-list">
                    {filteredEmails.length === 0 ? (
                        <div className="empty-state">
                            <span className="empty-icon">📭</span>
                            <p>メールがありません</p>
                        </div>
                    ) : (
                        filteredEmails.map((email) => (
                            <div
                                key={email.id}
                                className={`mail-item ${!email.read ? 'unread' : ''} ${selectedEmail === email.id ? 'selected' : ''}`}
                                onClick={() => setSelectedEmail(email.id)}
                            >
                                <button
                                    className={`star-btn ${email.starred ? 'starred' : ''}`}
                                    onClick={(e) => {
                                        e.stopPropagation()
                                    }}
                                >
                                    {email.starred ? '★' : '☆'}
                                </button>
                                <div className="mail-item-content">
                                    <div className="mail-item-top">
                                        <span className="mail-from">{email.from}</span>
                                        <span className="mail-date">{email.date}</span>
                                    </div>
                                    <div className="mail-subject">
                                        {email.hasAttachment && <span className="attachment-icon">📎</span>}
                                        {email.subject}
                                    </div>
                                    <div className="mail-preview">{email.preview}</div>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>

            {/* メール詳細 */}
            <div className={`mail-detail ${selectedEmail ? 'open' : ''}`}>
                {selectedEmailData ? (
                    <>
                        <header className="mail-detail-header">
                            <button className="back-btn" onClick={() => setSelectedEmail(null)}>
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <polyline points="15 18 9 12 15 6" />
                                </svg>
                            </button>
                            <div className="mail-detail-actions">
                                <button className="action-btn" title="返信">
                                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                        <polyline points="9 17 4 12 9 7" />
                                        <path d="M20 18v-2a4 4 0 0 0-4-4H4" />
                                    </svg>
                                </button>
                                <button className="action-btn" title="転送">
                                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                        <polyline points="15 17 20 12 15 7" />
                                        <path d="M4 18v-2a4 4 0 0 1 4-4h12" />
                                    </svg>
                                </button>
                                <button className="action-btn" title="削除">
                                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                        <polyline points="3 6 5 6 21 6" />
                                        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                                    </svg>
                                </button>
                            </div>
                        </header>

                        <div className="mail-detail-content">
                            <h1 className="mail-detail-subject">{selectedEmailData.subject}</h1>

                            <div className="mail-detail-meta">
                                <div className="sender-avatar">
                                    {selectedEmailData.from.charAt(0)}
                                </div>
                                <div className="sender-info">
                                    <div className="sender-name">{selectedEmailData.from}</div>
                                    <div className="sender-email">{selectedEmailData.fromEmail}</div>
                                </div>
                                <div className="mail-detail-date">
                                    {selectedEmailData.date} {selectedEmailData.time}
                                </div>
                            </div>

                            {selectedEmailData.attachments && selectedEmailData.attachments.length > 0 && (
                                <div className="mail-attachments">
                                    <div className="attachments-header">
                                        <span>📎 添付ファイル ({selectedEmailData.attachments.length})</span>
                                    </div>
                                    <div className="attachments-list">
                                        {selectedEmailData.attachments.map((file, index) => (
                                            <div key={index} className="attachment-item">
                                                <span className="attachment-icon-large">{getFileIcon(file.type)}</span>
                                                <div className="attachment-info">
                                                    <span className="attachment-name">{file.name}</span>
                                                    <span className="attachment-size">{file.size}</span>
                                                </div>
                                                <button className="attachment-download">ダウンロード</button>
                                                <button className="attachment-preview" onClick={() => setPreviewFile(file)}>プレビュー</button>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            <div className="mail-body">
                                {selectedEmailData.body.split('\n').map((line, i) => (
                                    <p key={i}>{line ? linkifyText(line) : <br />}</p>
                                ))}
                            </div>

                            <div className="quick-reply">
                                <input type="text" placeholder="返信を入力..." className="quick-reply-input" />
                                <button className="quick-reply-btn">送信</button>
                            </div>
                        </div>
                    </>
                ) : (
                    <div className="no-email-selected">
                        <span className="no-email-icon">✉️</span>
                        <p>メールを選択してください</p>
                    </div>
                )}
            </div>

            {/* 作成モーダル（To/CC/BCC対応） */}
            {composeOpen && (
                <div className="compose-modal">
                    <div className="compose-window expanded">
                        <header className="compose-header">
                            <h3>新規メッセージ</h3>
                            <button className="close-btn" onClick={resetComposeForm}>×</button>
                        </header>
                        <div className="compose-body">
                            {/* To フィールド */}
                            <div className="compose-field recipient-field">
                                <label>To</label>
                                <div className="recipient-input-container">
                                    <div className="recipient-tags">
                                        {toRecipients.map(r => (
                                            <span key={r.email} className="recipient-tag">
                                                {r.name}
                                                <button onClick={() => removeRecipient(r.email, 'to')}>×</button>
                                            </span>
                                        ))}
                                        <input
                                            type="text"
                                            value={toInput}
                                            onChange={(e) => {
                                                setToInput(e.target.value)
                                                setShowToSuggestions(true)
                                            }}
                                            onFocus={() => setShowToSuggestions(true)}
                                            onBlur={() => setTimeout(() => setShowToSuggestions(false), 200)}
                                            placeholder={toRecipients.length === 0 ? "宛先を入力（複数可）" : ""}
                                        />
                                    </div>
                                    <div className="cc-bcc-buttons">
                                        <button className="btn-address-book" onClick={() => openAddressBook('to')} title="アドレス帳">📖</button>
                                        {!showCc && <button onClick={() => setShowCc(true)}>CC</button>}
                                        {!showBcc && <button onClick={() => setShowBcc(true)}>BCC</button>}
                                    </div>
                                    {showToSuggestions && toInput && (
                                        <div className="recipient-suggestions">
                                            {filterSuggestions(toInput, [...toRecipients, ...ccRecipients, ...bccRecipients]).map(s => (
                                                <div key={s.email} className="suggestion-item" onClick={() => addRecipient(s, 'to')}>
                                                    <span className="suggestion-name">{s.name}</span>
                                                    <span className="suggestion-email">{s.email}</span>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* CC フィールド */}
                            {showCc && (
                                <div className="compose-field recipient-field">
                                    <label>CC</label>
                                    <div className="recipient-input-container">
                                        <div className="recipient-tags">
                                            {ccRecipients.map(r => (
                                                <span key={r.email} className="recipient-tag">
                                                    {r.name}
                                                    <button onClick={() => removeRecipient(r.email, 'cc')}>×</button>
                                                </span>
                                            ))}
                                            <input
                                                type="text"
                                                value={ccInput}
                                                onChange={(e) => {
                                                    setCcInput(e.target.value)
                                                    setShowCcSuggestions(true)
                                                }}
                                                onFocus={() => setShowCcSuggestions(true)}
                                                onBlur={() => setTimeout(() => setShowCcSuggestions(false), 200)}
                                                placeholder=""
                                            />
                                        </div>
                                        {showCcSuggestions && ccInput && (
                                            <div className="recipient-suggestions">
                                                {filterSuggestions(ccInput, [...toRecipients, ...ccRecipients, ...bccRecipients]).map(s => (
                                                    <div key={s.email} className="suggestion-item" onClick={() => addRecipient(s, 'cc')}>
                                                        <span className="suggestion-name">{s.name}</span>
                                                        <span className="suggestion-email">{s.email}</span>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )}

                            {/* BCC フィールド */}
                            {showBcc && (
                                <div className="compose-field recipient-field">
                                    <label>BCC</label>
                                    <div className="recipient-input-container">
                                        <div className="recipient-tags">
                                            {bccRecipients.map(r => (
                                                <span key={r.email} className="recipient-tag bcc">
                                                    {r.name}
                                                    <button onClick={() => removeRecipient(r.email, 'bcc')}>×</button>
                                                </span>
                                            ))}
                                            <input
                                                type="text"
                                                value={bccInput}
                                                onChange={(e) => {
                                                    setBccInput(e.target.value)
                                                    setShowBccSuggestions(true)
                                                }}
                                                onFocus={() => setShowBccSuggestions(true)}
                                                onBlur={() => setTimeout(() => setShowBccSuggestions(false), 200)}
                                                placeholder=""
                                            />
                                        </div>
                                        {showBccSuggestions && bccInput && (
                                            <div className="recipient-suggestions">
                                                {filterSuggestions(bccInput, [...toRecipients, ...ccRecipients, ...bccRecipients]).map(s => (
                                                    <div key={s.email} className="suggestion-item" onClick={() => addRecipient(s, 'bcc')}>
                                                        <span className="suggestion-name">{s.name}</span>
                                                        <span className="suggestion-email">{s.email}</span>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )}

                            <div className="compose-field">
                                <label>件名</label>
                                <input
                                    type="text"
                                    value={mailSubject}
                                    onChange={(e) => setMailSubject(e.target.value)}
                                    placeholder="件名を入力"
                                />
                            </div>
                            <div className="compose-field">
                                <label>本文</label>
                                <textarea
                                    value={mailBody}
                                    onChange={(e) => setMailBody(e.target.value)}
                                    placeholder="メッセージを入力..."
                                    rows={12}
                                />
                            </div>
                        </div>
                        <footer className="compose-footer">
                            <button className="btn-attach">📎 ファイル添付</button>
                            <div className="compose-summary">
                                {toRecipients.length > 0 && (
                                    <span>To: {toRecipients.length}人</span>
                                )}
                                {ccRecipients.length > 0 && (
                                    <span>CC: {ccRecipients.length}人</span>
                                )}
                                {bccRecipients.length > 0 && (
                                    <span>BCC: {bccRecipients.length}人</span>
                                )}
                            </div>
                            <div className="compose-actions">
                                <button className="btn-draft">下書き保存</button>
                                <button
                                    className="btn-send"
                                    disabled={toRecipients.length === 0}
                                >
                                    送信
                                </button>
                            </div>
                        </footer>
                    </div>
                </div>
            )}

            {/* 署名設定モーダル */}
            {showSignatureSettings && (
                <div className="compose-modal">
                    <div className="compose-window signature-window">
                        <header className="compose-header">
                            <h3>署名設定</h3>
                            <button className="close-btn" onClick={() => setShowSignatureSettings(false)}>×</button>
                        </header>
                        <div className="compose-body">
                            <div className="signature-toggle">
                                <label className="toggle-label">
                                    <input
                                        type="checkbox"
                                        checked={signatureEnabled}
                                        onChange={(e) => setSignatureEnabled(e.target.checked)}
                                    />
                                    <span>メール作成時に署名を自動挿入する</span>
                                </label>
                            </div>
                            <div className="compose-field">
                                <label>署名内容</label>
                                <textarea
                                    value={editingSignature}
                                    onChange={(e) => setEditingSignature(e.target.value)}
                                    placeholder="署名を入力..."
                                    rows={8}
                                />
                            </div>
                            <div className="signature-preview">
                                <h4>プレビュー</h4>
                                <pre className="preview-content">{editingSignature}</pre>
                            </div>
                        </div>
                        <footer className="compose-footer">
                            <button className="btn-draft" onClick={() => setShowSignatureSettings(false)}>キャンセル</button>
                            <button className="btn-send" onClick={saveSignatureSettings}>保存</button>
                        </footer>
                    </div>
                </div>
            )}

            {/* File Preview Modal */}
            {previewFile && (
                <FilePreviewModal
                    file={previewFile}
                    onClose={() => setPreviewFile(null)}
                />
            )}

            {/* Address Book Modal */}
            {showAddressBookModal && (
                <div className="modal-overlay">
                    <div className="compose-window address-book-modal">
                        <header className="compose-header">
                            <h3>アドレス帳から選択 ({addressBookTarget === 'to' ? '宛先' : addressBookTarget === 'cc' ? 'CC' : 'BCC'})</h3>
                            <button className="close-btn" onClick={() => setShowAddressBookModal(false)}>×</button>
                        </header>
                        <div className="address-book-content">
                            <div className="address-book-sidebar">
                                <h4>プリセット</h4>
                                {getAllGroups().filter((g: ContactGroup) => g.isPreset).map((preset: ContactGroup) => {
                                    const groupContacts = getGroupContacts(preset.id)
                                    return (
                                        <div key={preset.id} className="preset-group-row">
                                            <button
                                                className={`preset-btn ${selectedPreset === preset.id ? 'active' : ''}`}
                                                onClick={() => setSelectedPreset(preset.id)}
                                            >
                                                <span className="preset-icon">{preset.icon}</span>
                                                <div className="preset-info">
                                                    <span className="preset-name">{preset.name}（{groupContacts.length}人）</span>
                                                    <span className="preset-desc">{preset.description}</span>
                                                </div>
                                            </button>
                                            <button
                                                className="btn-bulk-add"
                                                onClick={() => addAllFromGroup(groupContacts)}
                                                title="全員追加"
                                            >
                                                ＋全員
                                            </button>
                                        </div>
                                    )
                                })}
                                <h4 style={{ marginTop: '16px' }}>カスタムグループ</h4>
                                <button
                                    className="preset-btn add-custom-btn"
                                    onClick={() => {
                                        const name = prompt('新しいグループ名を入力:')
                                        if (name) {
                                            addCustomGroup({
                                                name,
                                                description: '個人で作成したグループ',
                                                icon: '📁',
                                                memberIds: [],
                                                createdBy: '渡辺 健太'
                                            })
                                            setSelectedPreset('all')
                                        }
                                    }}
                                >
                                    <span className="preset-icon">➕</span>
                                    <div className="preset-info">
                                        <span className="preset-name">新規作成</span>
                                    </div>
                                </button>
                                {getCustomGroups().map((custom: ContactGroup) => (
                                    <div key={custom.id} className="custom-group-item">
                                        <button
                                            className={`preset-btn ${selectedPreset === custom.id ? 'active' : ''}`}
                                            onClick={() => setSelectedPreset(custom.id)}
                                        >
                                            <span className="preset-icon">{custom.icon}</span>
                                            <div className="preset-info">
                                                <span className="preset-name">{custom.name}</span>
                                            </div>
                                        </button>
                                        <button
                                            className="btn-delete-custom"
                                            onClick={() => {
                                                if (confirm(`"${custom.name}"を削除しますか?`)) {
                                                    deleteCustomGroup(custom.id)
                                                    setSelectedPreset('all')
                                                }
                                            }}
                                        >🗑</button>
                                    </div>
                                ))}
                            </div>
                            <div className="address-book-list">
                                <input
                                    type="text"
                                    className="address-search"
                                    placeholder="名前、メール、部署で検索..."
                                    value={addressBookSearch}
                                    onChange={(e) => setAddressBookSearch(e.target.value)}
                                />
                                <div className="contact-list">
                                    {getFilteredAddressBook().map(contact => (
                                        <div key={contact.email} className="contact-item">
                                            <div className="contact-avatar">{contact.name.charAt(0)}</div>
                                            <div className="contact-info">
                                                <span className="contact-name">{contact.name}</span>
                                                <span className="contact-email">{contact.email}</span>
                                                {contact.department && (
                                                    <span className="contact-dept">{contact.department}</span>
                                                )}
                                            </div>
                                            <button
                                                className="btn-add-contact"
                                                onClick={() => addFromAddressBook(contact)}
                                            >
                                                追加
                                            </button>
                                        </div>
                                    ))}
                                    {getFilteredAddressBook().length === 0 && (
                                        <div className="no-contacts">該当する連絡先がありません</div>
                                    )}
                                </div>
                            </div>
                        </div>
                        <footer className="compose-footer">
                            <button className="btn-send" onClick={() => setShowAddressBookModal(false)}>完了</button>
                        </footer>
                    </div>
                </div>
            )}
        </div>
    )
}
