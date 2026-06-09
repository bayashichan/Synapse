import { useState } from 'react'
import './Booking.css'

interface Booking {
    id: number
    resource: string
    resourceType: 'car' | 'projector' | 'room'
    user: string
    department: string
    startTime: string
    endTime: string
    date: string
}

interface Resource {
    id: number
    name: string
    type: 'car' | 'projector' | 'room' | 'equipment'
    icon: string
}

export default function Booking() {
    const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0])

    const resources: Resource[] = (() => {
        const saved = localStorage.getItem('synapse_resources')
        if (saved) {
            try {
                const parsed = JSON.parse(saved)
                return parsed.map((r: any) => ({
                    id: r.id,
                    name: r.name,
                    type: r.category === 'equipment' ? 'projector' : r.category, // Map equipment to projector type for now or keep generic
                    icon: r.category === 'car' ? '🚗' : r.category === 'room' ? '🏢' : '📽️'
                }))
            } catch (e) { console.error(e) }
        }
        return [
            { id: 1, name: '公用車1号', type: 'car', icon: '🚗' },
            { id: 2, name: '公用車2号', type: 'car', icon: '🚗' },
            { id: 3, name: 'プロジェクターA', type: 'projector', icon: '📽️' },
            { id: 5, name: '会議室A', type: 'room', icon: '🏢' },
        ]
    })()

    const bookings: Booking[] = [
        { id: 1, resource: '公用車1号', resourceType: 'car', user: '田中', department: '総務課', startTime: '09:00', endTime: '12:00', date: selectedDate },
        { id: 2, resource: 'プロジェクターA', resourceType: 'projector', user: '佐藤', department: '企画課', startTime: '13:00', endTime: '15:00', date: selectedDate },
        { id: 3, resource: '会議室A', resourceType: 'room', user: '鈴木', department: '財政課', startTime: '10:00', endTime: '11:30', date: selectedDate },
        { id: 4, resource: '公用車2号', resourceType: 'car', user: '高橋', department: '福祉課', startTime: '14:00', endTime: '17:00', date: selectedDate },
    ]

    const hours = Array.from({ length: 10 }, (_, i) => i + 8) // 8:00 - 17:00

    const getBookingForResource = (resourceName: string) => {
        return bookings.find(b => b.resource === resourceName)
    }

    const getBookingPosition = (booking: Booking) => {
        const startHour = parseInt(booking.startTime.split(':')[0])
        const endHour = parseInt(booking.endTime.split(':')[0])
        const startMin = parseInt(booking.startTime.split(':')[1])
        const endMin = parseInt(booking.endTime.split(':')[1])

        const left = ((startHour - 8) + startMin / 60) * 80 // 80px per hour
        const width = ((endHour - startHour) + (endMin - startMin) / 60) * 80

        return { left: `${left}px`, width: `${width}px` }
    }

    const getTypeColor = (type: string) => {
        switch (type) {
            case 'car': return '#38b2ac'
            case 'projector': return '#ed8936'
            case 'room': return '#4299e1'
            default: return '#718096'
        }
    }

    return (
        <div className="booking-page">
            <header className="booking-header">
                <h1>設備・備品予約</h1>
                <div className="booking-controls">
                    <input
                        type="date"
                        className="input date-input"
                        value={selectedDate}
                        onChange={(e) => setSelectedDate(e.target.value)}
                    />
                    <button className="btn btn-primary">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <line x1="12" y1="5" x2="12" y2="19" />
                            <line x1="5" y1="12" x2="19" y2="12" />
                        </svg>
                        新規予約
                    </button>
                </div>
            </header>

            {/* 凡例 */}
            <div className="booking-legend">
                <span className="legend-item">
                    <span className="legend-dot" style={{ background: '#38b2ac' }} />
                    公用車
                </span>
                <span className="legend-item">
                    <span className="legend-dot" style={{ background: '#ed8936' }} />
                    プロジェクター
                </span>
                <span className="legend-item">
                    <span className="legend-dot" style={{ background: '#4299e1' }} />
                    会議室
                </span>
            </div>

            {/* タイムライン */}
            <div className="booking-timeline card">
                {/* 時間ヘッダー */}
                <div className="timeline-header">
                    <div className="resource-label-header">設備</div>
                    <div className="timeline-hours">
                        {hours.map((hour) => (
                            <div key={hour} className="timeline-hour">
                                {hour}:00
                            </div>
                        ))}
                    </div>
                </div>

                {/* リソース行 */}
                {resources.map((resource) => {
                    const booking = getBookingForResource(resource.name)
                    return (
                        <div key={resource.id} className="timeline-row">
                            <div className="resource-label">
                                <span className="resource-icon">{resource.icon}</span>
                                <span>{resource.name}</span>
                            </div>
                            <div className="timeline-cells">
                                {hours.map((hour) => (
                                    <div key={hour} className="timeline-cell" />
                                ))}
                                {booking && (
                                    <div
                                        className="booking-block"
                                        style={{
                                            ...getBookingPosition(booking),
                                            background: getTypeColor(booking.resourceType),
                                        }}
                                    >
                                        <span className="booking-time">
                                            {booking.startTime}-{booking.endTime}
                                        </span>
                                        <span className="booking-user">
                                            {booking.user}（{booking.department}）
                                        </span>
                                    </div>
                                )}
                            </div>
                        </div>
                    )
                })}
            </div>
        </div>
    )
}
