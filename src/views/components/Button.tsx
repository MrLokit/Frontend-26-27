import styles from './Button.module.css';

interface ButtonProps {
    text: string;
    onClick: () => void;
    className?: string;
    disabled?: boolean;
}

function Button({ text, onClick, className = '', disabled = false }: ButtonProps) {
    const buttonClassName = `${styles.button} ${className}`.trim();

    return (
        <button className={buttonClassName} onClick={onClick} disabled={disabled}>
            {text}
        </button>
    );
}

export { Button };