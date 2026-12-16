import { useAppDispatch } from '../../store/hooks.js';
import { addToast } from '../../store/slices/uiSlice.js';
import { validatePresentation } from '../../utils/validate.js';
import type { Presentation } from '../../schemas/presentation.js';

interface ExportButtonProps {
    presentation: Presentation;
}

function ExportButton({ presentation }: ExportButtonProps) {
    const dispatch = useAppDispatch();

    const handleExport = () => {
        const validation = validatePresentation(presentation);
        if (!validation.ok) {
            dispatch(
                addToast({
                    message: `Экспорт невозможен: ${validation.errors.join('; ')}`,
                    type: 'error',
                })
            );
            return;
        }

        try {
            const jsonString = JSON.stringify(presentation, null, 2);
            const blob = new Blob([jsonString], { type: 'application/json' });
            const url = URL.createObjectURL(blob);

            const link = document.createElement('a');
            link.href = url;
            link.download = `${presentation.name || 'presentation'}.json`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            URL.revokeObjectURL(url);

            dispatch(
                addToast({
                    message: 'Презентация экспортирована в JSON',
                    type: 'success',
                })
            );
        } catch {
            dispatch(
                addToast({
                    message: 'Ошибка при сохранении файла',
                    type: 'error',
                })
            );
        }
    };

    return (
        <button
            onClick={handleExport}
            style={{
                padding: '8px 16px',
                backgroundColor: '#007bff',
                color: '#fff',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer',
                fontSize: '14px',
            }}
        >
            📥 Скачать JSON
        </button>
    );
}

export { ExportButton };