import { useAppDispatch, useAppSelector } from '../../store/hooks.js';
import { getToasts } from '../../store/slices/selectors.js';
import { removeToast } from '../../store/slices/uiSlice.js';
import { Toast } from './Toast.js';
import styles from './ToastContainer.module.css';

function ToastContainer() {
    const dispatch = useAppDispatch();
    const toasts = useAppSelector(getToasts);

    if (toasts.length === 0) return null;

    return (
        <div className={styles.container}>
            {toasts.map((t) => (
                <Toast
                    key={t.id}
                    message={t.message}
                    type={t.type}
                    onClose={() => dispatch(removeToast(t.id))}
                />
            ))}
        </div>
    );
}

export { ToastContainer };