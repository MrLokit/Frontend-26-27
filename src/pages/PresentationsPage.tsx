import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../store/hooks.js';
import { fetchPresentations, removePresentationAsync } from '../store/slices/serverSlice.js';
import { getServerItems, getServerStatus, getServerError } from '../store/slices/selectors.js';
import { resetPresentation, clearHistory } from '../store/slices/presentationSlice.js';
import { clearSelection } from '../store/slices/viewSlice.js';
import { addToast } from '../store/slices/uiSlice.js';
import { logout } from '../services/auth.js';
import { Spinner } from '../views/components/Spinner.js';
import { ImportButton } from '../views/components/ImportButton.js';
import { SlideThumbnail } from '../views/components/SlideThumbnail.js';
import styles from './PresentationsPage.module.css';

function PresentationsPage() {
    const navigate = useNavigate();
    const dispatch = useAppDispatch();

    const presentations = useAppSelector(getServerItems);
    const status = useAppSelector(getServerStatus);
    const error = useAppSelector(getServerError);

    const loading = status === 'loading';

    useEffect(() => {
        dispatch(fetchPresentations())
            .unwrap()
            .catch((err) => {
                console.error(err);
                dispatch(
                    addToast({
                        message: 'Не удалось загрузить список презентаций',
                        type: 'error',
                    })
                );
            });
    }, [dispatch]);

    const handleDelete = async (id: string) => {
        if (!window.confirm('Удалить презентацию?')) return;
        try {
            await dispatch(removePresentationAsync(id)).unwrap();
            dispatch(clearHistory());
            dispatch(addToast({ message: 'Презентация удалена', type: 'success' }));
        } catch {
            dispatch(addToast({ message: 'Ошибка удаления презентации', type: 'error' }));
        }
    };

    const handleLogout = () => {
        logout();
        dispatch(resetPresentation());
        dispatch(clearHistory());
        dispatch(clearSelection());
        navigate('/login', { replace: true });
    };

    return (
        <div className={styles.container}>
            <header className={styles.header}>
                <h1 className={styles.title}>Мои презентации</h1>
                <div className={styles.actions}>
                    <Link to="/editor" className={styles.createBtn}>
                        + Создать новую
                    </Link>
                    <ImportButton
                        saveToServer
                        onImported={(saved) => navigate(`/editor/${saved.id}`)}
                    />
                    <button className={styles.logoutBtn} onClick={handleLogout}>
                        Выйти
                    </button>
                </div>
            </header>

            {loading && (
                <div
                    className={styles.message}
                    style={{ display: 'flex', alignItems: 'center', gap: 12 }}
                >
                    <Spinner /> Загрузка...
                </div>
            )}

            {error && <div className={styles.error}>{error}</div>}

            {!loading && !error && presentations.length === 0 && (
                <div className={styles.message}>Пока нет презентаций. Создайте первую!</div>
            )}

            <ul className={styles.list}>
                {presentations.map((p) => (
                    <li key={p.id} className={styles.card}>
                        <div className={styles.cardLeft}>
                            {p.slides?.length > 0 && (
                                <div className={styles.slidePreview}>
                                    <SlideThumbnail slide={p.slides[0]} />
                                    {p.slides.length > 1 && (
                                        <span className={styles.slideCount}>
                                            +{p.slides.length - 1}
                                        </span>
                                    )}
                                </div>
                            )}

                            <div className={styles.info}>
                                <Link to={`/editor/${p.id}`} className={styles.name}>
                                    {p.name}
                                </Link>
                                <span className={styles.meta}>
                                    Слайдов: {p.slides?.length ?? 0}
                                </span>
                            </div>
                        </div>

                        <div className={styles.cardActions}>
                            <Link to={`/editor/${p.id}`} className={styles.btn}>
                                Редактировать
                            </Link>
                            <Link to={`/view/${p.id}`} className={styles.btnSecondary}>
                                👁 Просмотр
                            </Link>
                            <button
                                className={styles.deleteBtn}
                                onClick={() => handleDelete(p.id)}
                            >
                                Удалить
                            </button>
                        </div>
                    </li>
                ))}
            </ul>
        </div>
    );
}

export { PresentationsPage };