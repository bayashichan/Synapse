import { useState, useRef, useEffect } from 'react'
import html2canvas from 'html2canvas'
import { linkifyText } from '../../utils/linkify'
import FilePreviewModal from '../../components/Common/FilePreviewModal'
import { getEmployees, DEPARTMENTS } from '../../data/employees'
import { getAllGroups, getCustomGroups, addCustomGroup, deleteCustomGroup } from '../../data/groups'
import type { ContactGroup } from '../../data/groups'
import './Chat.css'

interface ChatRoom {
    id: number
    name: string
    type: 'direct' | 'group'
    avatar: string
    members?: string[]
    lastMessage: string
    lastTime: string
    unread: number
    online?: boolean
}

interface Reaction {
    emoji: string
    count: number
    userIds: number[]
}

interface Message {
    id: number
    senderId: number
    senderName: string
    text: string
    time: string
    read: boolean
    file?: {
        name: string
        type: 'pdf' | 'xlsx' | 'docx' | 'pptx' | 'image'
        thumbnail?: string
    }
    replyTo?: {
        id: number
        text: string
        senderName: string
    }
    reactions?: Reaction[]
    mentions?: number[] // userIds
    isForwarded?: boolean
}

// Get all users from shared data
const getChatUsers = () => {
    return getEmployees().map(e => ({
        id: e.id,
        name: e.name,
        dept: e.department,
        kana: e.kana || '',
        email: e.email
    }))
}

const KANA_ROWS = [
    { label: 'あ', chars: ['あ', 'い', 'う', 'え', 'お'] },
    { label: 'か', chars: ['か', 'き', 'く', 'け', 'こ'] },
    { label: 'さ', chars: ['さ', 'し', 'す', 'せ', 'そ'] },
    { label: 'た', chars: ['た', 'ち', 'つ', 'て', 'と'] },
    { label: 'な', chars: ['な', 'に', 'ぬ', 'ね', 'の'] },
    { label: 'は', chars: ['は', 'ひ', 'ふ', 'へ', 'ほ'] },
    { label: 'ま', chars: ['ま', 'み', 'む', 'め', 'も'] },
    { label: 'や', chars: ['や', 'ゆ', 'よ'] },
    { label: 'ら', chars: ['ら', 'り', 'る', 'れ', 'ろ'] },
    { label: 'わ', chars: ['わ', 'を', 'ん'] }
]

