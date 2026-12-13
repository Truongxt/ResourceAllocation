import React from 'react';
import { Button, Space, Typography, Segmented, Select } from 'antd';
import { LeftOutlined, RightOutlined, UserOutlined } from '@ant-design/icons';

const { Title } = Typography;

export default function CalendarHeader({
    currentDate,
    viewMode,
    onViewModeChange,
    onPrev,
    onNext,
    onToday,
    selectedAssignee,
    onAssigneeChange,
    resources = [],
    userRole,
}) {
    // Format tiêu đề thời gian tuỳ theo chế độ xem
    const getHeaderTitle = () => {
        if (viewMode === 'month') return currentDate.format('[Tháng] M, YYYY');
        if (viewMode === 'week') {
            const start = currentDate.startOf('week').format('DD/MM');
            const end = currentDate.endOf('week').format('DD/MM/YYYY');
            return `${start} - ${end}`;
        }
        return currentDate.format('DD/MM/YYYY');
    };

    return (
        <div
            className="work-toolbar calendar-toolbar"
            style={{
                padding: '16px 20px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: 12,
            }}
        >
            {/* Cụm 1: Tiêu đề và nút Hôm nay, Prev, Next */}
            <Space size={12} align="center" wrap>
                <Title level={4} style={{ margin: 0, fontWeight: 600 }}>
                    {getHeaderTitle()}
                </Title>
                <Button onClick={onToday} style={{ borderRadius: 8, fontWeight: 600 }}>
                    Hôm nay
                </Button>
                <Space.Compact>
                    <Button aria-label="Kỳ trước" icon={<LeftOutlined />} onClick={onPrev} style={{ borderRadius: '8px 0 0 8px' }} />
                    <Button aria-label="Kỳ tiếp theo" icon={<RightOutlined />} onClick={onNext} style={{ borderRadius: '0 8px 8px 0' }} />
                </Space.Compact>
            </Space>

            {/* Cụm 2: Bộ lọc nhân sự (dành cho PM/Admin) & Bộ chuyển Ngày/Tuần/Tháng */}
            <Space size={12} align="center" wrap>
                {userRole !== 'member' && (
                    <Select
                        allowClear
                        placeholder="Tất cả nhân viên"
                        style={{ width: '100%', minWidth: 180 }}
                        value={selectedAssignee}
                        onChange={onAssigneeChange}
                        prefix={<UserOutlined style={{ color: '#0284c7' }} />}
                        options={resources.map((r) => ({
                            value: r.user?._id || r._id,
                            label: `${r.name || r.user?.name} (${r.position || 'Nhân sự'})`,
                        }))}
                    />
                )}

                <Segmented
                    value={viewMode}
                    onChange={onViewModeChange}
                    options={[
                        { label: 'Tháng', value: 'month' },
                        { label: 'Tuần', value: 'week' },
                        { label: 'Ngày', value: 'day' },
                    ]}
                    style={{ fontWeight: 600 }}
                />
            </Space>
        </div>
    );
}
