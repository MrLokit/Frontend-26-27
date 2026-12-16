import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { register, isAuthenticated } from '../services/auth.js';
import styles from './AuthPage.module.css';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function RegisterPage() {
    const navigate = useNavigate();

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [passwordConfirm, setPasswordConfirm] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    if (isAuthenticated()) {
        return <Navigate to="/" replace />;
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        if (!EMAIL_REGEX.test(email)) {
            setError('Некорректный email');
            return;
        }
        if (password.length < 6) {
            setError('Пароль должен быть минимум 6 символов');
            return;
        }
        if (password !== passwordConfirm) {
            setError('Пароли не совпадают');
            return;
        }

        setLoading(true);
        try {
            await register(email, password, passwordConfirm);
            navigate('/editor', { replace: true });
        } catch (err: any) {
            const message =
                err?.response?.data?.email?.message ||
                err?.response?.data?.password?.message ||
                err?.response?.data?.message ||
                err?.message ||
                'Ошибка регистрации';
            setError(message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className={styles.container}>
            <form className={styles.form} onSubmit={handleSubmit}>
                <h1 className={styles.title}>Регистрация</h1>

                <label className={styles.label}>Электропочта</label>
                <input
                    className={styles.input}
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="example@mail.com"
                />

                <label className={styles.label}>Пароль</label>
                <input
                    className={styles.input}
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Минимум 6 символов"
                />

                <label className={styles.label}>Повторите пароль</label>
                <input
                    className={styles.input}
                    type="password"
                    value={passwordConfirm}
                    onChange={(e) => setPasswordConfirm(e.target.value)}
                    placeholder="Ещё раз"
                />

                {error && <p className={styles.error}>{error}</p>}

                <button className={styles.submit} type="submit" disabled={loading}>
                    {loading ? 'Регистрация...' : 'Создать аккаунт'}
                </button>

                <p className={styles.switch}>
                    Уже есть аккаунт?{' '}
                    <Link to="/login" className={styles.link}>
                        Войти
                    </Link>
                </p>
            </form>
        </div>
    );
}

export { RegisterPage };