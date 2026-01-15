import React from 'react';
import { Card, Button, Typography, Space } from 'antd';
import { GoogleOutlined, LoginOutlined } from '@ant-design/icons';
import { signInWithPopup } from 'firebase/auth';
import { auth, googleProvider } from '../config/firebase';

const { Title, Text } = Typography;

export default function LoginPage({ onLoginSuccess }) {
    const [loading, setLoading] = React.useState(false);

    const handleGoogleLogin = async () => {
        setLoading(true);
        try {
            const result = await signInWithPopup(auth, googleProvider);
            const user = result.user;

            // Store user info in localStorage
            localStorage.setItem('user', JSON.stringify({
                uid: user.uid,
                email: user.email,
                displayName: user.displayName,
                photoURL: user.photoURL
            }));

            onLoginSuccess(user);
        } catch (error) {
            console.error('Login error:', error);
            alert('Login failed: ' + error.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
            <div className="absolute inset-0 bg-grid-pattern opacity-5"></div>

            <Card
                className="w-full max-w-md shadow-2xl rounded-2xl relative z-10"
                bordered={false}
            >
                <Space direction="vertical" size="large" className="w-full text-center">
                    <div className="flex justify-center mb-4">
                        <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                            <LoginOutlined className="text-4xl text-white" />
                        </div>
                    </div>

                    <div>
                        <Title level={2} className="mb-2">Welcome Back!</Title>
                        <Text type="secondary" className="text-base">
                            Sign in to access your dashboard
                        </Text>
                    </div>

                    <div className="pt-4 pb-2">
                        <Button
                            type="primary"
                            size="large"
                            icon={<GoogleOutlined />}
                            onClick={handleGoogleLogin}
                            loading={loading}
                            className="w-full h-12 text-base font-semibold bg-gradient-to-r from-blue-500 to-purple-600 border-0 hover:from-blue-600 hover:to-purple-700"
                        >
                            Sign in with Google
                        </Button>
                    </div>

                    <div className="pt-4 border-t border-gray-200">
                        <Text type="secondary" className="text-xs">
                            By signing in, you agree to our Terms of Service and Privacy Policy
                        </Text>
                    </div>
                </Space>
            </Card>

            <style jsx>{`
        .bg-grid-pattern {
          background-image: 
            linear-gradient(rgba(99, 102, 241, 0.1) 1px, transparent 1px),
            linear-gradient(90deg, rgba(99, 102, 241, 0.1) 1px, transparent 1px);
          background-size: 50px 50px;
        }
      `}</style>
        </div>
    );
}