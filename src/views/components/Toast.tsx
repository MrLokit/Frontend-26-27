import { useEffect } from 'react';
import styles from './Toast.module.css';
import type { ToastType } from '../../store/slices/uiSlice.js';

interface ToastProps {
    message: string;
    type: ToastType;
    onClose: () => void;
}

function Toast({ message, type, onClose }: ToastProps) {
    useEffect(() => {
        const timer = setTimeout(onClose, 4000);
        return () => clearTimeout(timer);
    }, [onClose]);

    return (
        <div className={`${styles.toast} ${styles[type]}`}>
            <span className={styles.message}>{message}</span>
            <button className={styles.close} onClick={onClose}>×</button>
        </div>
    );
}

export { Toast };