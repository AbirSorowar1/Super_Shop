import React, { useState } from 'react';
import { Card, Row, Col, Typography, Switch, Button, Input, Select, message, Divider, Avatar } from 'antd';
import {
    UserOutlined,
    BellOutlined,
    LockOutlined,
    GlobalOutlined,
    SaveOutlined,
    CameraOutlined,
    MailOutlined,
    PhoneOutlined
} from '@ant-design/icons';
import { ref, set } from 'firebase/database';
import { database } from '../config/firebase';

const { Title, Text } = Typography;
const { TextArea } = Input;
const { Option } = Select;

export default function SettingsPage({ user }) {
    const [settings, setSettings] = useState({
        emailNotifications: true,
        pushNotifications: false,
        weeklyReport: true,
        darkMode: false,
        language: 'en',
        timezone: 'UTC+6',
        twoFactor: false,
        publicProfile: true
    });

    const [profile, setProfile] = useState({
        displayName: user?.displayName || '',
        email: user?.email || '',
        phone: '+880 1234567890',
        bio: 'Full-stack developer passionate about creating amazing user experiences.',
        location: 'Dhaka, Bangladesh',
        website: 'https://example.com'
    });

    const [loading, setLoading] = useState(false);

    const handleSettingChange = async (key, value) => {
        const newSettings = { ...settings, [key]: value };
        setSettings(newSettings);

        // Save to Firebase
        try {
            const settingsRef = ref(database, `userSettings/${user.uid}`);
            await set(settingsRef, newSettings);
            message.success(`${key} updated successfully`);
        } catch (error) {
            console.error('Error saving settings:', error);
            message.error('Failed to save settings');
        }
    };

    const handleProfileUpdate = async () => {
        setLoading(true);
        try {
            const profileRef = ref(database, `userProfiles/${user.uid}`);
            await set(profileRef, {
                ...profile,
                updatedAt: new Date().toISOString()
            });

            message.success('Profile updated successfully!');
        } catch (error) {
            console.error('Error updating profile:', error);
            message.error('Failed to update profile');
        } finally {
            setLoading(false);
        }
    };

    const handlePasswordChange = () => {
        message.success('Password change email sent!');
    };

    return (
        <div className="p-6">
            <Title level={2} className="mb-6">Settings</Title>

            <Row gutter={[16, 16]}>
                {/* Profile Settings */}
                <Col xs={24} lg={12}>
                    <Card
                        title={
                            <div className="flex items-center gap-2">
                                <UserOutlined />
                                <span>Profile Settings</span>
                            </div>
                        }
                        bordered={false}
                        className="shadow-sm"
                    >
                        <div className="flex justify-center mb-6">
                            <div className="relative">
                                <Avatar size={100} src={user?.photoURL} icon={<UserOutlined />} />
                                <Button
                                    type="primary"
                                    shape="circle"
                                    icon={<CameraOutlined />}
                                    size="small"
                                    className="absolute bottom-0 right-0"
                                    onClick={() => message.info('Upload feature coming soon!')}
                                />
                            </div>
                        </div>

                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium mb-2">Display Name</label>
                                <Input
                                    size="large"
                                    value={profile.displayName}
                                    onChange={e => setProfile({ ...profile, displayName: e.target.value })}
                                    prefix={<UserOutlined className="text-gray-400" />}
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium mb-2">Email</label>
                                <Input
                                    size="large"
                                    value={profile.email}
                                    disabled
                                    prefix={<MailOutlined className="text-gray-400" />}
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium mb-2">Phone</label>
                                <Input
                                    size="large"
                                    value={profile.phone}
                                    onChange={e => setProfile({ ...profile, phone: e.target.value })}
                                    prefix={<PhoneOutlined className="text-gray-400" />}
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium mb-2">Bio</label>
                                <TextArea
                                    rows={3}
                                    value={profile.bio}
                                    onChange={e => setProfile({ ...profile, bio: e.target.value })}
                                    placeholder="Tell us about yourself..."
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium mb-2">Location</label>
                                <Input
                                    size="large"
                                    value={profile.location}
                                    onChange={e => setProfile({ ...profile, location: e.target.value })}
                                    prefix={<GlobalOutlined className="text-gray-400" />}
                                />
                            </div>

                            <Button
                                type="primary"
                                icon={<SaveOutlined />}
                                size="large"
                                block
                                onClick={handleProfileUpdate}
                                loading={loading}
                                className="mt-4"
                            >
                                Update Profile
                            </Button>
                        </div>
                    </Card>
                </Col>

                {/* Notification Settings */}
                <Col xs={24} lg={12}>
                    <Card
                        title={
                            <div className="flex items-center gap-2">
                                <BellOutlined />
                                <span>Notification Settings</span>
                            </div>
                        }
                        bordered={false}
                        className="shadow-sm mb-4"
                    >
                        <div className="space-y-4">
                            <div className="flex items-center justify-between">
                                <div>
                                    <Text strong>Email Notifications</Text>
                                    <div className="text-xs text-gray-500">Receive email about your account activity</div>
                                </div>
                                <Switch
                                    checked={settings.emailNotifications}
                                    onChange={(checked) => handleSettingChange('emailNotifications', checked)}
                                />
                            </div>

                            <Divider className="my-3" />

                            <div className="flex items-center justify-between">
                                <div>
                                    <Text strong>Push Notifications</Text>
                                    <div className="text-xs text-gray-500">Receive push notifications on your device</div>
                                </div>
                                <Switch
                                    checked={settings.pushNotifications}
                                    onChange={(checked) => handleSettingChange('pushNotifications', checked)}
                                />
                            </div>

                            <Divider className="my-3" />

                            <div className="flex items-center justify-between">
                                <div>
                                    <Text strong>Weekly Report</Text>
                                    <div className="text-xs text-gray-500">Get weekly summary of your activities</div>
                                </div>
                                <Switch
                                    checked={settings.weeklyReport}
                                    onChange={(checked) => handleSettingChange('weeklyReport', checked)}
                                />
                            </div>
                        </div>
                    </Card>

                    {/* Security Settings */}
                    <Card
                        title={
                            <div className="flex items-center gap-2">
                                <LockOutlined />
                                <span>Security Settings</span>
                            </div>
                        }
                        bordered={false}
                        className="shadow-sm mb-4"
                    >
                        <div className="space-y-4">
                            <div className="flex items-center justify-between">
                                <div>
                                    <Text strong>Two-Factor Authentication</Text>
                                    <div className="text-xs text-gray-500">Add an extra layer of security</div>
                                </div>
                                <Switch
                                    checked={settings.twoFactor}
                                    onChange={(checked) => handleSettingChange('twoFactor', checked)}
                                />
                            </div>

                            <Divider className="my-3" />

                            <div className="flex items-center justify-between">
                                <div>
                                    <Text strong>Public Profile</Text>
                                    <div className="text-xs text-gray-500">Make your profile visible to others</div>
                                </div>
                                <Switch
                                    checked={settings.publicProfile}
                                    onChange={(checked) => handleSettingChange('publicProfile', checked)}
                                />
                            </div>

                            <Divider className="my-3" />

                            <Button
                                block
                                size="large"
                                onClick={handlePasswordChange}
                            >
                                Change Password
                            </Button>
                        </div>
                    </Card>

                    {/* Preferences */}
                    <Card
                        title={
                            <div className="flex items-center gap-2">
                                <GlobalOutlined />
                                <span>Preferences</span>
                            </div>
                        }
                        bordered={false}
                        className="shadow-sm"
                    >
                        <div className="space-y-4">
                            <div className="flex items-center justify-between">
                                <div>
                                    <Text strong>Dark Mode</Text>
                                    <div className="text-xs text-gray-500">Use dark theme</div>
                                </div>
                                <Switch
                                    checked={settings.darkMode}
                                    onChange={(checked) => handleSettingChange('darkMode', checked)}
                                />
                            </div>

                            <Divider className="my-3" />

                            <div>
                                <label className="block text-sm font-medium mb-2">Language</label>
                                <Select
                                    size="large"
                                    style={{ width: '100%' }}
                                    value={settings.language}
                                    onChange={(value) => handleSettingChange('language', value)}
                                >
                                    <Option value="en">English</Option>
                                    <Option value="bn">বাংলা (Bengali)</Option>
                                    <Option value="es">Español</Option>
                                    <Option value="fr">Français</Option>
                                </Select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium mb-2">Timezone</label>
                                <Select
                                    size="large"
                                    style={{ width: '100%' }}
                                    value={settings.timezone}
                                    onChange={(value) => handleSettingChange('timezone', value)}
                                >
                                    <Option value="UTC+6">UTC+6 (Dhaka)</Option>
                                    <Option value="UTC+0">UTC+0 (London)</Option>
                                    <Option value="UTC-5">UTC-5 (New York)</Option>
                                    <Option value="UTC-8">UTC-8 (Los Angeles)</Option>
                                </Select>
                            </div>
                        </div>
                    </Card>
                </Col>
            </Row>
        </div>
    );
}