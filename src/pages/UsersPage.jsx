import React, { useState, useEffect } from 'react';
import { Table, Card, Avatar, Tag, Button, Input, Space, Typography, Modal, message } from 'antd';
import {
    UserOutlined,
    SearchOutlined,
    PlusOutlined,
    EditOutlined,
    DeleteOutlined,
    MailOutlined,
    PhoneOutlined
} from '@ant-design/icons';
import { ref, push, set, remove } from 'firebase/database';
import { database } from '../config/firebase';

const { Title } = Typography;

export default function UsersPage() {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(false);
    const [searchText, setSearchText] = useState('');
    const [isModalVisible, setIsModalVisible] = useState(false);
    const [newUser, setNewUser] = useState({
        name: '',
        email: '',
        phone: '',
        role: 'User',
        gender: 'male'
    });

    useEffect(() => {
        fetchUsers();
    }, []);

    const fetchUsers = async () => {
        setLoading(true);
        try {
            const response = await fetch('https://dummyjson.com/users?limit=30');
            const data = await response.json();

            const formattedUsers = data.users.map(user => ({
                key: user.id,
                id: user.id,
                name: `${user.firstName} ${user.lastName}`,
                email: user.email,
                phone: user.phone,
                age: user.age,
                gender: user.gender,
                role: user.role || 'User',
                avatar: user.image,
                company: user.company.name,
                status: Math.random() > 0.3 ? 'Active' : 'Inactive'
            }));

            setUsers(formattedUsers);
        } catch (error) {
            console.error('Error fetching users:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleAddUser = () => {
        setIsModalVisible(true);
    };

    const handleModalOk = async () => {
        try {
            if (!newUser.name || !newUser.email || !newUser.phone) {
                message.error('Please fill all fields');
                return;
            }

            const usersRef = ref(database, 'users');
            const newUserRef = push(usersRef);

            await set(newUserRef, {
                ...newUser,
                createdAt: new Date().toISOString(),
                status: 'Active'
            });

            message.success('User added successfully!');
            setIsModalVisible(false);
            setNewUser({ name: '', email: '', phone: '', role: 'User', gender: 'male' });
            fetchUsers();
        } catch (error) {
            console.error('Error adding user:', error);
            message.error('Failed to add user');
        }
    };

    const handleDelete = async (userId) => {
        Modal.confirm({
            title: 'Are you sure you want to delete this user?',
            content: 'This action cannot be undone.',
            okText: 'Yes, Delete',
            okType: 'danger',
            cancelText: 'Cancel',
            onOk: async () => {
                try {
                    const userRef = ref(database, `users/${userId}`);
                    await remove(userRef);

                    setUsers(users.filter(user => user.id !== userId));
                    message.success('User deleted successfully');
                } catch (error) {
                    console.error('Error deleting user:', error);
                    message.error('Failed to delete user');
                }
            }
        });
    };

    const columns = [
        {
            title: 'User',
            dataIndex: 'name',
            key: 'name',
            render: (text, record) => (
                <div className="flex items-center gap-3">
                    <Avatar src={record.avatar} size={40} icon={<UserOutlined />} />
                    <div>
                        <div className="font-semibold">{text}</div>
                        <div className="text-xs text-gray-500">{record.company}</div>
                    </div>
                </div>
            ),
            filteredValue: searchText ? [searchText] : null,
            onFilter: (value, record) =>
                record.name.toLowerCase().includes(value.toLowerCase()) ||
                record.email.toLowerCase().includes(value.toLowerCase())
        },
        {
            title: 'Contact',
            key: 'contact',
            render: (_, record) => (
                <div className="space-y-1">
                    <div className="flex items-center gap-2 text-sm">
                        <MailOutlined className="text-gray-400" />
                        <span>{record.email}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                        <PhoneOutlined className="text-gray-400" />
                        <span>{record.phone}</span>
                    </div>
                </div>
            )
        },
        {
            title: 'Age',
            dataIndex: 'age',
            key: 'age',
            sorter: (a, b) => a.age - b.age,
            width: 80
        },
        {
            title: 'Gender',
            dataIndex: 'gender',
            key: 'gender',
            render: (gender) => (
                <Tag color={gender === 'male' ? 'blue' : 'pink'}>
                    {gender.charAt(0).toUpperCase() + gender.slice(1)}
                </Tag>
            ),
            filters: [
                { text: 'Male', value: 'male' },
                { text: 'Female', value: 'female' }
            ],
            onFilter: (value, record) => record.gender === value
        },
        {
            title: 'Role',
            dataIndex: 'role',
            key: 'role',
            render: (role) => (
                <Tag color={role === 'admin' ? 'red' : 'default'}>
                    {role}
                </Tag>
            )
        },
        {
            title: 'Status',
            dataIndex: 'status',
            key: 'status',
            render: (status) => (
                <Tag color={status === 'Active' ? 'success' : 'default'}>
                    {status}
                </Tag>
            ),
            filters: [
                { text: 'Active', value: 'Active' },
                { text: 'Inactive', value: 'Inactive' }
            ],
            onFilter: (value, record) => record.status === value
        },
        {
            title: 'Actions',
            key: 'actions',
            width: 120,
            render: (_, record) => (
                <Space>
                    <Button
                        type="text"
                        icon={<EditOutlined />}
                        onClick={() => message.info('Edit feature coming soon!')}
                    />
                    <Button
                        type="text"
                        danger
                        icon={<DeleteOutlined />}
                        onClick={() => handleDelete(record.id)}
                    />
                </Space>
            )
        }
    ];

    return (
        <div className="p-6">
            <div className="flex justify-between items-center mb-6">
                <div>
                    <Title level={2} className="m-0">Users Management</Title>
                    <p className="text-gray-500 mt-1">Manage your team members and their permissions</p>
                </div>
                <Button
                    type="primary"
                    icon={<PlusOutlined />}
                    size="large"
                    onClick={handleAddUser}
                >
                    Add New User
                </Button>
            </div>

            <Card bordered={false} className="shadow-sm">
                <div className="mb-4">
                    <Input
                        placeholder="Search by name or email..."
                        prefix={<SearchOutlined />}
                        size="large"
                        value={searchText}
                        onChange={e => setSearchText(e.target.value)}
                        allowClear
                        style={{ maxWidth: 400 }}
                    />
                </div>

                <Table
                    columns={columns}
                    dataSource={users}
                    loading={loading}
                    pagination={{
                        pageSize: 10,
                        showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} users`
                    }}
                    scroll={{ x: 1000 }}
                />
            </Card>

            <Modal
                title="Add New User"
                open={isModalVisible}
                onOk={handleModalOk}
                onCancel={() => {
                    setIsModalVisible(false);
                    setNewUser({ name: '', email: '', phone: '', role: 'User', gender: 'male' });
                }}
                width={600}
            >
                <div className="space-y-4 mt-4">
                    <div>
                        <label className="block text-sm font-medium mb-2">Full Name *</label>
                        <Input
                            placeholder="John Doe"
                            size="large"
                            value={newUser.name}
                            onChange={e => setNewUser({ ...newUser, name: e.target.value })}
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium mb-2">Email *</label>
                        <Input
                            type="email"
                            placeholder="john@example.com"
                            size="large"
                            value={newUser.email}
                            onChange={e => setNewUser({ ...newUser, email: e.target.value })}
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium mb-2">Phone Number *</label>
                        <Input
                            placeholder="+1234567890"
                            size="large"
                            value={newUser.phone}
                            onChange={e => setNewUser({ ...newUser, phone: e.target.value })}
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium mb-2">Role *</label>
                        <select
                            className="w-full h-10 px-3 border border-gray-300 rounded"
                            value={newUser.role}
                            onChange={e => setNewUser({ ...newUser, role: e.target.value })}
                        >
                            <option value="User">User</option>
                            <option value="admin">Admin</option>
                            <option value="moderator">Moderator</option>
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-medium mb-2">Gender *</label>
                        <select
                            className="w-full h-10 px-3 border border-gray-300 rounded"
                            value={newUser.gender}
                            onChange={e => setNewUser({ ...newUser, gender: e.target.value })}
                        >
                            <option value="male">Male</option>
                            <option value="female">Female</option>
                            <option value="other">Other</option>
                        </select>
                    </div>
                </div>
            </Modal>
        </div>
    );
}