import { useState } from 'react';
import { Card, Form, InputNumber, Input, Button, Typography, Alert, Result, Statistic, Modal } from 'antd';
import { WalletOutlined, CheckCircleOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router';
import { useForm, Controller } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as Yup from 'yup';
import { useAuth } from '../../provider/AuthContextProvider';
import { accountAPI } from '../../services/api';

const { Title, Text } = Typography;

const depositSchema = Yup.object({
  amount: Yup.number()
    .min(1, 'Minimum deposit amount is $1')
    .max(1000000, 'Maximum deposit amount is $1,000,000')
    .required('Amount is required'),
  description: Yup.string().max(100, 'Description must be less than 100 characters'),
});

function Deposit() {
  const { account, refreshBalance } = useAuth();
  const navigate = useNavigate();
  const [success, setSuccess] = useState(null);
  const [confirmVisible, setConfirmVisible] = useState(false);
  const [pendingData, setPendingData] = useState(null);

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
    setError,
    reset,
    watch,
  } = useForm({
    resolver: yupResolver(depositSchema),
    defaultValues: {
      amount: null,
      description: '',
    },
  });

  const amount = watch('amount');

  const onSubmit = (data) => {
    setPendingData(data);
    setConfirmVisible(true);
  };

  const handleConfirm = async () => {
    setConfirmVisible(false);
    try {
      const result = await accountAPI.deposit(pendingData.amount, pendingData.description);
      await refreshBalance();
      setSuccess(result);
    } catch (err) {
      setError('root', {
        type: 'manual',
        message: err.message || 'Deposit failed',
      });
    }
  };

  const handleNewDeposit = () => {
    setSuccess(null);
    reset();
  };

  if (success) {
    return (
      <Card>
        <Result
          status="success"
          icon={<CheckCircleOutlined style={{ color: '#52c41a' }} />}
          title="Deposit Successful!"
          subTitle={`$${success.transaction.amount.toLocaleString()} has been added to your account`}
          extra={[
            <Statistic
              key="balance"
              title="New Balance"
              value={success.newBalance}
              precision={2}
              prefix="$"
              style={{ marginBottom: 24 }}
            />,
            <Button type="primary" key="another" onClick={handleNewDeposit}>
              Make Another Deposit
            </Button>,
            <Button key="home" onClick={() => navigate('/')}>
              Back to Dashboard
            </Button>,
          ]}
        />
      </Card>
    );
  }

  return (
    <div>
      <Title level={4}>Deposit Funds</Title>
      <Text type="secondary">Add money to your account</Text>

      <Card style={{ marginTop: 24, maxWidth: 500 }}>
        <div style={{ marginBottom: 24, padding: 16, background: '#f5f5f5', borderRadius: 8 }}>
          <Text type="secondary">Current Balance</Text>
          <div>
            <WalletOutlined style={{ marginRight: 8, color: '#1890ff' }} />
            <Text strong style={{ fontSize: 24 }}>${(account?.balance || 0).toLocaleString()}</Text>
          </div>
        </div>

        {errors.root && (
          <Alert
            type="error"
            message={errors.root.message}
            showIcon
            style={{ marginBottom: 16 }}
          />
        )}

        <Form layout="vertical" onFinish={handleSubmit(onSubmit)}>
          <Form.Item
            label="Amount"
            validateStatus={errors.amount ? 'error' : ''}
            help={errors.amount?.message}
            required
          >
            <Controller
              name="amount"
              control={control}
              render={({ field }) => (
                <InputNumber
                  {...field}
                  style={{ width: '100%' }}
                  size="large"
                  prefix="$"
                  placeholder="Enter amount"
                  min={1}
                  max={1000000}
                  formatter={(value) => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                  parser={(value) => value.replace(/\$\s?|(,*)/g, '')}
                />
              )}
            />
          </Form.Item>

          <Form.Item
            label="Description (Optional)"
            validateStatus={errors.description ? 'error' : ''}
            help={errors.description?.message}
          >
            <Controller
              name="description"
              control={control}
              render={({ field }) => (
                <Input
                  {...field}
                  placeholder="e.g., Salary, Gift, Savings"
                  maxLength={100}
                />
              )}
            />
          </Form.Item>

          <Button
            type="primary"
            htmlType="submit"
            size="large"
            block
            loading={isSubmitting}
            disabled={!amount || amount < 1}
          >
            Deposit ${amount ? amount.toLocaleString() : '0'}
          </Button>
        </Form>
      </Card>

      <Modal
        title="Confirm Deposit"
        open={confirmVisible}
        onOk={handleConfirm}
        onCancel={() => setConfirmVisible(false)}
        okText="Confirm Deposit"
        confirmLoading={isSubmitting}
      >
        <p>Are you sure you want to deposit the following amount?</p>
        <Statistic
          title="Deposit Amount"
          value={pendingData?.amount || 0}
          precision={2}
          prefix="$"
        />
        {pendingData?.description && (
          <p style={{ marginTop: 16 }}>
            <Text type="secondary">Description: </Text>
            {pendingData.description}
          </p>
        )}
      </Modal>
    </div>
  );
}

export default Deposit;
