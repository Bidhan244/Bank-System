import { useState } from 'react';
import { Card, Form, Input, Button, Typography, Alert, Divider, Descriptions, message, Row, Col } from 'antd';
import { UserOutlined, LockOutlined, SaveOutlined } from '@ant-design/icons';
import { useForm, Controller } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as Yup from 'yup';
import { useAuth } from '../../provider/AuthContextProvider';

const { Title, Text } = Typography;

const profileSchema = Yup.object({
  firstName: Yup.string()
    .min(2, 'First name must be at least 2 characters')
    .required('First name is required'),
  lastName: Yup.string()
    .min(2, 'Last name must be at least 2 characters')
    .required('Last name is required'),
  phone: Yup.string()
    .matches(/^[0-9]{10}$/, 'Phone number must be 10 digits')
    .notRequired(),
  address: Yup.string().notRequired(),
});

const passwordSchema = Yup.object({
  currentPassword: Yup.string().required('Current password is required'),
  newPassword: Yup.string()
    .min(8, 'Password must be at least 8 characters')
    .required('New password is required'),
  confirmPassword: Yup.string()
    .oneOf([Yup.ref('newPassword')], 'Passwords do not match')
    .required('Confirm password is required'),
});

function Profile() {
  const { user, account, updateProfile, changePassword } = useAuth();
  const [editMode, setEditMode] = useState(false);
  const [passwordMode, setPasswordMode] = useState(false);

  const {
    control: profileControl,
    handleSubmit: handleProfileSubmit,
    formState: { errors: profileErrors, isSubmitting: profileSubmitting },
    setError: setProfileError,
    reset: resetProfile,
  } = useForm({
    resolver: yupResolver(profileSchema),
    defaultValues: {
      firstName: user?.firstName || '',
      lastName: user?.lastName || '',
      phone: user?.phone || '',
      address: user?.address || '',
    },
  });

  const {
    control: passwordControl,
    handleSubmit: handlePasswordSubmit,
    formState: { errors: passwordErrors, isSubmitting: passwordSubmitting },
    setError: setPasswordError,
    reset: resetPassword,
  } = useForm({
    resolver: yupResolver(passwordSchema),
    defaultValues: {
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    },
  });

  const onProfileSubmit = async (data) => {
    try {
      await updateProfile(data);
      message.success('Profile updated successfully');
      setEditMode(false);
    } catch (err) {
      setProfileError('root', {
        type: 'manual',
        message: err.message || 'Failed to update profile',
      });
    }
  };

  const onPasswordSubmit = async (data) => {
    try {
      await changePassword(data.currentPassword, data.newPassword);
      message.success('Password changed successfully');
      setPasswordMode(false);
      resetPassword();
    } catch (err) {
      setPasswordError('root', {
        type: 'manual',
        message: err.message || 'Failed to change password',
      });
    }
  };

  const handleCancelEdit = () => {
    resetProfile({
      firstName: user?.firstName || '',
      lastName: user?.lastName || '',
      phone: user?.phone || '',
      address: user?.address || '',
    });
    setEditMode(false);
  };

  const handleCancelPassword = () => {
    resetPassword();
    setPasswordMode(false);
  };

  return (
    <div>
      <Title level={4}>My Profile</Title>
      <Text type="secondary">Manage your account information</Text>

      <Row gutter={[24, 24]} style={{ marginTop: 24 }}>
        <Col xs={24} lg={12}>
          <Card
            title={
              <span>
                <UserOutlined style={{ marginRight: 8 }} />
                Personal Information
              </span>
            }
            extra={
              !editMode && (
                <Button type="link" onClick={() => setEditMode(true)}>
                  Edit
                </Button>
              )
            }
          >
            {editMode ? (
              <>
                {profileErrors.root && (
                  <Alert
                    type="error"
                    message={profileErrors.root.message}
                    showIcon
                    style={{ marginBottom: 16 }}
                  />
                )}

                <Form layout="vertical" onFinish={handleProfileSubmit(onProfileSubmit)}>
                  <Row gutter={16}>
                    <Col span={12}>
                      <Form.Item
                        label="First Name"
                        validateStatus={profileErrors.firstName ? 'error' : ''}
                        help={profileErrors.firstName?.message}
                      >
                        <Controller
                          name="firstName"
                          control={profileControl}
                          render={({ field }) => <Input {...field} />}
                        />
                      </Form.Item>
                    </Col>
                    <Col span={12}>
                      <Form.Item
                        label="Last Name"
                        validateStatus={profileErrors.lastName ? 'error' : ''}
                        help={profileErrors.lastName?.message}
                      >
                        <Controller
                          name="lastName"
                          control={profileControl}
                          render={({ field }) => <Input {...field} />}
                        />
                      </Form.Item>
                    </Col>
                  </Row>

                  <Form.Item
                    label="Phone"
                    validateStatus={profileErrors.phone ? 'error' : ''}
                    help={profileErrors.phone?.message}
                  >
                    <Controller
                      name="phone"
                      control={profileControl}
                      render={({ field }) => <Input {...field} placeholder="10-digit phone number" />}
                    />
                  </Form.Item>

                  <Form.Item
                    label="Address"
                    validateStatus={profileErrors.address ? 'error' : ''}
                    help={profileErrors.address?.message}
                  >
                    <Controller
                      name="address"
                      control={profileControl}
                      render={({ field }) => <Input {...field} />}
                    />
                  </Form.Item>

                  <div style={{ display: 'flex', gap: 8 }}>
                    <Button
                      type="primary"
                      htmlType="submit"
                      icon={<SaveOutlined />}
                      loading={profileSubmitting}
                    >
                      Save Changes
                    </Button>
                    <Button onClick={handleCancelEdit}>Cancel</Button>
                  </div>
                </Form>
              </>
            ) : (
              <Descriptions column={1} bordered size="small">
                <Descriptions.Item label="First Name">{user?.firstName}</Descriptions.Item>
                <Descriptions.Item label="Last Name">{user?.lastName}</Descriptions.Item>
                <Descriptions.Item label="Email">{user?.email}</Descriptions.Item>
                <Descriptions.Item label="Phone">{user?.phone || '-'}</Descriptions.Item>
                <Descriptions.Item label="Address">{user?.address || '-'}</Descriptions.Item>
                <Descriptions.Item label="Member Since">
                  {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : '-'}
                </Descriptions.Item>
              </Descriptions>
            )}
          </Card>
        </Col>

        <Col xs={24} lg={12}>
          <Card
            title={
              <span>
                <LockOutlined style={{ marginRight: 8 }} />
                Security
              </span>
            }
          >
            {passwordMode ? (
              <>
                {passwordErrors.root && (
                  <Alert
                    type="error"
                    message={passwordErrors.root.message}
                    showIcon
                    style={{ marginBottom: 16 }}
                  />
                )}

                <Form layout="vertical" onFinish={handlePasswordSubmit(onPasswordSubmit)}>
                  <Form.Item
                    label="Current Password"
                    validateStatus={passwordErrors.currentPassword ? 'error' : ''}
                    help={passwordErrors.currentPassword?.message}
                  >
                    <Controller
                      name="currentPassword"
                      control={passwordControl}
                      render={({ field }) => <Input.Password {...field} />}
                    />
                  </Form.Item>

                  <Form.Item
                    label="New Password"
                    validateStatus={passwordErrors.newPassword ? 'error' : ''}
                    help={passwordErrors.newPassword?.message}
                  >
                    <Controller
                      name="newPassword"
                      control={passwordControl}
                      render={({ field }) => <Input.Password {...field} />}
                    />
                  </Form.Item>

                  <Form.Item
                    label="Confirm New Password"
                    validateStatus={passwordErrors.confirmPassword ? 'error' : ''}
                    help={passwordErrors.confirmPassword?.message}
                  >
                    <Controller
                      name="confirmPassword"
                      control={passwordControl}
                      render={({ field }) => <Input.Password {...field} />}
                    />
                  </Form.Item>

                  <div style={{ display: 'flex', gap: 8 }}>
                    <Button type="primary" htmlType="submit" loading={passwordSubmitting}>
                      Change Password
                    </Button>
                    <Button onClick={handleCancelPassword}>Cancel</Button>
                  </div>
                </Form>
              </>
            ) : (
              <div>
                <Text type="secondary">
                  Keep your account secure by using a strong password.
                </Text>
                <div style={{ marginTop: 16 }}>
                  <Button onClick={() => setPasswordMode(true)}>Change Password</Button>
                </div>
              </div>
            )}

            <Divider />

            <div>
              <Title level={5}>Account Information</Title>
              <Descriptions column={1} size="small">
                <Descriptions.Item label="Account Number">
                  {account?.accountNumber || '-'}
                </Descriptions.Item>
                <Descriptions.Item label="Account Balance">
                  ${(account?.balance || 0).toLocaleString()}
                </Descriptions.Item>
              </Descriptions>
            </div>
          </Card>
        </Col>
      </Row>
    </div>
  );
}

export default Profile;