export default function Chat() {
    const [selectedRoom, setSelectedRoom] = useState<number>(1)
    const [messageInput, setMessageInput] = useState('')
    const [activeTab, setActiveTab] = useState<'all' | 'direct' | 'group'>('all')
    const [replyingTo, setReplyingTo] = useState<Message | null>(null)
    const [mentionQuery, setMentionQuery] = useState<string | null>(null)
    const [showReactionPicker, setShowReactionPicker] = useState<number | null>(null)
    const messagesEndRef = useRef<HTMLDivElement>(null)
    const chatContainerRef = useRef<HTMLDivElement>(null)

    // Chat rooms as state for unread management
    const [chatRooms, setChatRooms] = useState<ChatRoom[]>([
        {
            id: 1,
            name: '佐藤 花子',
            type: 'direct',
            avatar: '佐',
            lastMessage: '了解です👍 また連絡しますね。',
            lastTime: '11:26',
            unread: 2,
            online: true
        },
        {
            id: 2,
            name: '総務課グループ',
            type: 'group',
            avatar: '総',
            members: ['田中', '佐藤', '鈴木', '高橋', '渡辺'],
            lastMessage: '鈴木: 会議資料を共有しました',
            lastTime: '10:45',
            unread: 5
        },
        { id: 3, name: '鈴木 一郎', type: 'direct', avatar: '鈴', lastMessage: '確認しました。', lastTime: '昨日', unread: 0, online: true },
        { id: 4, name: 'プロジェクトA', type: 'group', avatar: 'P', members: [], lastMessage: '...', lastTime: '昨日', unread: 0 },
        { id: 5, name: '高橋 美咲', type: 'direct', avatar: '高', lastMessage: '...', lastTime: '12/20', unread: 0, online: false },
        { id: 6, name: '部長会議', type: 'group', avatar: '部', members: [], lastMessage: '...', lastTime: '12/18', unread: 0 },
    ])

    // Handle room selection and clear unread
    const handleSelectRoom = (roomId: number) => {
        setSelectedRoom(roomId)
        // Clear unread for selected room
        setChatRooms(prevRooms =>
            prevRooms.map(room =>
                room.id === roomId ? { ...room, unread: 0 } : room
            )
        )
    }

    // Modal States
    const [showRecipientModal, setShowRecipientModal] = useState(false)
    const [forwardMessage, setForwardMessage] = useState<Message | null>(null)
    const [recipientTab, setRecipientTab] = useState<'dept' | 'group' | 'search' | 'aiueo'>('dept')
    const [selectedRecipients, setSelectedRecipients] = useState<number[]>([]) // User IDs
    const [recipientSearchQuery, setRecipientSearchQuery] = useState('')
    const [customGroupsVersion, setCustomGroupsVersion] = useState(0) // For re-render

    // Get all users from shared data
    const USERS = getChatUsers()

    const [previewFile, setPreviewFile] = useState<{ name: string, type: string } | null>(null)

    // Message search
    const [showMessageSearch, setShowMessageSearch] = useState(false)
    const [messageSearchQuery, setMessageSearchQuery] = useState('')
    const [searchResults, setSearchResults] = useState<Message[]>([])

    const scrollToMessage = (msgId: number) => {
        const element = document.getElementById(`msg-${msgId}`)
        if (element) {
            element.scrollIntoView({ behavior: 'smooth', block: 'center' })
            element.classList.add('highlight-flash')
            setTimeout(() => {
                element.classList.remove('highlight-flash')
            }, 2000)
        } else {
            console.log('Message not found in view')
        }
    }

    const [messages, setMessages] = useState<Message[]>([
        { id: 1, senderId: 2, senderName: '佐藤 花子', text: 'おはようございます！今日の会議の件ですが...', time: '09:00', read: true, reactions: [{ emoji: '👍', count: 2, userIds: [0, 3] }] },
        { id: 2, senderId: 3, senderName: '鈴木 一郎', text: '会議資料を共有しました', time: '09:15', read: true, file: { name: '会議資料_12月.pdf', type: 'pdf' } },
        { id: 3, senderId: 0, senderName: '田中 太郎', text: '確認しました！', time: '09:20', read: true, replyTo: { id: 2, text: '会議資料を共有しました', senderName: '鈴木 一郎' } },
        { id: 4, senderId: 4, senderName: '高橋 美咲', text: '@田中 太郎 10時からでよろしいですか？', time: '09:25', read: true, mentions: [0] },
        { id: 5, senderId: 2, senderName: '佐藤 花子', text: 'はい、10時からでお願いします🙏', time: '09:30', read: true },
        { id: 6, senderId: 3, senderName: '鈴木 一郎', text: '了解しました。', time: '10:45', read: false },
    ])

    const currentRoom = chatRooms.find(r => r.id === selectedRoom)
    const isGroup = currentRoom?.type === 'group'
    const filteredRooms = activeTab === 'all' ? chatRooms : chatRooms.filter(r => r.type === activeTab)

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })

        // Request Notification Permission
        if (Notification.permission === 'default') {
            Notification.requestPermission()
        }
    }, [messages])

    const getFileIcon = (type: string) => {
        switch (type) {
            case 'pdf': return '📑'
            case 'xlsx': return '📊'
            case 'docx': return '📄'
            case 'pptx': return '📽️'
            case 'image': return '🖼️'
            default: return '📁'
        }
    }

    const handleSend = () => {
        if (!messageInput.trim()) return
        const newMessage: Message = {
            id: messages.length + 1,
            senderId: 0,
            senderName: '田中 太郎',
            text: messageInput,
            time: new Date().toLocaleTimeString('ja-JP', { hour: '2-digit', minute: '2-digit' }),
            read: false,
            replyTo: replyingTo ? { id: replyingTo.id, text: replyingTo.text, senderName: replyingTo.senderName } : undefined
        }
        setMessages([...messages, newMessage])
        setMessageInput('')
        setReplyingTo(null)

        // Demo: Reaction Notification after 3 seconds
        setTimeout(() => {
            setMessages(prev => prev.map(msg => {
                if (msg.id === newMessage.id) {
                    const demoReaction = { emoji: '👍', count: 1, userIds: [1] } // From Sato Hanako

                    // Trigger Notification
                    if (Notification.permission === 'granted') {
                        new Notification('新しいリアクション', {
                            body: `佐藤 花子さんが「${msg.text}」にリアクションしました👍`,
                            icon: '/vite.svg' // Placeholder icon
                        })
                    }

                    return { ...msg, reactions: [demoReaction] }
                }
                return msg
            }))
        }, 3000)
    }

    const handleReaction = (msgId: number, emoji: string) => {
        setMessages(messages.map(msg => {
            if (msg.id !== msgId) return msg
            const existingReaction = msg.reactions?.find(r => r.emoji === emoji)
            let newReactions = msg.reactions || []
            if (existingReaction) {
                if (existingReaction.userIds.includes(0)) {
                    newReactions = newReactions.map(r => r.emoji === emoji ? { ...r, count: r.count - 1, userIds: r.userIds.filter(id => id !== 0) } : r).filter(r => r.count > 0)
                } else {
                    newReactions = newReactions.map(r => r.emoji === emoji ? { ...r, count: r.count + 1, userIds: [...r.userIds, 0] } : r)
                }
            } else {
                newReactions = [...newReactions, { emoji, count: 1, userIds: [0] }]
            }
            return { ...msg, reactions: newReactions }
        }))
        setShowReactionPicker(null)
    }

    const handleScreenshot = async () => {
        if (!chatContainerRef.current) return
        try {
            const canvas = await html2canvas(chatContainerRef.current)
            const link = document.createElement('a')
            link.download = `chat-screenshot-${new Date().toISOString()}.png`
            link.href = canvas.toDataURL()
            link.click()
        } catch (err) {
            console.error('Screenshot failed:', err)
            alert('スクリーンショットの作成に失敗しました')
        }
    }

    const startForward = (msg: Message) => {
        setForwardMessage(msg)
        setSelectedRecipients([])
        setShowRecipientModal(true)
    }

    const executeForward = () => {
        if (selectedRecipients.length === 0) return

        const selectedUsers = USERS.filter(u => selectedRecipients.includes(u.id))
        const targets = selectedUsers.map(u => u.name).join(', ')

        if (forwardMessage) {
            // Forwarding existing message
            const content = `「${forwardMessage.text.substring(0, 10)}...」`
            alert(`${targets} に${content}を転送しました`)
        } else {
            // Creating new chat/group chat
            const newRoomId = Date.now()

            if (selectedRecipients.length === 1) {
                // Direct message
                const user = selectedUsers[0]
                // Check if chat already exists
                const existingRoom = chatRooms.find(r =>
                    r.type === 'direct' && r.name === user.name
                )
                if (existingRoom) {
                    setSelectedRoom(existingRoom.id)
                } else {
                    const newRoom: ChatRoom = {
                        id: newRoomId,
                        name: user.name,
                        type: 'direct',
                        avatar: user.name.charAt(0),
                        lastMessage: '',
                        lastTime: '今',
                        unread: 0,
                        online: true
                    }
                    setChatRooms(prev => [newRoom, ...prev])
                    setSelectedRoom(newRoomId)
                }
            } else {
                // Group chat - create new group
                const groupName = selectedUsers.length <= 3
                    ? selectedUsers.map(u => u.name.split(' ')[0]).join('・')
                    : `${selectedUsers[0].name.split(' ')[0]}他${selectedUsers.length - 1}名`

                const newRoom: ChatRoom = {
                    id: newRoomId,
                    name: groupName,
                    type: 'group',
                    avatar: groupName.charAt(0),
                    members: selectedUsers.map(u => u.name.split(' ')[0]),
                    lastMessage: `${selectedUsers.length}人のグループチャット`,
                    lastTime: '今',
                    unread: 0
                }
                setChatRooms(prev => [newRoom, ...prev])
                setSelectedRoom(newRoomId)
            }
        }

        setShowRecipientModal(false)
        setForwardMessage(null)
        setSelectedRecipients([])
    }

    // Toggle all members in a group (select/deselect)
    const toggleGroupMembers = (memberIds: number[]) => {
        const allSelected = memberIds.every(id => selectedRecipients.includes(id))
        if (allSelected) {
            // Deselect all members
            setSelectedRecipients(prev => prev.filter(id => !memberIds.includes(id)))
        } else {
            // Select all members
            setSelectedRecipients(prev => [...new Set([...prev, ...memberIds])])
        }
    }

    const toggleRecipient = (id: number) => {
        if (selectedRecipients.includes(id)) {
            setSelectedRecipients(selectedRecipients.filter(uid => uid !== id))
        } else {
            setSelectedRecipients([...selectedRecipients, id])
        }
    }

    const toggleDept = (dept: string) => {
        const deptUserIds = USERS.filter(u => u.dept === dept).map(u => u.id)
        const allSelected = deptUserIds.every(id => selectedRecipients.includes(id))

        if (allSelected) {
            setSelectedRecipients(selectedRecipients.filter(id => !deptUserIds.includes(id)))
        } else {
            setSelectedRecipients([...Array.from(new Set([...selectedRecipients, ...deptUserIds]))])
        }
    }

    // --- Render Logic for Modal ---
    const renderRecipientContent = () => {
        switch (recipientTab) {
            case 'dept':
                return (
                    <div className="selector-list">
                        {DEPARTMENTS.map(dept => {
                            const users = USERS.filter(u => u.dept === dept)
                            if (users.length === 0) return null
                            return (
                                <div key={dept} className="selector-section">
                                    <div className="section-header">
                                        <label>
                                            <input
                                                type="checkbox"
                                                checked={users.length > 0 && users.every(u => selectedRecipients.includes(u.id))}
                                                onChange={() => toggleDept(dept)}
                                            />
                                            {dept}（{users.length}名）
                                        </label>
                                    </div>
                                    <div className="section-items">
                                        {users.slice(0, 10).map(user => (
                                            <label key={user.id} className="selector-item">
                                                <input
                                                    type="checkbox"
                                                    checked={selectedRecipients.includes(user.id)}
                                                    onChange={() => toggleRecipient(user.id)}
                                                />
                                                <span className="selector-avatar">{user.name.charAt(0)}</span>
                                                {user.name}
                                            </label>
                                        ))}
                                        {users.length > 10 && (
                                            <div className="more-users">...他 {users.length - 10}名</div>
                                        )}
                                    </div>
                                </div>
                            )
                        })}
                    </div>
                )
            case 'group':
                const allGroups = getAllGroups()
                // Helper to get members by group type
                const getGroupMembers = (groupId: string): number[] => {
                    if (groupId === 'all') return USERS.map(u => u.id)
                    if (groupId === 'executive') return USERS.filter(u => u.dept.includes('課長') || u.dept.includes('部長')).map(u => u.id)
                    if (groupId === 'soumu') return USERS.filter(u => u.dept === '総務課').map(u => u.id)
                    if (groupId === 'kikaku') return USERS.filter(u => u.dept === '企画課').map(u => u.id)
                    if (groupId === 'zaisei') return USERS.filter(u => u.dept === '財政課').map(u => u.id)
                    if (groupId === 'joho') return USERS.filter(u => u.dept === '情報システム課').map(u => u.id)
                    if (groupId === 'shimin') return USERS.filter(u => u.dept === '市民課').map(u => u.id)
                    return []
                }
                // Use customGroupsVersion to trigger re-render
                void customGroupsVersion
                return (
                    <div className="selector-list">
                        <div className="group-header-section">
                            <h4>プリセットグループ（タップで選択/解除）</h4>
                        </div>
                        {allGroups.filter((g: ContactGroup) => g.isPreset).map((group: ContactGroup) => {
                            const memberIds = getGroupMembers(group.id)
                            const memberCount = memberIds.length
                            const selectedCount = memberIds.filter(id => selectedRecipients.includes(id)).length
                            const isAllSelected = memberCount > 0 && selectedCount === memberCount
                            return (
                                <div
                                    key={group.id}
                                    className={`selector-section group-item clickable ${isAllSelected ? 'selected' : ''}`}
                                    onClick={() => toggleGroupMembers(memberIds)}
                                >
                                    <div className="section-header group-header">
                                        <span className="group-icon">{group.icon}</span>
                                        <div className="group-info">
                                            <span className="group-name">{group.name}（{memberCount}人）</span>
                                            <span className="group-desc">{group.description}</span>
                                        </div>
                                        <span className="group-action">{isAllSelected ? '✓' : '＋'}</span>
                                    </div>
                                </div>
                            )
                        })}
                        <div className="group-header-section">
                            <h4>カスタムグループ</h4>
                            <button className="btn-add-group" onClick={() => {
                                const name = prompt('新しいグループ名を入力:')
                                if (name) {
                                    addCustomGroup({
                                        name,
                                        description: '個人で作成したグループ',
                                        icon: '📁',
                                        memberIds: [],
                                        createdBy: '渡辺 健太'
                                    })
                                    // Force re-render
                                    setCustomGroupsVersion(v => v + 1)
                                }
                            }}>+ 新規作成</button>
                        </div>
                        {getCustomGroups().length === 0 ? (
                            <div className="no-custom-groups">カスタムグループはまだありません</div>
                        ) : (
                            getCustomGroups().map((group: ContactGroup) => (
                                <div key={group.id} className="selector-section group-item custom-group">
                                    <div className="section-header group-header">
                                        <span className="group-icon">{group.icon}</span>
                                        <div className="group-info">
                                            <span className="group-name">{group.name}</span>
                                            <span className="group-desc">{group.description}</span>
                                        </div>
                                        <button
                                            className="btn-delete-group"
                                            onClick={() => {
                                                if (confirm(`"${group.name}"を削除しますか?`)) {
                                                    deleteCustomGroup(group.id)
                                                    setCustomGroupsVersion(v => v + 1)
                                                }
                                            }}
                                        >🗑</button>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                )
            case 'search':
                const searchResults = recipientSearchQuery.trim()
                    ? USERS.filter(u =>
                        u.name.includes(recipientSearchQuery) ||
                        u.dept.includes(recipientSearchQuery)
                    )
                    : []
                return (
                    <div className="search-tab-content">
                        <input
                            type="text"
                            className="search-input"
                            placeholder="名前や部署で検索..."
                            value={recipientSearchQuery}
                            onChange={(e) => setRecipientSearchQuery(e.target.value)}
                            autoFocus
                        />
                        <div className="selector-list">
                            {recipientSearchQuery.trim() === '' ? (
                                <div className="search-hint">検索キーワードを入力してください</div>
                            ) : searchResults.length === 0 ? (
                                <div className="search-hint">該当する職員が見つかりません</div>
                            ) : (
                                <div className="section-items">
                                    {searchResults.slice(0, 30).map(user => (
                                        <label key={user.id} className="selector-item">
                                            <input
                                                type="checkbox"
                                                checked={selectedRecipients.includes(user.id)}
                                                onChange={() => toggleRecipient(user.id)}
                                            />
                                            <span className="selector-avatar">{user.name.charAt(0)}</span>
                                            <div className="user-info-compact">
                                                <span>{user.name}</span>
                                                <span className="user-dept">{user.dept}</span>
                                            </div>
                                        </label>
                                    ))}
                                    {searchResults.length > 30 && (
                                        <div className="more-users">...他 {searchResults.length - 30}件</div>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>
                )
            case 'aiueo':
                return (
                    <div className="selector-list">
                        {KANA_ROWS.map(row => {
                            const users = USERS.filter(u => u.kana && row.chars.some(c => u.kana.startsWith(c)))
                            if (users.length === 0) return null
                            return (
                                <div key={row.label} className="selector-section">
                                    <div className="section-header">{row.label}行</div>
                                    <div className="section-items">
                                        {users.slice(0, 15).map(user => (
                                            <label key={user.id} className="selector-item">
                                                <input
                                                    type="checkbox"
                                                    checked={selectedRecipients.includes(user.id)}
                                                    onChange={() => toggleRecipient(user.id)}
                                                />
                                                {user.name} ({user.dept})
                                            </label>
                                        ))}
                                        {users.length > 15 && (
                                            <div className="more-users">...他 {users.length - 15}名</div>
                                        )}
                                    </div>
                                </div>
                            )
                        })}
                    </div>
                )
            default:
                return <div className="p-4 text-center text-muted">このタブは現在開発中です</div>
        }
    }

    return (
        <div className="chat-page line-style">
            {/* Sidebar & Main Chat Content (Simplified for brevity, assumed unchanged mostly) */}
            <aside className="chat-sidebar">
                {/* ... (Keep existing sidebar code) ... */}
                <div className="chat-sidebar-header">
                    <h2>トーク</h2>
                    <div className="chat-sidebar-actions">
                        <button className="icon-btn" title="新規チャット" onClick={() => {
                            setForwardMessage(null)
                            setSelectedRecipients([])
                            setShowRecipientModal(true)
                        }}>
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" /><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" /></svg>
                        </button>
                    </div>
                </div>
                {/* ... (Keep rest of sidebar) ... */}
                <div className="chat-filter-tabs">
                    <button className={`filter-tab ${activeTab === 'all' ? 'active' : ''}`} onClick={() => setActiveTab('all')}>すべて</button>
                    <button className={`filter-tab ${activeTab === 'direct' ? 'active' : ''}`} onClick={() => setActiveTab('direct')}>個人</button>
                    <button className={`filter-tab ${activeTab === 'group' ? 'active' : ''}`} onClick={() => setActiveTab('group')}>グループ</button>
                </div>
                <div className="chat-room-list">
                    {filteredRooms.map((room) => (
                        <div
                            key={room.id}
                            className={`chat-room-item ${selectedRoom === room.id ? 'active' : ''}`}
                            onClick={() => handleSelectRoom(room.id)}
                        >
                            <div className="room-avatar-wrapper">
                                <div className={`room-avatar ${room.type === 'group' ? 'group' : ''}`}>{room.avatar}</div>
                                {room.type === 'direct' && room.online && <span className="online-dot" />}
                                {room.type === 'group' && <span className="group-badge">G</span>}
                            </div>
                            <div className="room-info">
                                <div className="room-header"><span className="room-name">{room.name}</span><span className="room-time">{room.lastTime}</span></div>
                                <div className="room-preview"><span className="preview-text">{room.lastMessage}</span>{room.unread > 0 && <span className="unread-count">{room.unread}</span>}</div>
                            </div>
                        </div>
                    ))}
                </div>
            </aside>

            <main className="chat-main">
                <header className="chat-header">
                    <div className="chat-header-info">
                        <div className={`room-avatar ${isGroup ? 'group' : ''}`}>{currentRoom?.avatar}</div>
                        <div className="header-text">
                            <h3>{currentRoom?.name}</h3>
                            <span className="user-status">{isGroup ? `${currentRoom?.members?.length}人` : (currentRoom?.online ? 'オンライン' : 'オフライン')}</span>
                        </div>
                    </div>
                    <div className="chat-header-actions">
                        <button
                            className={`icon-btn ${showMessageSearch ? 'active' : ''}`}
                            onClick={() => setShowMessageSearch(!showMessageSearch)}
                            title="メッセージ検索"
                        >🔍</button>
                        <button className="icon-btn" onClick={handleScreenshot} title="スクショ">📸</button>
                        <button className="icon-btn">≡</button>
                    </div>
                </header>

                {/* Message Search Panel */}
                {showMessageSearch && (
                    <div className="message-search-panel">
                        <input
                            type="text"
                            className="message-search-input"
                            placeholder="メッセージを検索..."
                            value={messageSearchQuery}
                            onChange={(e) => {
                                setMessageSearchQuery(e.target.value)
                                // Perform search
                                if (e.target.value.trim()) {
                                    const results = messages.filter(m =>
                                        m.text.toLowerCase().includes(e.target.value.toLowerCase()) ||
                                        m.senderName.includes(e.target.value)
                                    )
                                    setSearchResults(results)
                                } else {
                                    setSearchResults([])
                                }
                            }}
                            autoFocus
                        />
                        {messageSearchQuery && (
                            <div className="search-results-count">
                                {searchResults.length}件のメッセージが見つかりました
                            </div>
                        )}
                        {searchResults.length > 0 && (
                            <div className="search-results-list">
                                {searchResults.slice(0, 10).map(result => (
                                    <div
                                        key={result.id}
                                        className="search-result-item"
                                        onClick={() => {
                                            scrollToMessage(result.id)
                                            setShowMessageSearch(false)
                                        }}
                                    >
                                        <span className="result-sender">{result.senderName}</span>
                                        <span className="result-text">{result.text.length > 50 ? result.text.substring(0, 50) + '...' : result.text}</span>
                                        <span className="result-time">{result.time}</span>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}

                <div className="chat-messages" ref={chatContainerRef}>
                    <div className="date-divider"><span>今日</span></div>
                    {messages.map((msg, index) => {
                        const isMine = msg.senderId === 0
                        const showAvatar = isGroup && !isMine && (index === 0 || messages[index - 1].senderId !== msg.senderId)
                        return (
                            <div key={msg.id} className={`message ${isMine ? 'sent' : 'received'}`}>
                                {isGroup && !isMine && (showAvatar ? <div className="message-avatar">{msg.senderName.charAt(0)}</div> : <div className="message-avatar-placeholder" />)}
                                <div className="message-content">
                                    {isGroup && !isMine && showAvatar && <span className="sender-name">{msg.senderName}</span>}
                                    <div className="message-row">
                                        {isMine && <div className="message-meta left"><span className="read-status">{msg.read ? '既読' : ''}</span><span className="message-time">{msg.time}</span></div>}
                                        <div className="message-container" id={`msg-${msg.id}`}>
                                            {msg.replyTo && (
                                                <div
                                                    className="message-reply-context clickable"
                                                    onClick={() => msg.replyTo && scrollToMessage(msg.replyTo.id)}
                                                >
                                                    <span className="reply-sender">{msg.replyTo.senderName}</span>
                                                    <span className="reply-text">{msg.replyTo.text}</span>
                                                </div>
                                            )}
                                            <div className="message-bubble" onContextMenu={(e) => { e.preventDefault(); if (!isMine) setShowReactionPicker(showReactionPicker === msg.id ? null : msg.id) }}>
                                                {msg.file ? (
                                                    <div
                                                        className="message-file clickable-file"
                                                        onClick={() => setPreviewFile(msg.file!)}
                                                    >
                                                        <span className="file-icon">{getFileIcon(msg.file.type)}</span><div className="file-info"><span className="file-name">{msg.file.name}</span></div>
                                                    </div>
                                                ) : (<p>{linkifyText(msg.text)}</p>)}
                                                {showReactionPicker === msg.id && (
                                                    <div className="reaction-picker">
                                                        {['👍', '❤️', '😂', '🙏'].map(emoji => <button key={emoji} onClick={() => handleReaction(msg.id, emoji)}>{emoji}</button>)}
                                                        <button onClick={() => setReplyingTo(msg)}>↩️</button>
                                                        <button onClick={() => startForward(msg)}>⏩</button>
                                                    </div>
                                                )}
                                            </div>
                                            {msg.reactions && msg.reactions.length > 0 && (
                                                <div className="message-reactions">
                                                    {msg.reactions.map((r, i) => <span key={i} className={`reaction-badge ${r.userIds.includes(0) ? 'mine' : ''}`} onClick={() => handleReaction(msg.id, r.emoji)}>{r.emoji} {r.count}</span>)}
                                                </div>
                                            )}
                                        </div>
                                        {!isMine && <div className="message-meta right"><span className="message-time">{msg.time}</span></div>}
                                    </div>
                                </div>
                            </div>
                        )
                    })}
                    <div ref={messagesEndRef} />
                </div>

                {/* Input Area (Similar to before but with mention logic) */}
                <div className="chat-input-area">
                    {replyingTo && <div className="input-reply-preview"><div className="reply-info"><span className="reply-to">{replyingTo.senderName}</span><span className="reply-content">{replyingTo.text}</span></div><button className="close-reply" onClick={() => setReplyingTo(null)}>×</button></div>}
                    {mentionQuery !== null && (
                        <div className="mention-suggestions">
                            {USERS.filter(u => u.name.includes(mentionQuery)).map(user => (
                                <div key={user.id} className="mention-item" onClick={() => {
                                    const lastAt = messageInput.lastIndexOf('@')
                                    setMessageInput(messageInput.slice(0, lastAt) + '@' + user.name + ' ' + messageInput.slice(lastAt + mentionQuery.length + 1))
                                    setMentionQuery(null)
                                }}><div className="mention-avatar">{user.name.charAt(0)}</div><span>{user.name}</span></div>
                            ))}
                        </div>
                    )}
                    <div className="chat-input-container">
                        <input type="text" className="chat-input" placeholder="メッセージを入力 (@でメンション)" value={messageInput} onChange={(e) => {
                            setMessageInput(e.target.value)
                            if (e.target.value.includes('@')) {
                                const q = e.target.value.slice(e.target.value.lastIndexOf('@') + 1)
                                setMentionQuery(q)
                            } else { setMentionQuery(null) }
                        }} onKeyPress={(e) => e.key === 'Enter' && handleSend()} />
                    </div>
                </div>
            </main>

            {/* Recipient Selector Modal */}
            {showRecipientModal && (
                <div className="modal-overlay">
                    <div className="recipient-modal">
                        <div className="modal-header">
                            <h3>{forwardMessage ? '転送先を選択' : '送信先を選択'}</h3>
                            <button className="close-btn" onClick={() => setShowRecipientModal(false)}>×</button>
                        </div>
                        <div className="modal-tabs">
                            <button className={recipientTab === 'dept' ? 'active' : ''} onClick={() => setRecipientTab('dept')}>所属</button>
                            <button className={recipientTab === 'group' ? 'active' : ''} onClick={() => setRecipientTab('group')}>グループ</button>
                            <button className={recipientTab === 'aiueo' ? 'active' : ''} onClick={() => setRecipientTab('aiueo')}>五十音</button>
                            <button className={recipientTab === 'search' ? 'active' : ''} onClick={() => setRecipientTab('search')}>検索</button>
                        </div>
                        <div className="modal-body">
                            {renderRecipientContent()}
                        </div>
                        <div className="modal-footer">
                            <div className="selected-count">選択中: {selectedRecipients.length}件</div>
                            <button className="btn-primary" disabled={selectedRecipients.length === 0} onClick={executeForward}>
                                {forwardMessage ? '転送' : '決定'}
                            </button>
                        </div>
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
        </div>
    )
}
