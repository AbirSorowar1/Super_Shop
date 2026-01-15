import React, { useState, useEffect } from 'react';
import { Card, Row, Col, Table, Progress, Tag, Typography, Statistic, Timeline } from 'antd';
import {
    ArrowUpOutlined,
    ArrowDownOutlined,
    ClockCircleOutlined,
    CheckCircleOutlined,
    SyncOutlined,
    CloseCircleOutlined
} from '@ant-design/icons';

const { Title, Text } = Typography;

export default function DashboardPage() {
    const [salesData, setSalesData] = useState([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        fetchSalesData();
    }, []);

    const fetchSalesData = async () => {
        setLoading(true);
        try {
            const response = await fetch('https://dummyjson.com/carts?limit=10');
            const data = await response.json();

            const formattedData = data.carts.map((cart, index) => ({
                key: index,
                orderId: `ORD-${1000 + index}`,
                userId: cart.userId,
                products: cart.products.length,
                total: cart.total,
                discountedTotal: cart.discountedTotal,
                status: ['Completed', 'Pending', 'Processing', 'Shipped'][Math.floor(Math.random() * 4)]
            }));

            setSalesData(formattedData);
        } catch (error) {
            console.error('Error fetching sales data:', error);
        } finally {
            setLoading(false);
        }
    };

    const columns = [
        {
            title: 'Order ID',
            dataIndex: 'orderId',
            key: 'orderId',
            render: (text) => <Text strong>{text}</Text>
        },
        {
            title: 'User ID',
            dataIndex: 'userId',
            key: 'userId',
        },
        {
            title: 'Products',
            dataIndex: 'products',
            key: 'products',
            render: (count) => <Tag color="blue">{count} items</Tag>
        },
        {
            title: 'Total',
            dataIndex: 'total',
            key: 'total',
            render: (amount) => `$${amount.toFixed(2)}`
        },
        {
            title: 'Final Amount',
            dataIndex: 'discountedTotal',
            key: 'discountedTotal',
            render: (amount) => <Text strong className="text-green-600">${amount.toFixed(2)}</Text>
        },
        {
            title: 'Status',
            dataIndex: 'status',
            key: 'status',
            render: (status) => {
                const colors = {
                    'Completed': 'success',
                    'Pending': 'warning',
                    'Processing': 'processing',
                    'Shipped': 'blue'
                };
                return <Tag color={colors[status]}>{status}</Tag>;
            }
        }
    ];

    const timelineData = [
        { color: 'green', icon: <CheckCircleOutlined />, title: 'Order #1234 completed', time: '2 hours ago' },
        { color: 'blue', icon: <SyncOutlined spin />, title: 'Processing order #1235', time: '3 hours ago' },
        { color: 'orange', icon: <ClockCircleOutlined />, title: 'New order #1236 received', time: '5 hours ago' },
        { color: 'red', icon: <CloseCircleOutlined />, title: 'Order #1230 cancelled', time: '1 day ago' },
    ];

    return (
        <div className="p-6">
            <Title level={2} className="mb-6">Analytics Dashboard</Title>

            <Row gutter={[16, 16]} className="mb-6">
                <Col xs={24} sm={12} lg={6}>
                    <Card bordered={false} className="shadow-sm">
                        <Statistic
                            title="Monthly Revenue"
                            value={48290}
                            prefix="$"
                            suffix={<ArrowUpOutlined style={{ color: '#3f8600' }} />}
                            valueStyle={{ color: '#3f8600' }}
                        />
                        <Progress percent={75} strokeColor="#3f8600" showInfo={false} className="mt-2" />
                        <Text type="secondary" className="text-xs">75% of target</Text>
                    </Card>
                </Col>

                <Col xs={24} sm={12} lg={6}>
                    <Card bordered={false} className="shadow-sm">
                        <Statistic
                            title="Total Orders"
                            value={326}
                            suffix={<ArrowUpOutlined style={{ color: '#1890ff' }} />}
                            valueStyle={{ color: '#1890ff' }}
                        />
                        <Progress percent={60} strokeColor="#1890ff" showInfo={false} className="mt-2" />
                        <Text type="secondary" className="text-xs">+15% vs last month</Text>
                    </Card>
                </Col>

                <Col xs={24} sm={12} lg={6}>
                    <Card bordered={false} className="shadow-sm">
                        <Statistic
                            title="Conversion Rate"
                            value={3.24}
                            suffix="%"
                            valueStyle={{ color: '#722ed1' }}
                        />
                        <Progress percent={32} strokeColor="#722ed1" showInfo={false} className="mt-2" />
                        <Text type="secondary" className="text-xs">Industry avg: 2.5%</Text>
                    </Card>
                </Col>

                <Col xs={24} sm={12} lg={6}>
                    <Card bordered={false} className="shadow-sm">
                        <Statistic
                            title="Cart Abandonment"
                            value={12.8}
                            suffix={<ArrowDownOutlined style={{ color: '#cf1322' }} />}
                            valueStyle={{ color: '#cf1322' }}
                        />
                        <Progress percent={88} strokeColor="#cf1322" showInfo={false} className="mt-2" />
                        <Text type="secondary" className="text-xs">Down from 15.2%</Text>
                    </Card>
                </Col>
            </Row>

            <Row gutter={[16, 16]}>
                <Col xs={24} lg={16}>
                    <Card
                        title="Recent Orders"
                        bordered={false}
                        className="shadow-sm"
                        extra={<a href="#">View All</a>}
                    >
                        <Table
                            columns={columns}
                            dataSource={salesData}
                            loading={loading}
                            pagination={{ pageSize: 5 }}
                            scroll={{ x: 800 }}
                        />
                    </Card>
                </Col>

                <Col xs={24} lg={8}>
                    <Card
                        title="Activity Timeline"
                        bordered={false}
                        className="shadow-sm"
                    >
                        <Timeline>
                            {timelineData.map((item, index) => (
                                <Timeline.Item
                                    key={index}
                                    color={item.color}
                                    dot={item.icon}
                                >
                                    <Text strong className="block">{item.title}</Text>
                                    <Text type="secondary" className="text-xs">{item.time}</Text>
                                </Timeline.Item>
                            ))}
                        </Timeline>
                    </Card>

                    <Card
                        title="Performance Metrics"
                        bordered={false}
                        className="shadow-sm mt-4"
                    >
                        <div className="space-y-4">
                            <div>
                                <div className="flex justify-between mb-1">
                                    <Text>Customer Satisfaction</Text>
                                    <Text strong>92%</Text>
                                </div>
                                <Progress percent={92} strokeColor="#52c41a" />
                            </div>

                            <div>
                                <div className="flex justify-between mb-1">
                                    <Text>Delivery Success Rate</Text>
                                    <Text strong>88%</Text>
                                </div>
                                <Progress percent={88} strokeColor="#1890ff" />
                            </div>

                            <div>
                                <div className="flex justify-between mb-1">
                                    <Text>Product Quality</Text>
                                    <Text strong>95%</Text>
                                </div>
                                <Progress percent={95} strokeColor="#722ed1" />
                            </div>

                            <div>
                                <div className="flex justify-between mb-1">
                                    <Text>Response Time</Text>
                                    <Text strong>78%</Text>
                                </div>
                                <Progress percent={78} strokeColor="#faad14" />
                            </div>
                        </div>
                    </Card>
                </Col>
            </Row>
        </div>
    );
}