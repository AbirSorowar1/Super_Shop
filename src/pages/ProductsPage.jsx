import React, { useState, useEffect } from 'react';
import { Card, Row, Col, Pagination, Spin, Typography, Tag, Rate, Button, Input, Select } from 'antd';
import { ShoppingCartOutlined, SearchOutlined, FilterOutlined } from '@ant-design/icons';
import { useCart } from '../context/CartContext';

const { Title, Text } = Typography;
const { Option } = Select;

export default function ProductsPage() {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const [total, setTotal] = useState(0);
    const [searchTerm, setSearchTerm] = useState('');
    const [category, setCategory] = useState('all');
    const pageSize = 12;

    const { addToCart, loading: cartLoading } = useCart();

    useEffect(() => {
        fetchProducts(currentPage);
    }, [currentPage]);

    const fetchProducts = async (page) => {
        setLoading(true);
        try {
            const skip = (page - 1) * pageSize;
            const response = await fetch(`https://dummyjson.com/products?limit=${pageSize}&skip=${skip}`);
            const data = await response.json();

            setProducts(data.products);
            setTotal(data.total);
        } catch (error) {
            console.error('Error fetching products:', error);
        } finally {
            setLoading(false);
        }
    };

    const handlePageChange = (page) => {
        setCurrentPage(page);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleAddToCart = (product) => {
        addToCart(product);
    };

    const filteredProducts = products.filter(product => {
        const matchesSearch = product.title.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesCategory = category === 'all' || product.category === category;
        return matchesSearch && matchesCategory;
    });

    const categories = [...new Set(products.map(p => p.category))];

    return (
        <div className="p-6">
            <div className="mb-6">
                <Title level={2}>Products Catalog</Title>
                <Text type="secondary">Browse our amazing collection of products</Text>
            </div>

            <Card className="mb-6 shadow-sm">
                <Row gutter={[16, 16]} align="middle">
                    <Col xs={24} md={12}>
                        <Input
                            size="large"
                            placeholder="Search products..."
                            prefix={<SearchOutlined />}
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            allowClear
                        />
                    </Col>
                    <Col xs={24} md={8}>
                        <Select
                            size="large"
                            style={{ width: '100%' }}
                            placeholder="Select category"
                            value={category}
                            onChange={setCategory}
                            suffixIcon={<FilterOutlined />}
                        >
                            <Option value="all">All Categories</Option>
                            {categories.map(cat => (
                                <Option key={cat} value={cat}>{cat}</Option>
                            ))}
                        </Select>
                    </Col>
                    <Col xs={24} md={4}>
                        <Text strong>Total: {total} products</Text>
                    </Col>
                </Row>
            </Card>

            {loading ? (
                <div className="flex justify-center items-center h-96">
                    <Spin size="large" />
                </div>
            ) : (
                <>
                    <Row gutter={[16, 16]}>
                        {filteredProducts.map((product) => (
                            <Col xs={24} sm={12} md={8} lg={6} key={product.id}>
                                <Card
                                    hoverable
                                    className="h-full shadow-sm hover:shadow-lg transition-all duration-300"
                                    cover={
                                        <div className="h-48 overflow-hidden bg-gray-100">
                                            <img
                                                alt={product.title}
                                                src={product.thumbnail}
                                                className="w-full h-full object-cover hover:scale-110 transition-transform duration-300"
                                            />
                                        </div>
                                    }
                                >
                                    <div className="space-y-2">
                                        <Tag color="blue">{product.category}</Tag>

                                        <Title level={5} className="mb-2 line-clamp-2 h-14">
                                            {product.title}
                                        </Title>

                                        <Text type="secondary" className="text-xs line-clamp-2 block mb-2">
                                            {product.description}
                                        </Text>

                                        <div className="flex items-center gap-2 mb-2">
                                            <Rate disabled defaultValue={product.rating} allowHalf className="text-sm" />
                                            <Text type="secondary" className="text-xs">
                                                ({product.rating})
                                            </Text>
                                        </div>

                                        <div className="flex items-center justify-between pt-2 border-t">
                                            <div>
                                                <Text delete type="secondary" className="text-xs block">
                                                    ${product.price}
                                                </Text>
                                                <Text strong className="text-lg text-green-600">
                                                    ${(product.price * (1 - product.discountPercentage / 100)).toFixed(2)}
                                                </Text>
                                            </div>
                                            <Tag color="red">{product.discountPercentage}% OFF</Tag>
                                        </div>

                                        <Button
                                            type="primary"
                                            icon={<ShoppingCartOutlined />}
                                            block
                                            className="mt-3"
                                            loading={cartLoading}
                                            onClick={() => handleAddToCart(product)}
                                        >
                                            Add to Cart
                                        </Button>

                                        <div className="flex justify-between text-xs text-gray-500 mt-2">
                                            <span>Stock: {product.stock}</span>
                                            <span>Brand: {product.brand}</span>
                                        </div>
                                    </div>
                                </Card>
                            </Col>
                        ))}
                    </Row>

                    <div className="flex justify-center mt-8">
                        <Pagination
                            current={currentPage}
                            total={total}
                            pageSize={pageSize}
                            onChange={handlePageChange}
                            showSizeChanger={false}
                            showTotal={(total, range) => `${range[0]}-${range[1]} of ${total} items`}
                        />
                    </div>
                </>
            )}
        </div>
    );
}