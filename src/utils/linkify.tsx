import React from 'react'

/**
 * テキスト内のURLを検出してハイパーリンク化する
 */
export function linkifyText(text: string): React.ReactNode[] {
    // URL正規表現（http, https, ftp対応）
    const urlRegex = /(https?:\/\/|ftp:\/\/)[^\s<>"\[\]{}|\\^`]+/gi

    const parts: React.ReactNode[] = []
    let lastIndex = 0
    let match: RegExpExecArray | null

    while ((match = urlRegex.exec(text)) !== null) {
        // URLより前のテキスト
        if (match.index > lastIndex) {
            parts.push(text.slice(lastIndex, match.index))
        }

        // URL部分をリンク化
        const url = match[0]
        parts.push(
            <a
                key={`link-${match.index}`}
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                className="auto-link"
                onClick={(e) => e.stopPropagation()}
            >
                {url}
            </a>
        )

        lastIndex = match.index + url.length
    }

    // 残りのテキスト
    if (lastIndex < text.length) {
        parts.push(text.slice(lastIndex))
    }

    return parts.length > 0 ? parts : [text]
}

/**
 * 複数行テキストをURL付きでレンダリング
 */
export function renderTextWithLinks(text: string): React.ReactNode[] {
    return text.split('\n').map((line, index) => (
        <React.Fragment key={index}>
            {index > 0 && <br />}
            {linkifyText(line)}
        </React.Fragment>
    ))
}
