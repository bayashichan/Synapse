import { useState } from 'react'
import './FormLibrary.css'

interface FormTemplate {
    id: number
    name: string
    category: string
    format: 'xlsx' | 'docx' | 'pdf'
    updatedAt: string
}

export default function FormLibrary() {
    const [activeCategory, setActiveCategory] = useState<string>('all')

    const categories = ['all', '総務', '人事', '財務', '申請']

    const templates: FormTemplate[] = [
        { id: 1, name: '休暇届', category: '人事', format: 'xlsx', updatedAt: '2024/12/01' },
        { id: 2, name: '出張申請書', category: '総務', format: 'xlsx', updatedAt: '2024/11/15' },
        { id: 3, name: '物品購入依頼書', category: '財務', format: 'docx', updatedAt: '2024/11/10' },
        { id: 4, name: '超過勤務命令簿', category: '人事', format: 'xlsx', updatedAt: '2024/10/20' },
        { id: 5, name: '会議室使用申請書', category: '申請', format: 'pdf', updatedAt: '2024/10/15' },
        { id: 6, name: '旅費精算書', category: '財務', format: 'xlsx', updatedAt: '2024/10/01' },
    ]

    const filteredTemplates = activeCategory === 'all'
        ? templates
        : templates.filter(t => t.category === activeCategory)

    const getFormatIcon = (format: string) => {
        switch (format) {
            case 'xlsx': return '📊'
            case 'docx': return '📄'
            case 'pdf': return '📑'
            default: return '📁'
        }
    }

    const getFormatColor = (format: string) => {
        switch (format) {
            case 'xlsx': return '#48bb78'
            case 'docx': return '#4299e1'
            case 'pdf': return '#f56565'
            default: return '#718096'
        }
    }

    return (
        <div className="card form-library">
            <div className="card-header">
                <h3 className="card-title">📋 各種様式ダウンロード</h3>
                <div className="form-categories">
                    {categories.map((cat) => (
                        <button
                            key={cat}
                            className={`category-btn ${activeCategory === cat ? 'active' : ''}`}
                            onClick={() => setActiveCategory(cat)}
                        >
                            {cat === 'all' ? 'すべて' : cat}
                        </button>
                    ))}
                </div>
            </div>
            <div className="form-grid">
                {filteredTemplates.map((template, index) => (
                    <div
                        key={template.id}
                        className="form-item"
                        style={{ animationDelay: `${index * 50}ms` }}
                    >
                        <span
                            className="form-icon"
                            style={{ color: getFormatColor(template.format) }}
                        >
                            {getFormatIcon(template.format)}
                        </span>
                        <div className="form-info">
                            <span className="form-name">{template.name}</span>
                            <div className="form-meta">
                                <span className="form-category">{template.category}</span>
                                <span className="form-date">{template.updatedAt}</span>
                            </div>
                        </div>
                        <button className="btn btn-ghost download-btn">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                                <polyline points="7 10 12 15 17 10" />
                                <line x1="12" y1="15" x2="12" y2="3" />
                            </svg>
                        </button>
                    </div>
                ))}
            </div>
        </div>
    )
}
