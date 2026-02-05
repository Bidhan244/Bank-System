import { Form, Input, Button, Alert, Typography, Card } from 'antd';
import { useForm, Controller } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as Yup from 'yup';
import { Link, useNavigate, useLocation } from 'react-router';
import { useAuth } from '../../provider/AuthContextProvider';
import { DollarOutlined  } from '@ant-design/icons';


const { Title, Text } = Typography;

const loginSchema = Yup.object({
  email: Yup.string()
    .email('Invalid email address')
    .required('Email is required'),
  password: Yup.string()
    .min(6, 'Password must be at least 6 characters')
    .required('Password is required'),
});

function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const from = location.state?.from || '/';

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
    setError,
  } = useForm({
    resolver: yupResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const onSubmit = async (data) => {
    try {
      await login(data.email, data.password);
      navigate(from, { replace: true });
    } catch (err) {
      setError('root', {
        type: 'manual',
        message: err.message || 'Login failed',
      });
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      background: 'linear-gradient(135deg, #f1efdf 0%, #ffd000 100%)',
      padding: 24,
    }}>
      <Card
        style={{
          width: 400,
          borderRadius: 8,
          boxShadow: '0 4px 12px rgba(6, 6, 6, 0.15)',
        }}
      >
        <div style={{ textAlign: 'center', marginBottom: 24 }}>
          <DollarOutlined style={{ fontSize: 48, color: '#ffd000' }} />
          <Title level={2} style={{ margin: '16px 0 8px' }}>Welcome Back</Title>
          <Text type="secondary">Sign in to your account</Text>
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
            label="Email"
            validateStatus={errors.email ? 'error' : ''}
            help={errors.email?.message}
          >
            <Controller
              name="email"
              control={control}
              render={({ field }) => (
                <Input {...field} placeholder="Enter your email" size="large"  />
              )}
            />
          </Form.Item>

          <Form.Item
            label="Password"
            validateStatus={errors.password ? 'error' : ''}
            help={errors.password?.message}
          >
            <Controller
              name="password"
              control={control}
              render={({ field }) => (
                <Input.Password {...field} placeholder="Enter your password" size="large"
                  />
              )}
            />
          </Form.Item>

          <Button
            type="primary"
            htmlType="submit"
            loading={isSubmitting}
            block
            size="large"
            style={{ marginTop: 8 }}
            
          >
            Sign In
          </Button>
        </Form>

        <div style={{ textAlign: 'center', marginTop: 24 }}>
          <Text type="secondary">
            Don't have an account? <Link to="/signup">Sign up</Link>
          </Text>
        </div>

        <div style={{
          textAlign: 'center',
          marginTop: 16,
          padding: 12,
          background: '#ffd999',
          borderRadius: 4,
        }}>
          <Text type="secondary" style={{ fontSize: 12 }}>
            Test accounts:<br />
            admin@test.com / password<br />
            user@test.com / password<br/>
            Bidhan@gmail.com / password
          </Text>
        </div>
      </Card>
    </div>
  );
}

export default Login;
