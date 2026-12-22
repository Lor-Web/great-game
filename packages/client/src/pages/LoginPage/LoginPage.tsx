import { Card, Flex, Typography } from 'antd'
import type React from 'react'
import { Helmet } from 'react-helmet-async'
import { Link, Navigate } from 'react-router-dom'
import { MAIN_PAGE_PATH } from '../../shared/constants/routes.constant'
import { useAppSelector } from '../../store/hooks'
import styles from '../AuthLayout/AuthLayout.module.css'
import LoginForm from './LoginForm/LoginForm'
import { YandexLogin } from './YandexLogin'

const { Title, Text } = Typography

export const LoginPage: React.FC = () => {
  const { isAuth, isLoading } = useAppSelector(state => state.user)

  if (!isLoading && isAuth) {
    return <Navigate to={MAIN_PAGE_PATH} replace />
  }

  return (
    <Flex
      flex="auto"
      align="center"
      justify="center"
      className={styles.authContainer}>
      <Helmet>
        <meta charSet="utf-8" />
        <title>Вход в систему</title>
      </Helmet>

      <Card
        className={`${styles.authCard} ${styles['authCard--login']}`}
        variant="borderless">
        <Title level={3} className={styles.authTitle}>
          Вход
        </Title>

        <Flex vertical gap="middle">
          <LoginForm />
          <YandexLogin />
        </Flex>

        <div className={styles.authFooter}>
          <Text type="secondary">Нет аккаунта? </Text>
          <Link to="/sign-up" className={styles.authLink}>
            Зарегистрироваться
          </Link>
        </div>
      </Card>
    </Flex>
  )
}
