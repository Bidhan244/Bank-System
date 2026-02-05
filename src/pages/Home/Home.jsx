import { useState, useEffect } from 'react';
import { Card, Row, Col, Statistic, Button, Table, Typography, Spin, Space } from 'antd';
import {
  WalletOutlined,
  ArrowUpOutlined,
  ArrowDownOutlined,
  PlusOutlined,
  MinusOutlined,
} from '@ant-design/icons';
import { useNavigate } from 'react-router';
import { useAuth } from '../../provider/AuthContextProvider';
import { transactionsAPI } from '../../services/api';

const { Title, Text } = Typography;

function Home() {
  const { user, account, refreshBalance } = useAuth();
  const navigate = useNavigate();
  const [recentTransactions, setRecentTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      await refreshBalance();
      const { transactions } = await transactionsAPI.getRecent(5);
      setRecentTransactions(transactions);
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const columns = [
    {
      title: 'Date',
      dataIndex: 'date',
      key: 'date',
      render: (date) => new Date(date).toLocaleDateString(),
    },
    {
      title: 'Type',
      dataIndex: 'type',
      key: 'type',
      render: (type) => (
        <Space>
          {type === 'deposit' ? (
            <ArrowUpOutlined style={{ color: '#52c41a' }} />
          ) : (
            <ArrowDownOutlined style={{ color: '#ff4d4f' }} />
          )}
          <Text style={{ textTransform: 'capitalize' }}>{type}</Text>
        </Space>
      ),
    },
    {
      title: 'Description',
      dataIndex: 'description',
      key: 'description',
    },
    {
      title: 'Amount',
      dataIndex: 'amount',
      key: 'amount',
      align: 'right',
      render: (amount, record) => (
        <Text
          strong
          style={{ color: record.type === 'deposit' ? '#52c41a' : '#ff4d4f' }}
        >
          {record.type === 'deposit' ? '+' : '-'}${amount.toLocaleString()}
        </Text>
      ),
    },
  ];

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', padding: 50 }}>
        <Spin size="large" />
      </div>
    );
  }

  return (
    <div>
      <Title level={4}>Welcome back, {user?.firstName}!</Title>
      <Text type="secondary">Here's your account overview</Text>

      <Row gutter={[24, 24]} style={{ marginTop: 24 }}>
        <Col xs={24} sm={12} lg={8}>
          <Card>
            <Statistic
              title="Current Balance"
              value={account?.balance || 0}
              precision={2}
              prefix={<WalletOutlined />}
              suffix="USD"
              valueStyle={{ color: '#ffd000', fontSize: 28 }}
            />
            <Text type="secondary">Account: {account?.accountNumber}</Text>
          </Card>
        </Col>

        <Col xs={24} sm={12} lg={8}>
          <Card>
            <Space direction="vertical" style={{ width: '100%' }}>
              <Title level={5} style={{ margin: 0 }}>Quick Actions</Title>
              <Space>
                <Button
                  type="primary"
                  icon={<PlusOutlined />}
                  onClick={() => navigate('/deposit')}
                  // onClick={() =>}
                >
                  Deposit
                </Button>
                <Button
                  icon={<MinusOutlined />}
                  
                  onClick={() => navigate('/withdraw')}
                  
                >
                  Withdraw
                </Button>
              </Space>
            </Space>
          </Card>
        </Col>

        <Col xs={24} sm={24} lg={8}>
          <Card>
            <Space direction="vertical" style={{ width: '100%' }}>
              <Title level={5} style={{ margin: 0 }}>Account Holder</Title>
              <Text>{user?.firstName} {user?.lastName}</Text>
              <Text type="secondary">{user?.email}</Text>
            </Space>
          </Card>
        </Col>
      </Row>

      <Card style={{ marginTop: 24 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <Title level={5} style={{ margin: 0 }}>Recent Transactions</Title>
          <Button type="link" onClick={() => navigate('/reports')}>
            View All
          </Button>
        </div>

        {recentTransactions.length > 0 ? (
          <Table
            dataSource={recentTransactions}
            columns={columns}
            rowKey="id"
            pagination={false}
            size="small"
          />
        ) : (
          <div style={{ textAlign: 'center', padding: 40 }}>
            <Text type="secondary">No transactions yet. Make your first deposit!</Text>
          </div>
        )}
      </Card>
    </div>
  );
}

export default Home;
