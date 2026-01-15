import React, { useState } from 'react';
import { Card, Row, Col, Typography, Avatar, Button, Table, Tag, Tabs, InputNumber, Divider, Empty, Modal } from 'antd';
import {
    UserOutlined,
    ShoppingCartOutlined,
    HistoryOutlined,
    DeleteOutlined,
    CheckCircleOutlined
} from '@ant-design/icons';
import { useCart } from '../context/CartContext';

const { Title, Text } = Typography;
const { TabPane } = Tabs;

export default function ProfilePage({ user }) {
    const { cartItems, orders, removeFromCart, updateQuantity, getCartTotal, placeOrder, loading } = useCart();
    const [orderModalVisible, setOrderModalVisible] = useState(false);

    const handlePlaceOrder = async () => {
        const success = await placeOrder();
        if (success) {
            setOrderModalVisible(false);
        }
    };

    const cartColumns = [
        {
            title: 'Product',
            dataIndex: 'title',
            key: 'title',
            render: (text, record) => (
                <div className="flex items-center gap-3">
                    <img src={record.thumbnail} alt={text} className="w-16 h-16 object-cover rounded" />
                    <div>
                        <div className="font-semibold">{text}</div>
                        <Text type="secondary" className="text-xs">ID: {record.productId}</Text>
                    </div>
                </div>
            )
        },
        {
            title: 'Price',
            dataIndex: 'price',
            key: 'price',
            render: (price, record) => {
                const finalPrice = price * (1 - record.discountPercentage / 100);
                return (
                    <div>
                        <Text delete type="secondary" className="text-xs block">${price}</Text>
                        <Text strong className="text-green-600">${finalPrice.toFixed(2)}</Text>
                    </div>
                );
            }
        },
        {
            title: 'Quantity',
            dataIndex: 'quantity',
            key: 'quantity',
            render: (quantity, record) => (
                <InputNumber
                    min={1}
                    max={10}
                    value={quantity}
                    onChange={(value) => updateQuantity(record.id, value)}
                    size="small"
                />
            )
        },
        {
            title: 'Subtotal',
            key: 'subtotal',
            render: (_, record) => {
                const finalPrice = record.price * (1 - record.discountPercentage / 100);
                const subtotal = finalPrice * record.quantity;
                return <Text strong>${subtotal.toFixed(2)}</Text>;
            }
        },
        {
            title: 'Action',
            key: 'action',
            render: (_, record) => (
                <Button
                    type="text"
                    danger
                    icon={<DeleteOutlined />}
                    onClick={() => removeFromCart(record.id)}
                >
                    Remove
                </Button>
            )
        }
    ];

    const orderColumns = [
        {
            title: 'Order ID',
            dataIndex: 'id',
            key: 'id',
            render: (id) => <Text strong>#{id.substring(0, 8)}</Text>
        },
        {
            title: 'Date',
            dataIndex: 'date',
            key: 'date',
            render: (date) => new Date(date).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'short',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            })
        },
        {
            title: 'Items',
            dataIndex: 'items',
            key: 'items',
            render: (items) => <Tag color="blue">{items.length} items</Tag>
        },
        {
            title: 'Total',
            dataIndex: 'total',
            key: 'total',
            render: (total) => <Text strong className="text-green-600">${total}</Text>
        },
        {
            title: 'Status',
            dataIndex: 'status',
            key: 'status',
            render: (status) => (
                <Tag color={status === 'Completed' ? 'success' : 'processing'}>
                    {status}
                </Tag>
            )
        }
    ];

    return (
        <div className="p-6">
            <Row gutter={[16, 16]}>
                {/* Profile Info Card */}
                <Col xs={24} lg={8}>
                    <Card bordered={false} className="shadow-sm text-center">
                        <Avatar size={120} src={user?.photoURL} icon={<UserOutlined />} className="mb-4" />
                        <Title level={3} className="mb-2">{user?.displayName}</Title>
                        <Text type="secondary" className="block mb-4">{user?.email}</Text>

                        <Divider />

                        <Row gutter={16} className="mt-4">
                            <Col span={12}>
                                <Statistic title="Total Orders" value={orders.length} />
                            </Col>
                            <Col span={12}>
                                <Statistic
                                    title="Total Spent"
                                    value={orders.reduce((sum, order) => sum + parseFloat(order.total), 0).toFixed(2)}
                                    prefix="$"
                                />
                            </Col>
                        </Row>

                        <Divider />

                        <div className="text-left space-y-2">
                            <div className="flex justify-between">
                                <Text type="secondary">Member Since:</Text>
                                <Text strong>{new Date(user?.metadata?.creationTime || Date.now()).toLocaleDateString()}</Text>
                            </div>
                            <div className="flex justify-between">
                                <Text type="secondary">Cart Items:</Text>
                                <Text strong>{cartItems.length}</Text>
                            </div>
                        </div>
                    </Card>
                </Col>

                {/* Shopping Cart & Orders */}
                <Col xs={24} lg={16}>
                    <Card bordered={false} className="shadow-sm">
                        <Tabs defaultActiveKey="cart">
                            <TabPane
                                tab={
                                    <span>
                                        <ShoppingCartOutlined />
                                        Shopping Cart ({cartItems.length})
                                    </span>
                                }
                                key="cart"
                            >
                                {cartItems.length === 0 ? (
                                    <Empty
                                        description="Your cart is empty"
                                        image={Empty.PRESENTED_IMAGE_SIMPLE}
                                    >
                                        <Button type="primary">Start Shopping</Button>
                                    </Empty>
                                ) : (
                                    <>
                                        <Table
                                            columns={cartColumns}
                                            dataSource={cartItems}
                                            pagination={false}
                                            rowKey="id"
                                            scroll={{ x: 800 }}
                                        />

                                        <div className="mt-6 bg-gray-50 p-4 rounded-lg">
                                            <Row justify="end">
                                                <Col xs={24} md={12} lg={8}>
                                                    <div className="space-y-2">
                                                        <div className="flex justify-between">
                                                            <Text>Subtotal:</Text>
                                                            <Text strong>${getCartTotal().toFixed(2)}</Text>
                                                        </div>
                                                        <div className="flex justify-between">
                                                            <Text>Tax (10%):</Text>
                                                            <Text strong>${(getCartTotal() * 0.1).toFixed(2)}</Text>
                                                        </div>
                                                        <Divider className="my-2" />
                                                        <div className="flex justify-between">
                                                            <Text strong className="text-lg">Total:</Text>
                                                            <Text strong className="text-lg text-green-600">
                                                                ${(getCartTotal() * 1.1).toFixed(2)}
                                                            </Text>
                                                        </div>
                                                        <Button
                                                            type="primary"
                                                            size="large"
                                                            block
                                                            icon={<CheckCircleOutlined />}
                                                            onClick={() => setOrderModalVisible(true)}
                                                            loading={loading}
                                                            className="mt-4"
                                                        >
                                                            Place Order
                                                        </Button>
                                                    </div>
                                                </Col>
                                            </Row>
                                        </div>
                                    </>
                                )}
                            </TabPane>

                            <TabPane
                                tab={
                                    <span>
                                        <HistoryOutlined />
                                        Order History ({orders.length})
                                    </span>
                                }
                                key="orders"
                            >
                                {orders.length === 0 ? (
                                    <Empty
                                        description="No orders yet"
                                        image={Empty.PRESENTED_IMAGE_SIMPLE}
                                    />
                                ) : (
                                    <Table
                                        columns={orderColumns}
                                        dataSource={orders}
                                        rowKey="id"
                                        expandable={{
                                            expandedRowRender: (record) => (
                                                <div className="p-4 bg-gray-50 rounded">
                                                    <Title level={5} className="mb-3">Order Items:</Title>
                                                    <Row gutter={[16, 16]}>
                                                        {record.items.map((item, index) => (
                                                            <Col xs={24} sm={12} md={8} key={index}>
                                                                <Card size="small" hoverable>
                                                                    <div className="flex gap-3">
                                                                        <img
                                                                            src={item.thumbnail}
                                                                            alt={item.title}
                                                                            className="w-16 h-16 object-cover rounded"
                                                                        />
                                                                        <div className="flex-1">
                                                                            <Text strong className="block mb-1">{item.title}</Text>
                                                                            <Text type="secondary" className="text-xs block">
                                                                                Qty: {item.quantity}
                                                                            </Text>
                                                                            <Text className="text-green-600 font-semibold">
                                                                                ${(item.price * (1 - item.discountPercentage / 100)).toFixed(2)}
                                                                            </Text>
                                                                        </div>
                                                                    </div>
                                                                </Card>
                                                            </Col>
                                                        ))}
                                                    </Row>
                                                </div>
                                            ),
                                        }}
                                    />
                                )}
                            </TabPane>
                        </Tabs>
                    </Card>
                </Col>
            </Row>

            <Modal
                title="Confirm Order"
                open={orderModalVisible}
                onOk={handlePlaceOrder}
                onCancel={() => setOrderModalVisible(false)}
                okText="Confirm & Place Order"
                confirmLoading={loading}
            >
                <div className="space-y-4">
                    <Text>Are you sure you want to place this order?</Text>

                    <div className="bg-gray-50 p-4 rounded">
                        <div className="flex justify-between mb-2">
                            <Text>Items:</Text>
                            <Text strong>{cartItems.length}</Text>
                        </div>
                        <div className="flex justify-between mb-2">
                            <Text>Subtotal:</Text>
                            <Text strong>${getCartTotal().toFixed(2)}</Text>
                        </div>
                        <div className="flex justify-between mb-2">
                            <Text>Tax (10%):</Text>
                            <Text strong>${(getCartTotal() * 0.1).toFixed(2)}</Text>
                        </div>
                        <Divider className="my-2" />
                        <div className="flex justify-between">
                            <Text strong className="text-lg">Total Amount:</Text>
                            <Text strong className="text-lg text-green-600">
                                ${(getCartTotal() * 1.1).toFixed(2)}
                            </Text>
                        </div>
                    </div>
                </div>
            </Modal>
        </div>
    );
}

function Statistic({ title, value, prefix }) {
    return (
        <div className="text-center">
            <Text type="secondary" className="block mb-1">{title}</Text>
            <Text strong className="text-2xl">
                {prefix}{value}
            </Text>
        </div>
    );
}