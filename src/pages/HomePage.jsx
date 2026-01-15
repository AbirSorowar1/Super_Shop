import React, { useState } from 'react';
import { Layout, Menu, Avatar, Dropdown, Button, Typography, Card, Row, Col, Statistic, Badge } from 'antd';
import {
    HomeOutlined,
    ShoppingOutlined,
    DashboardOutlined,
    UserOutlined,
    SettingOutlined,
    LogoutOutlined,
    MenuFoldOutlined,
    MenuUnfoldOutlined,
    RiseOutlined,
    FallOutlined,
    TeamOutlined,
    ShoppingCartOutlined
} from '@ant-design/icons';
import { signOut } from 'firebase/auth';
import { auth } from '../config/firebase';
import { useCart } from '../context/CartContext';

const { Header, Sider, Content } = Layout;
const { Title, Text } = Typography;

export default function HomePage({ user, onPageChange, currentPage, children }) {
    const [collapsed, setCollapsed] = useState(false);
    const { cartCount } = useCart();

    const handleLogout = async () => {
        try {
            await signOut(auth);
            localStorage.removeItem('user');
            window.location.reload();
        } catch (error) {
            console.error('Logout error:', error);
        }
    };

    const menuItems = [
        { key: 'home', icon: <HomeOutlined />, label: 'Home' },
        { key: 'products', icon: <ShoppingOutlined />, label: 'Products' },
        { key: 'dashboard', icon: <DashboardOutlined />, label: 'Dashboard' },
        { key: 'users', icon: <UserOutlined />, label: 'Users' },
        { key: 'settings', icon: <SettingOutlined />, label: 'Settings' },
    ];

    const userMenu = {
        items: [
            {
                key: 'profile',
                icon: <UserOutlined />,
                label: 'My Profile',
                onClick: () => onPageChange('profile'),
            },
            {
                key: 'settings',
                icon: <SettingOutlined />,
                label: 'Settings',
                onClick: () => onPageChange('settings'),
            },
            {
                type: 'divider',
            },
            {
                key: 'logout',
                icon: <LogoutOutlined />,
                label: 'Logout',
                onClick: handleLogout,
            },
        ],
    };

    return (
        <Layout className="min-h-screen">
            <Sider
                trigger={null}
                collapsible
                collapsed={collapsed}
                className="shadow-lg"
                style={{ background: '#001529' }}
            >
                <div className="p-4 text-center border-b border-gray-700">
                    {!collapsed ? (
                        <Title level={4} className="text-white m-0">Dashboard</Title>
                    ) : (
                        <Title level={4} className="text-white m-0">DB</Title>
                    )}
                </div>

                <Menu
                    theme="dark"
                    mode="inline"
                    selectedKeys={[currentPage]}
                    items={menuItems}
                    onClick={({ key }) => onPageChange(key)}
                    className="border-0"
                />
            </Sider>

            <Layout>
                <Header className="bg-white shadow-sm px-6 flex items-center justify-between">
                    <Button
                        type="text"
                        icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
                        onClick={() => setCollapsed(!collapsed)}
                        className="text-lg"
                    />

                    <div className="flex items-center gap-4">
                        <Badge count={cartCount} showZero>
                            <Button
                                type="text"
                                icon={<ShoppingCartOutlined className="text-xl" />}
                                onClick={() => onPageChange('profile')}
                                className="flex items-center"
                            >
                                Cart
                            </Button>
                        </Badge>

                        <Dropdown menu={userMenu} placement="bottomRight">
                            <div className="flex items-center gap-3 cursor-pointer hover:bg-gray-50 px-3 py-2 rounded-lg transition-colors">
                                <Avatar src={user?.photoURL} icon={<UserOutlined />} />
                                <div className="hidden md:block text-left">
                                    <div className="font-semibold text-sm">{user?.displayName}</div>
                                    <div className="text-xs text-gray-500">{user?.email}</div>
                                </div>
                            </div>
                        </Dropdown>
                    </div>
                </Header>

                <Content className="m-6">
                    {children ? children : (
                        <div>
                            <Title level={2} className="mb-6">Welcome back, {user?.displayName?.split(' ')[0]}! 👋</Title>

                            <Row gutter={[16, 16]}>
                                <Col xs={24} sm={12} lg={6}>
                                    <Card bordered={false} className="shadow-sm hover:shadow-md transition-shadow">
                                        <Statistic
                                            title="Total Revenue"
                                            value={112893}
                                            prefix="$"
                                            valueStyle={{ color: '#3f8600' }}
                                            suffix={<RiseOutlined />}
                                        />
                                        <Text type="secondary" className="text-xs">+20.1% from last month</Text>
                                    </Card>
                                </Col>

                                <Col xs={24} sm={12} lg={6}>
                                    <Card bordered={false} className="shadow-sm hover:shadow-md transition-shadow">
                                        <Statistic
                                            title="Total Orders"
                                            value={1234}
                                            valueStyle={{ color: '#1890ff' }}
                                        />
                                        <Text type="secondary" className="text-xs">+12% from last month</Text>
                                    </Card>
                                </Col>

                                <Col xs={24} sm={12} lg={6}>
                                    <Card bordered={false} className="shadow-sm hover:shadow-md transition-shadow">
                                        <Statistic
                                            title="Active Users"
                                            value={892}
                                            prefix={<TeamOutlined />}
                                            valueStyle={{ color: '#722ed1' }}
                                        />
                                        <Text type="secondary" className="text-xs">+5% from last month</Text>
                                    </Card>
                                </Col>

                                <Col xs={24} sm={12} lg={6}>
                                    <Card bordered={false} className="shadow-sm hover:shadow-md transition-shadow">
                                        <Statistic
                                            title="Bounce Rate"
                                            value={23.5}
                                            suffix="%"
                                            valueStyle={{ color: '#cf1322' }}
                                            prefix={<FallOutlined />}
                                        />
                                        <Text type="secondary" className="text-xs">-3% from last month</Text>
                                    </Card>
                                </Col>
                            </Row>

                            <Row gutter={[16, 16]} className="mt-6">
                                <Col xs={24} lg={16}>
                                    <Card
                                        title="Recent Activity"
                                        bordered={false}
                                        className="shadow-sm"
                                    >
                                        <div className="space-y-4">
                                            {[1, 2, 3, 4, 5].map(i => (
                                                <div key={i} className="flex items-center gap-4 p-3 hover:bg-gray-50 rounded-lg transition-colors">
                                                    <Avatar style={{ backgroundColor: '#1890ff' }}>U{i}</Avatar>
                                                    <div className="flex-1">
                                                        <div className="font-semibold">User {i} completed a purchase</div>
                                                        <Text type="secondary" className="text-xs">{i} hours ago</Text>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </Card>
                                </Col>

                                <Col xs={24} lg={8}>
                                    <Card
                                        title="Quick Actions"
                                        bordered={false}
                                        className="shadow-sm"
                                    >
                                        <div className="space-y-3">
                                            <Button type="primary" block size="large" onClick={() => onPageChange('products')}>
                                                Browse Products
                                            </Button>
                                            <Button block size="large" onClick={() => onPageChange('users')}>
                                                Manage Users
                                            </Button>
                                            <Button block size="large" onClick={() => onPageChange('dashboard')}>
                                                View Reports
                                            </Button>
                                            <Button block size="large" onClick={() => onPageChange('settings')}>
                                                Settings
                                            </Button>
                                        </div>
                                    </Card>
                                </Col>
                            </Row>
                        </div>
                    )}
                </Content>
            </Layout>
        </Layout>
    );
}