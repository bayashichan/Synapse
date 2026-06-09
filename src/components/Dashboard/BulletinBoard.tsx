import { useState } from 'react'
import './BulletinBoard.css'
import FilePreviewModal from '../Common/FilePreviewModal'

interface Attachment {
    name: string
    type: 'pdf' | 'xlsx' | 'docx' | 'pptx' | 'image'
}

interface Announcement {
    id: number
    title: string
    content: string
    date: string
    priority: 'urgent' | 'high' | 'normal'
    pinned?: boolean
    author: string
    attachments?: Attachment[]
}

const DEPARTMENTS = ['総務課', '財政課', '情報システム課', '管財課', '人事課', '企画課', '市民課', '保健福祉課']

const INITIAL_ANNOUNCEMENTS: Announcement[] = [
    {
        id: 1,
        title: '【緊急】インフルエンザ流行に伴う注意喚起について',
        content: '職員各位\n\n標記の件について、市内で急激な感染拡大が確認されております。\n\n【予防対策】\n・手洗い・うがいの徹底\n・マスクの着用\n・発熱時は無理な出勤を控える\n\n詳細は添付資料をご確認ください。',
        date: '2024/12/21',
        priority: 'urgent',
        pinned: true,
        author: '保健福祉課',
        attachments: [
            { name: 'インフルエンザ対策マニュアル.pdf', type: 'pdf' },
            { name: '感染状況グラフ.xlsx', type: 'xlsx' }
        ]
    },
    {
        id: 2,
        title: '年末年始の業務について',
        content: '年末年始の業務について下記の通りお知らせします。\n\n【閉庁期間】\n12月29日（日）～ 1月3日（金）\n\n【最終出勤日】\n12月28日（土）17:00まで\n\n年明けは1月6日（月）より通常業務となります。',
        date: '2024/12/20',
        priority: 'high',
        pinned: false,
        author: '総務課',
        attachments: [
            { name: '年末年始勤務表.xlsx', type: 'xlsx' }
        ]
    },
    {
        id: 3,
        title: '令和7年度予算編成スケジュールのお知らせ',
        content: '各課担当者様\n\n令和7年度の予算編成スケジュールについてお知らせいたします。\n\n【予算要求書提出期限】\n1月15日（水）17:00\n\n【ヒアリング実施期間】\n1月20日（月）～ 2月7日（金）\n\n添付の様式を使用してご提出ください。',
        date: '2024/12/18',
        priority: 'high',
        author: '財政課',
        attachments: [
            { name: '予算要求書様式.xlsx', type: 'xlsx' },
            { name: '記入例.pdf', type: 'pdf' }
        ]
    },
    {
        id: 4,
        title: 'システムメンテナンスのお知らせ（12/28）',
        content: '12月28日（土）の終業後、サーバーメンテナンスを実施いたします。\n\n【日時】\n12月28日（土）18:00 ～ 22:00（予定）\n\n【影響範囲】\n・グループウェア\n・ファイルサーバー\n・庁内ポータル\n\nメンテナンス中は上記システムにアクセスできません。\nご不便をおかけしますが、ご協力をお願いいたします。',
        date: '2024/12/15',
        priority: 'normal',
        author: '情報システム課'
    },
    {
        id: 5,
        title: '職員研修のご案内',
        content: '全職員対象の研修を下記の通り開催いたします。\n\n【研修名】\nDX推進基礎研修\n\n【日時】\n1月25日（土）10:00 ～ 16:00\n\n【場所】\n本庁舎 大会議室\n\n【申込期限】\n1月10日（金）まで\n\n詳細は添付資料をご確認ください。',
        date: '2024/12/10',
        priority: 'normal',
        author: '人事課',
        attachments: [
            { name: '研修案内.pdf', type: 'pdf' }
        ]
    },
]

