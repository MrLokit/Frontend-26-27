import styles from './TextInput.module.css';

interface TextInputProps {
    value: string;
    placeholder?: string;
    type?: 'text' | 'color' | 'number';
    onChange?: (value: string) => void;
    className?: string;
    onFocus?: () => void;
    onBlur?: () => void;
}

function TextInput({ 
    value, 
    placeholder = '', 
    type = 'text', 
    onChange, 
    className = '',
    onFocus,
    onBlur
}: TextInputProps) {
    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        onChange?.(e.target.value);
    };

    const inputClassName = `${styles.input} ${className}`.trim();

    return (
        <input
            type={type}
            className={inputClassName}
            value={value}
            placeholder={placeholder}
            onChange={handleChange}
            onFocus={onFocus}
            onBlur={onBlur}
        />
    );
}

export { TextInput };