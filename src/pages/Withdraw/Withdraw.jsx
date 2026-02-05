import { useState } from 'react';
import { Card, Form, InputNumber, Input, Button, Typography, Alert, Result, Statistic, Modal } from 'antd';
import { WalletOutlined, CheckCircleOutlined, ExclamationCircleOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router';
import { useForm, Controller } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as Yup from 'yup';
import { useAuth } from '../../provider/AuthContextProvider';
import { accountAPI } from '../../services/api';

const { Title, Text } = Typography;

function Withdraw() {
  const { account, refreshBalance } = useAuth();
  const navigate = useNavigate();
  const [success, setSuccess] = useState(null);
  const [confirmVisible, setConfirmVisible] = useState(false);
  const [pendingData, setPendingData] = useState(null);

  const currentBalance = account?.balance || 0;

  const withdrawSchema = Yup.object({
    amount: Yup.number()
      .min(1, 'Minimum withdrawal amount is $1')
      .max(currentBalance, `Maximum withdrawal amount is $${currentBalance.toLocaleString()}`)
      .required('Amount is required'),
    description: Yup.string().max(100, 'Description must be less than 100 characters'),
  });

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
    setError,
    reset,
    watch,
  } = useForm({
    resolver: yupResolver(withdrawSchema),
    defaultValues: {
      amount: null,
      description: '',
    },
  });

  const amount = watch('amount');

  const onSubmit = (data) => {
    if (data.amount > currentBalance) {
      setError('amount', {
        type: 'manual',
        message: 'Insufficient funds',
      });
      return;
    }
    setPendingData(data);
    setConfirmVisible(true);
  };

  const handleConfirm = async () => {
    setConfirmVisible(false);
    try {
      const result = await accountAPI.withdraw(pendingData.amount, pendingData.description);
      await refreshBalance();
      setSuccess(result);
    } catch (err) {
      setError('root', {
        type: 'manual',
        message: err.message || 'Withdrawal failed',
      });
    }
  };

  const handleNewWithdrawal = () => {
    setSuccess(null);
    reset();
  };

  if (success) {
    return (
      <Card>
        <Result
          status="success"
          icon={<CheckCircleOutlined style={{ color: '#52c41a' }} />}
          title="Withdrawal Successful!"
          subTitle={`$${success.transaction.amount.toLocaleString()} has been withdrawn from your account`}
          extra={[
            <Statistic
              key="balance"
              title="New Balance"
              value={success.newBalance}
              precision={2}
              prefix="$"
              style={{ marginBottom: 24 }}
            />,
            <Button type="primary" key="another" onClick={handleNewWithdrawal}>
              Make Another Withdrawal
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
      <Title level={4}>Withdraw Funds</Title>
      <Text type="secondary">Withdraw money from your account</Text>

      <Card style={{ marginTop: 24, maxWidth: 500 }}>
        <div style={{ marginBottom: 24, padding: 16, background: '#ffd000', borderRadius: 8 }}>
          <Text type="secondary">Current Balance</Text>
          <div>
            <WalletOutlined style={{ marginRight: 8, color: '#000000' }} />
            <Text strong style={{ fontSize: 24 }}>${currentBalance.toLocaleString()}</Text>
          </div>
        </div>

        {currentBalance <= 0 && (
          <Alert
            type="warning"
            message="Insufficient Balance"
            description="You don't have enough funds to withdraw. Please make a deposit first."
            showIcon
            icon={<ExclamationCircleOutlined />}
            style={{ marginBottom: 16 }}
          />
        )}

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
                  max={currentBalance}
                  disabled={currentBalance <= 0}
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
                  placeholder="e.g., ATM withdrawal, Bill payment"
                  maxLength={100}
                  disabled={currentBalance <= 0}
                />
              )}
            />
          </Form.Item>

          {amount && amount <= currentBalance && (
            <div style={{ marginBottom: 16, padding: 12, background: '#ffd999', borderRadius: 4 }}>
              <Text type="secondary">Balance after withdrawal: </Text>
              <Text strong>${(currentBalance - amount).toLocaleString()}</Text>
            </div>
          )}

          <Button
            type="primary"
            htmlType="submit"
            size="large"
            block
            loading={isSubmitting}
            disabled={currentBalance <= 0 || !amount || amount < 1 || amount > currentBalance}
          >
            Withdraw ${amount ? amount.toLocaleString() : '0'}
          </Button>
        </Form>
      </Card>

      <Modal
        title="Confirm Withdrawal"
        open={confirmVisible}
        onOk={handleConfirm}
        onCancel={() => setConfirmVisible(false)}
        okText="Confirm Withdrawal"
        confirmLoading={isSubmitting}
      >
        <p>Are you sure you want to withdraw the following amount?</p>
        <Statistic
          title="Withdrawal Amount"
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
        <p style={{ marginTop: 16 }}>
          <Text type="secondary">Balance after withdrawal: </Text>
          <Text strong>${((currentBalance || 0) - (pendingData?.amount || 0)).toLocaleString()}</Text>
        </p>
      </Modal>
    </div>
  );
}

export default Withdraw;
