import { Button, Form, Input, message } from 'antd'
import { useEffect, useState } from 'react'
import UserController from '../../../api/Controllers/UserController'
import type { ProfileUpdateRequest } from '../../../api/Models/user-api'
import { useAppDispatch } from '../../../store/hooks'
import type { ProfileInfoProps } from '../types'

import styles from './profile-info.module.css'

const profileFieldText = (value?: string | null) =>
  value?.trim() || 'Не указано'

export const ProfileInfo = ({
  user,
  isEditing,
  onEdit,
  onSuccess,
  onCancel,
}: ProfileInfoProps) => {
  const dispatch = useAppDispatch()
  const [form] = Form.useForm<ProfileUpdateRequest>()
  const [isLoading, setIsLoading] = useState(false)
  const [messageApi, contextHolder] = message.useMessage()

  const handleEdit = () => {
    onEdit()
  }

  const handleSubmit = async (values: ProfileUpdateRequest) => {
    const data: ProfileUpdateRequest = {
      login: values.login.trim(),
      first_name: values.first_name?.trim() || undefined,
      second_name: values.second_name?.trim() || undefined,
      display_name:
        values.display_name?.trim() || (user.display_name ? '' : undefined),
      email: values.email?.trim() || undefined,
      phone: values.phone?.trim() || undefined,
    }

    setIsLoading(true)
    try {
      const updatedUser = await UserController.updateProfile(data, dispatch)

      if (!updatedUser) return

      messageApi.success('Данные успешно обновлены')
      onSuccess()
    } catch (error) {
      console.error('Ошибка обновления профиля:', error)
      messageApi.error('Не удалось обновить данные')
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    if (isEditing) {
      form.setFieldsValue({
        first_name: user.first_name ?? '',
        second_name: user.second_name ?? '',
        display_name: user.display_name ?? '',
        login: user.login,
        email: user.email ?? '',
        phone: user.phone ?? '',
      })
    }
  }, [user, isEditing, form])

  if (!isEditing) {
    return (
      <section>
        {contextHolder}
        <p>
          Имя:{' '}
          <span className={styles.userData}>
            {profileFieldText(user.first_name)}
          </span>
        </p>
        <p>
          Фамилия:{' '}
          <span className={styles.userData}>
            {profileFieldText(user.second_name)}
          </span>
        </p>
        <p>
          Имя в игре:{' '}
          <span className={styles.userData}>
            {profileFieldText(user.display_name)}
          </span>
        </p>
        <p>
          Логин: <span className={styles.userData}>{user.login}</span>
        </p>
        <p>
          Email:{' '}
          <span className={styles.userData}>
            {profileFieldText(user.email)}
          </span>
        </p>
        <p>
          Телефон:{' '}
          <span className={styles.userData}>
            {profileFieldText(user.phone)}
          </span>
        </p>
        <div className={styles.button}>
          <Button onClick={handleEdit}>Изменить данные</Button>
        </div>
      </section>
    )
  }

  return (
    <section>
      {contextHolder}
      <h2>Редактирование данных</h2>

      <Form form={form} layout="vertical" onFinish={handleSubmit}>
        <Form.Item label="Имя" name="first_name">
          <Input />
        </Form.Item>

        <Form.Item label="Фамилия" name="second_name">
          <Input />
        </Form.Item>

        <Form.Item label="Имя в игре" name="display_name">
          <Input />
        </Form.Item>

        <Form.Item
          label="Логин"
          name="login"
          rules={[
            { required: true, whitespace: true, message: 'Введите логин' },
          ]}>
          <Input />
        </Form.Item>

        <Form.Item
          label="Email"
          name="email"
          rules={[
            {
              type: 'email',
              transform: value => value?.trim(),
              message: 'Введите корректный email',
            },
          ]}>
          <Input />
        </Form.Item>

        <Form.Item label="Телефон" name="phone">
          <Input />
        </Form.Item>

        <Button type="primary" htmlType="submit" loading={isLoading}>
          Сохранить
        </Button>
        <Button onClick={onCancel} disabled={isLoading}>
          Отмена
        </Button>
      </Form>
    </section>
  )
}
