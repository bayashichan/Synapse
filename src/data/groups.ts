/**
 * 共通グループデータモジュール
 * プリセットグループと個人カスタムグループを管理
 */

export interface ContactGroup {
    id: string
    name: string
    description: string
    icon: string
    memberIds: number[]  // Employee IDs
    isPreset: boolean    // 管理者設定のプリセットか個人作成か
    createdBy?: string   // 作成者（カスタムの場合）
}

// 管理者が設定するプリセットグループ
export const PRESET_GROUPS: ContactGroup[] = [
    {
        id: 'all',
        name: '全職員',
        description: '全200名の職員',
        icon: '👥',
        memberIds: [], // 全員なので空（特殊処理）
        isPreset: true
    },
    {
        id: 'executive',
        name: '管理職',
        description: '部長・課長以上の役職者',
        icon: '👔',
        memberIds: [], // 役職でフィルタ（特殊処理）
        isPreset: true
    },
    {
        id: 'soumu',
        name: '総務課',
        description: '総務課の職員全員',
        icon: '🏢',
        memberIds: [], // 部署でフィルタ（特殊処理）
        isPreset: true
    },
    {
        id: 'kikaku',
        name: '企画課',
        description: '企画課の職員全員',
        icon: '📊',
        memberIds: [],
        isPreset: true
    },
    {
        id: 'zaisei',
        name: '財政課',
        description: '財政課の職員全員',
        icon: '💰',
        memberIds: [],
        isPreset: true
    },
    {
        id: 'joho',
        name: '情報システム課',
        description: '情シスの職員全員',
        icon: '💻',
        memberIds: [],
        isPreset: true
    },
    {
        id: 'shimin',
        name: '市民課',
        description: '市民課の職員全員',
        icon: '🧑‍🤝‍🧑',
        memberIds: [],
        isPreset: true
    }
]

const CUSTOM_GROUPS_KEY = 'synapse_custom_groups'

// カスタムグループを取得
export const getCustomGroups = (): ContactGroup[] => {
    const saved = localStorage.getItem(CUSTOM_GROUPS_KEY)
    return saved ? JSON.parse(saved) : []
}

// カスタムグループを保存
export const saveCustomGroups = (groups: ContactGroup[]) => {
    localStorage.setItem(CUSTOM_GROUPS_KEY, JSON.stringify(groups))
}

// カスタムグループを追加
export const addCustomGroup = (group: Omit<ContactGroup, 'id' | 'isPreset'>): ContactGroup => {
    const newGroup: ContactGroup = {
        ...group,
        id: `custom_${Date.now()}`,
        isPreset: false
    }
    const groups = getCustomGroups()
    groups.push(newGroup)
    saveCustomGroups(groups)
    return newGroup
}

// カスタムグループを更新
export const updateCustomGroup = (id: string, updates: Partial<ContactGroup>) => {
    const groups = getCustomGroups()
    const index = groups.findIndex(g => g.id === id)
    if (index >= 0) {
        groups[index] = { ...groups[index], ...updates }
        saveCustomGroups(groups)
    }
}

// カスタムグループを削除
export const deleteCustomGroup = (id: string) => {
    const groups = getCustomGroups().filter(g => g.id !== id)
    saveCustomGroups(groups)
}

// 全グループを取得（プリセット + カスタム）
export const getAllGroups = (): ContactGroup[] => {
    return [...PRESET_GROUPS, ...getCustomGroups()]
}
