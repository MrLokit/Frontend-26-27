import styles from './Spinner.module.css';

interface SpinnerProps {
    size?: number;
}

function Spinner({ size = 32 }: SpinnerProps) {
    return (
        <div
            className={styles.spinner}
            style={{ width: size, height: size }}
        />
    );
}

export { Spinner };