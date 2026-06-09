import { createContext, useContext, useState, type ReactNode } from 'react'

interface User {
    id: number
    employeeId: string
    name: string
    email: string
    department: string
    position: string
    role: 'admin' | 'approver' | 'user'
    avatar: string
}

interface AuthContextType {
    user: User | null
    isAuthenticated: boolean
    login: (employeeId: string, password: string) => Promise<boolean>
    logout: () => void
}

const AuthContext = createContext<AuthContextType | null>(null)

// モックユーザーデータ（管理者が一括登録したデータを想定）
const mockUsers: (User & { password: string })[] = [
    {
        id: 1,
        employeeId: 'EMP001',
        password: 'password123',
        name: '田中 太郎',
        email: 'tanaka@example.lg.jp',
        department: '総務課',
        position: '課長',
        role: 'approver',
        avatar: '田',
    },
    {
        id: 2,
        employeeId: 'EMP002',
        password: 'password123',
        name: '佐藤 花子',
        email: 'sato@example.lg.jp',
        department: '総務課',
        position: '主任',
        role: 'user',
        avatar: '佐',
    },
    {
        id: 3,
        employeeId: 'admin',
        password: 'admin',
        name: '渡辺 健太',
        email: 'admin@example.lg.jp',
        department: '情報システム課',
        position: '課長',
        role: 'admin',
        avatar: '渡',
    },
]

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<User | null>(() => {
        // セッション復元
        const saved = localStorage.getItem('synapse_user')
        return saved ? JSON.parse(saved) : null
    })

    const login = async (employeeId: string, password: string): Promise<boolean> => {
        // モック認証（実際はAPIで認証）
        const foundUser = mockUsers.find(
            u => u.employeeId === employeeId && u.password === password
        )

        if (foundUser) {
            const { password: _, ...userWithoutPassword } = foundUser
            setUser(userWithoutPassword)
            localStorage.setItem('synapse_user', JSON.stringify(userWithoutPassword))
            return true
        }
        return false
    }

    const logout = () => {
        setUser(null)
        localStorage.removeItem('synapse_user')
    }

    return (
        <AuthContext.Provider value={{ user, isAuthenticated: !!user, login, logout }}>
            {children}
        </AuthContext.Provider>
    )
}

export function useAuth() {
    const context = useContext(AuthContext)
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider')
    }
    return context
}
