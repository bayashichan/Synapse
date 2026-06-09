// サーバー環境設定モジュール
// Cloudflare R2 / オンプレミス / カスタムサーバー対応

export type HostingType = 'cloudflare-r2' | 'on-premise' | 'custom';

export interface MailServerConfig {
    imapHost: string;
    imapPort: number;
    imapSsl: boolean;
    smtpHost: string;
    smtpPort: number;
    smtpSsl: boolean;
    domain: string;
}

export interface StorageConfig {
    type: 'r2' | 'local' | 's3';
    endpoint?: string;
    bucketName?: string;
    accessKeyId?: string;
    secretAccessKey?: string;
}

export interface ServerConfig {
    hosting: HostingType;
    apiEndpoint: string;
    wsEndpoint: string;  // WebSocket用
    storageEndpoint: string;
    mail: MailServerConfig;
    storage: StorageConfig;
}

// デフォルト設定（Cloudflare R2用）
const DEFAULT_CONFIG: ServerConfig = {
    hosting: 'cloudflare-r2',
    apiEndpoint: '', // フロントエンドのみの場合は空
    wsEndpoint: '',
    storageEndpoint: '',
    mail: {
        imapHost: '',
        imapPort: 993,
        imapSsl: true,
        smtpHost: '',
        smtpPort: 587,
        smtpSsl: true,
        domain: ''
    },
    storage: {
        type: 'r2',
        bucketName: 'synapse-attachments'
    }
};

// ローカルストレージキー
const CONFIG_KEY = 'synapse_server_config';

// 設定を取得
export function getServerConfig(): ServerConfig {
    const saved = localStorage.getItem(CONFIG_KEY);
    if (saved) {
        try {
            return { ...DEFAULT_CONFIG, ...JSON.parse(saved) };
        } catch {
            // パース失敗時はデフォルト
        }
    }
    return DEFAULT_CONFIG;
}

// 設定を保存
export function saveServerConfig(config: Partial<ServerConfig>): void {
    const current = getServerConfig();
    const updated = { ...current, ...config };
    localStorage.setItem(CONFIG_KEY, JSON.stringify(updated));
}

// メール設定を保存
export function saveMailConfig(mail: Partial<MailServerConfig>): void {
    const current = getServerConfig();
    const updated = {
        ...current,
        mail: { ...current.mail, ...mail }
    };
    localStorage.setItem(CONFIG_KEY, JSON.stringify(updated));
}

// ストレージ設定を保存
export function saveStorageConfig(storage: Partial<StorageConfig>): void {
    const current = getServerConfig();
    const updated = {
        ...current,
        storage: { ...current.storage, ...storage }
    };
    localStorage.setItem(CONFIG_KEY, JSON.stringify(updated));
}

// ホスティング設定プリセット
export function applyHostingPreset(hosting: HostingType): void {
    const presets: Record<HostingType, Partial<ServerConfig>> = {
        'cloudflare-r2': {
            hosting: 'cloudflare-r2',
            apiEndpoint: '',
            storageEndpoint: '',
            storage: { type: 'r2', bucketName: 'synapse-attachments' }
        },
        'on-premise': {
            hosting: 'on-premise',
            apiEndpoint: 'https://synapse.local:3000/api',
            storageEndpoint: 'https://synapse.local:3000/storage',
            storage: { type: 'local', endpoint: '/storage' }
        },
        'custom': {
            hosting: 'custom',
            apiEndpoint: '',
            storageEndpoint: '',
            storage: { type: 's3' }
        }
    };
    saveServerConfig(presets[hosting]);
}

// 接続テスト（将来のバックエンド実装用）
export async function testConnection(_type: 'api' | 'mail' | 'storage'): Promise<{ success: boolean; message: string }> {
    // 現在はフロントエンドのみなのでスタブ
    return {
        success: false,
        message: 'バックエンド未実装のため、接続テストは利用できません'
    };
}