export default function BulletinBoard() {
    const [announcements, setAnnouncements] = useState<Announcement[]>(INITIAL_ANNOUNCEMENTS)
    const [showModal, setShowModal] = useState(false)
    const [showDetailModal, setShowDetailModal] = useState(false)
    const [selectedAnnouncement, setSelectedAnnouncement] = useState<Announcement | null>(null)
    const [previewFile, setPreviewFile] = useState<{ name: string, type: string } | null>(null)

    const [newPost, setNewPost] = useState({
        title: '',
        content: '',
        author: '総務課',
        priority: 'normal' as 'urgent' | 'high' | 'normal',
        attachments: [] as Attachment[]
    })

    const getPriorityClass = (priority: string) => {
        switch (priority) {
            case 'urgent': return 'priority-urgent'
            case 'high': return 'priority-high'
            case 'normal': return 'priority-normal'
            default: return ''
        }
    }

    const getPriorityLabel = (priority: string) => {
        switch (priority) {
            case 'urgent': return '緊急'
            case 'high': return '重要'
            default: return ''
        }
    }

    const openDetail = (announcement: Announcement) => {
        setSelectedAnnouncement(announcement)
        setShowDetailModal(true)
    }

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault()
        if (!newPost.title.trim()) {
            alert('タイトルを入力してください')
            return
        }

        const post: Announcement = {
            id: Date.now(),
            title: newPost.title,
            content: newPost.content,
            date: new Date().toLocaleDateString('ja-JP'),
            priority: newPost.priority,
            author: newPost.author,
            pinned: newPost.priority === 'urgent',
            attachments: newPost.attachments.length > 0 ? newPost.attachments : undefined
        }

        setAnnouncements([post, ...announcements])
        setShowModal(false)
        setNewPost({ title: '', content: '', author: '総務課', priority: 'normal', attachments: [] })
        alert('掲示板に投稿しました')
    }

    const handleAddAttachment = () => {
        // For demo: add mock attachment
        const mockFiles = [
            { name: '添付資料.pdf', type: 'pdf' as const },
            { name: 'データ一覧.xlsx', type: 'xlsx' as const },
            { name: '説明書.docx', type: 'docx' as const }
        ]
        const randomFile = mockFiles[newPost.attachments.length % mockFiles.length]
        setNewPost({
            ...newPost,
            attachments: [...newPost.attachments, randomFile]
        })
    }

    const removeAttachment = (index: number) => {
        setNewPost({
            ...newPost,
            attachments: newPost.attachments.filter((_, i) => i !== index)
        })
    }

    const getFileIcon = (type: string) => {
        switch (type) {
            case 'pdf': return '📄'
            case 'xlsx': return '📊'
            case 'docx': return '📝'
            case 'pptx': return '📑'
            case 'image': return '🖼️'
            default: return '📎'
        }
    }

    return (
        <div className="card bulletin-board">
            <div className="card-header">
                <div className="header-left">
                    <h3 className="card-title">📢 掲示板</h3>
                </div>
                <div className="header-actions">
                    <button className="btn-add-post" onClick={() => setShowModal(true)}>+ 投稿</button>
                    <button className="btn btn-ghost text-sm">すべて見る</button>
                </div>
            </div>
            <div className="bulletin-list">
                {announcements.map((item, index) => (
                    <div
                        key={item.id}
                        className={`bulletin-item ${getPriorityClass(item.priority)} ${item.pinned ? 'pinned' : ''}`}
                        style={{ animationDelay: `${index * 50}ms`, cursor: 'pointer' }}
                        onClick={() => openDetail(item)}
                    >
                        <div className="bulletin-icon">
                            {item.priority === 'urgent' ? '🚨' : (item.priority === 'high' ? '⚠️' : '📄')}
                        </div>
                        <div className="bulletin-content">
                            <div className="bulletin-header-row">
                                {item.priority !== 'normal' && (
                                    <span className={`priority-badge ${item.priority}`}>
                                        {getPriorityLabel(item.priority)}
                                    </span>
                                )}
                                <h4 className="bulletin-title">{item.title}</h4>
                            </div>
                            <div className="bulletin-meta">
                                <span className="bulletin-author">{item.author}</span>
                                <span className="bulletin-date">{item.date}</span>
                                {item.attachments && item.attachments.length > 0 && (
                                    <span className="bulletin-attachment-badge">📎 {item.attachments.length}</span>
                                )}
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* 詳細モーダル */}
            {showDetailModal && selectedAnnouncement && (
                <div className="bulletin-modal-overlay">
                    <div className="bulletin-modal bulletin-detail-modal">
                        <div className="modal-header">
                            <h3>{selectedAnnouncement.title}</h3>
                            <button className="close-btn" onClick={() => setShowDetailModal(false)}>×</button>
                        </div>
                        <div className="modal-body">
                            <div className="detail-meta">
                                <span className={`priority-badge ${selectedAnnouncement.priority}`}>
                                    {selectedAnnouncement.priority === 'urgent' ? '緊急' :
                                        selectedAnnouncement.priority === 'high' ? '重要' : '通常'}
                                </span>
                                <span className="meta-author">{selectedAnnouncement.author}</span>
                                <span className="meta-date">{selectedAnnouncement.date}</span>
                            </div>
                            <div className="detail-content">
                                <pre>{selectedAnnouncement.content}</pre>
                            </div>
                            {selectedAnnouncement.attachments && selectedAnnouncement.attachments.length > 0 && (
                                <div className="detail-attachments">
                                    <h4>添付ファイル</h4>
                                    <div className="attachment-list">
                                        {selectedAnnouncement.attachments.map((file, i) => (
                                            <div key={i} className="attachment-item">
                                                <span className="file-icon">{getFileIcon(file.type)}</span>
                                                <span className="file-name">{file.name}</span>
                                                <button
                                                    className="btn-preview"
                                                    onClick={() => setPreviewFile(file)}
                                                >
                                                    プレビュー
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                        <div className="modal-footer">
                            <button className="btn btn-secondary" onClick={() => setShowDetailModal(false)}>閉じる</button>
                        </div>
                    </div>
                </div>
            )}

            {/* 投稿モーダル */}
            {showModal && (
                <div className="bulletin-modal-overlay">
                    <div className="bulletin-modal">
                        <div className="modal-header">
                            <h3>掲示板に投稿</h3>
                            <button className="close-btn" onClick={() => setShowModal(false)}>×</button>
                        </div>
                        <form onSubmit={handleSubmit} className="modal-body">
                            <div className="form-group">
                                <label>タイトル <span className="required">*</span></label>
                                <input
                                    type="text"
                                    value={newPost.title}
                                    onChange={(e) => setNewPost({ ...newPost, title: e.target.value })}
                                    placeholder="投稿タイトルを入力"
                                    required
                                />
                            </div>
                            <div className="form-group">
                                <label>内容</label>
                                <textarea
                                    value={newPost.content}
                                    onChange={(e) => setNewPost({ ...newPost, content: e.target.value })}
                                    placeholder="投稿内容を入力..."
                                    rows={6}
                                />
                            </div>
                            <div className="form-row">
                                <div className="form-group half">
                                    <label>投稿名義 (所属)</label>
                                    <select
                                        value={newPost.author}
                                        onChange={(e) => setNewPost({ ...newPost, author: e.target.value })}
                                    >
                                        {DEPARTMENTS.map(dept => (
                                            <option key={dept} value={dept}>{dept}</option>
                                        ))}
                                    </select>
                                    <p className="help-text">※個人名では投稿できません</p>
                                </div>
                                <div className="form-group half">
                                    <label>重要度</label>
                                    <select
                                        value={newPost.priority}
                                        onChange={(e) => setNewPost({ ...newPost, priority: e.target.value as any })}
                                    >
                                        <option value="normal">無印 (通常)</option>
                                        <option value="high">重要</option>
                                        <option value="urgent">緊急</option>
                                    </select>
                                </div>
                            </div>
                            <div className="form-group">
                                <label>添付ファイル</label>
                                <div className="attachments-section">
                                    {newPost.attachments.map((file, i) => (
                                        <div key={i} className="attachment-chip">
                                            <span>{getFileIcon(file.type)} {file.name}</span>
                                            <button type="button" onClick={() => removeAttachment(i)}>×</button>
                                        </div>
                                    ))}
                                    <button
                                        type="button"
                                        className="btn-add-attachment"
                                        onClick={handleAddAttachment}
                                    >
                                        + ファイルを追加
                                    </button>
                                </div>
                            </div>
                            <div className="modal-footer">
                                <button type="button" className="btn-cancel" onClick={() => setShowModal(false)}>キャンセル</button>
                                <button type="submit" className="btn-submit">投稿する</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* File Preview Modal */}
            {previewFile && (
                <FilePreviewModal
                    file={{ name: previewFile.name, type: previewFile.type }}
                    onClose={() => setPreviewFile(null)}
                />
            )}
        </div>
    )
}
