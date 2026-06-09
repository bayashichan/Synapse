import './FilePreviewModal.css'

interface FilePreviewModalProps {
    file: {
        name: string
        type: string
        url?: string
    }
    onClose: () => void
}

export default function FilePreviewModal({ file, onClose }: FilePreviewModalProps) {
    // Generate mock content based on file type if URL is missing
    const renderContent = () => {
        if (file.type === 'image' || file.name.match(/\.(jpg|jpeg|png|gif)$/i)) {
            return (
                <div className="preview-image-container">
                    <img
                        src={file.url || `https://placehold.co/600x400?text=${encodeURIComponent(file.name)}`}
                        alt={file.name}
                        className="preview-image"
                    />
                </div>
            )
        } else if (file.type === 'pdf') {
            return (
                <div className="preview-document-container">
                    <div className="pdf-mock-viewer">
                        <div className="pdf-toolbar">
                            <span>1 / 5</span>
                            <div className="pdf-zoom-controls">
                                <button>-</button>
                                <span>100%</span>
                                <button>+</button>
                            </div>
                        </div>
                        <div className="pdf-content">
                            <div className="pdf-page">
                                <h3>{file.name}</h3>
                                <p>これはPDFプレビューのダミー表示です。</p>
                                <div className="mock-text-lines">
                                    {[...Array(10)].map((_, i) => <div key={i} className="line" style={{ width: `${Math.random() * 40 + 60}%` }}></div>)}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )
        } else {
            return (
                <div className="preview-generic-container">
                    <div className="generic-icon">📄</div>
                    <h3>{file.name}</h3>
                    <p>このファイル形式はプレビューできません。</p>
                    <button className="download-btn">ダウンロード</button>
                </div>
            )
        }
    }

    return (
        <div className="file-preview-overlay" onClick={onClose}>
            <div className="file-preview-modal" onClick={e => e.stopPropagation()}>
                <header className="preview-header">
                    <div className="file-info">
                        <span className="file-name">{file.name}</span>
                    </div>
                    <div className="preview-actions">
                        <button className="action-btn" title="ダウンロード">⬇️</button>
                        <button className="close-btn" onClick={onClose}>×</button>
                    </div>
                </header>
                <div className="preview-body">
                    {renderContent()}
                </div>
            </div>
        </div>
    )
}
