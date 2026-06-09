// 共通職員ダミーデータ（200名・20部署）

export interface Employee {
    id: number
    employeeId: string
    name: string
    kana: string
    department: string
    position: string
    email: string
    avatar?: string
}

export const DEPARTMENTS = [
    '総務課',
    '企画課',
    '財政課',
    '市民課',
    '福祉課',
    '健康推進課',
    '環境課',
    '農政課',
    '商工観光課',
    '建設課',
    '都市計画課',
    '上下水道課',
    '教育総務課',
    '学校教育課',
    '生涯学習課',
    '議会事務局',
    '監査委員事務局',
    '情報システム課',
    '広報課',
    '秘書課'
]

const POSITIONS = ['部長', '課長', '課長補佐', '係長', '主任', '主事', '主事補']

const SURNAMES = [
    '田中', '佐藤', '鈴木', '高橋', '渡辺', '伊藤', '山本', '中村', '小林', '加藤',
    '吉田', '山田', '佐々木', '山口', '松本', '井上', '木村', '林', '斉藤', '清水',
    '山崎', '森', '池田', '橋本', '阿部', '石川', '前田', '小川', '藤田', '後藤',
    '岡田', '長谷川', '村上', '近藤', '石井', '坂本', '遠藤', '青木', '藤井', '西村'
]

const SURNAME_KANA: { [key: string]: string } = {
    '田中': 'たなか', '佐藤': 'さとう', '鈴木': 'すずき', '高橋': 'たかはし', '渡辺': 'わたなべ',
    '伊藤': 'いとう', '山本': 'やまもと', '中村': 'なかむら', '小林': 'こばやし', '加藤': 'かとう',
    '吉田': 'よしだ', '山田': 'やまだ', '佐々木': 'ささき', '山口': 'やまぐち', '松本': 'まつもと',
    '井上': 'いのうえ', '木村': 'きむら', '林': 'はやし', '斉藤': 'さいとう', '清水': 'しみず',
    '山崎': 'やまざき', '森': 'もり', '池田': 'いけだ', '橋本': 'はしもと', '阿部': 'あべ',
    '石川': 'いしかわ', '前田': 'まえだ', '小川': 'おがわ', '藤田': 'ふじた', '後藤': 'ごとう',
    '岡田': 'おかだ', '長谷川': 'はせがわ', '村上': 'むらかみ', '近藤': 'こんどう', '石井': 'いしい',
    '坂本': 'さかもと', '遠藤': 'えんどう', '青木': 'あおき', '藤井': 'ふじい', '西村': 'にしむら'
}

const FIRSTNAMES = [
    '太郎', '花子', '一郎', '美咲', '健太', '大輔', 'さくら', '翔太', '陽子', '直人',
    '愛', '誠', '裕子', '拓也', '麻衣', '浩二', '香織', '達也', '恵子', '雄大',
    '明美', '修', '真由美', '隆', '智子', '剛', '由美子', '浩', '久美子', '博'
]

const AVATARS = ['👨‍💼', '👩‍💼', '👨‍💻', '👩‍💻', '🧑‍💼', '👨‍🔧', '👩‍🔬', '👨‍⚕️', '👩‍🎓', '🧑‍🏫']

// 200名の職員データを生成
function generateEmployees(): Employee[] {
    const employees: Employee[] = []
    let id = 1

    // 各部署に最低5名、最大15名を割り振る
    DEPARTMENTS.forEach((dept, deptIndex) => {
        const staffCount = 5 + Math.floor(Math.random() * 11) // 5-15名

        for (let i = 0; i < staffCount && id <= 200; i++) {
            const surname = SURNAMES[(deptIndex * 7 + i) % SURNAMES.length]
            const firstname = FIRSTNAMES[(deptIndex * 5 + i * 3) % FIRSTNAMES.length]
            const position = POSITIONS[Math.min(i, POSITIONS.length - 1)]

            employees.push({
                id,
                employeeId: `EMP${String(id).padStart(4, '0')}`,
                name: `${surname} ${firstname}`,
                kana: SURNAME_KANA[surname] || '',
                department: dept,
                position,
                email: `${surname.toLowerCase()}${id}@city.example.lg.jp`,
                avatar: AVATARS[(deptIndex + i) % AVATARS.length]
            })
            id++
        }
    })

    // 200名に満たない場合は追加
    while (employees.length < 200) {
        const deptIndex = employees.length % DEPARTMENTS.length
        const surname = SURNAMES[employees.length % SURNAMES.length]
        const firstname = FIRSTNAMES[employees.length % FIRSTNAMES.length]

        employees.push({
            id: employees.length + 1,
            employeeId: `EMP${String(employees.length + 1).padStart(4, '0')}`,
            name: `${surname} ${firstname}`,
            kana: SURNAME_KANA[surname] || '',
            department: DEPARTMENTS[deptIndex],
            position: POSITIONS[employees.length % POSITIONS.length],
            email: `${surname.toLowerCase()}${employees.length + 1}@city.example.lg.jp`,
            avatar: AVATARS[employees.length % AVATARS.length]
        })
    }

    return employees.slice(0, 200)
}

// ローカルストレージからの取得、または初期データ生成
export function getEmployees(): Employee[] {
    const saved = localStorage.getItem('synapse_employees')
    if (saved) {
        try {
            const parsed = JSON.parse(saved)
            // Check if kana fields are populated (old data has empty kana)
            if (parsed.length > 0 && (!parsed[0].kana || parsed[0].kana === '')) {
                // Old data without kana - regenerate
                const employees = generateEmployees()
                localStorage.setItem('synapse_employees', JSON.stringify(employees))
                return employees
            }
            return parsed
        } catch {
            // パース失敗時は再生成
        }
    }

    const employees = generateEmployees()
    localStorage.setItem('synapse_employees', JSON.stringify(employees))
    return employees
}

// 部署別に職員を取得
export function getEmployeesByDepartment(department: string): Employee[] {
    return getEmployees().filter(e => e.department === department)
}

// 職員検索
export function searchEmployees(query: string): Employee[] {
    const q = query.toLowerCase()
    return getEmployees().filter(e =>
        e.name.toLowerCase().includes(q) ||
        e.department.toLowerCase().includes(q) ||
        e.position.toLowerCase().includes(q)
    )
}
