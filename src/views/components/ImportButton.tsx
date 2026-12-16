import { useRef, useCallback } from 'react';
import { useAppDispatch } from '../../store/hooks.js';
import { setPresentation } from '../../store/slices/presentationSlice.js';
import { setActiveSlide, clearSelection } from '../../store/slices/viewSlice.js';
import { addToast } from '../../store/slices/uiSlice.js';
import { savePresentation } from '../../services/presentation.js';
import { validatePresentation } from '../../utils/validate.js';
import type { Presentation } from '../../schemas/presentation.js';

interface ImportButtonProps {
    saveToServer?: boolean;
    onImported?: (saved: Presentation) => void;
}

function ImportButton({ saveToServer = false, onImported }: ImportButtonProps) {
    const dispatch = useAppDispatch();
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileChange = useCallback(
        async (event: React.ChangeEvent<HTMLInputElement>) => {
            const file = event.target.files?.[0];
            if (!file) return;

            try {
                const text = await file.text();

                let parsed: unknown;
                try {
                    parsed = JSON.parse(text);
                } catch {
                    dispatch(addToast({ message: 'Файл не является валидным JSON', type: 'error' }));
                    return;
                }

                const validation = validatePresentation(parsed);
                if (!validation.ok) {
                    dispatch(
                        addToast({
                            message: `Невалидная структура: ${validation.errors.join('; ')}`,
                            type: 'error',
                        })
                    );
                    return;
                }

                let imported: Presentation = validation.data;

                if (saveToServer) {
                    try {
                        imported = await savePresentation(imported);
                    } catch (err) {
                        console.error(err);
                        dispatch(addToast({ message: 'Не удалось сохранить импортированную презентацию на сервер', type: 'error' }));
                        return;
                    }
                }

                dispatch(setPresentation(imported));
                dispatch(setActiveSlide(imported.slides[0]?.id || ''));
                dispatch(clearSelection());

                dispatch(
                    addToast({
                        message: `Загружено: ${imported.name}`,
                        type: 'success',
                    })
                );

                if (onImported) {
                    onImported(imported);
                }
            } catch {
                dispatch(addToast({ message: 'Ошибка при загрузке файла', type: 'error' }));
            } finally {
                if (fileInputRef.current) {
                    fileInputRef.current.value = '';
                }
            }
        },
        [dispatch, saveToServer, onImported]
    );

    return (
        <>
            <input
                ref={fileInputRef}
                type="file"
                accept=".json"
                onChange={handleFileChange}
                style={{ display: 'none' }}
            />
            <button
                onClick={() => fileInputRef.current?.click()}
                style={{
                    padding: '8px 16px',
                    backgroundColor: '#f0f0f0',
                    color: '#222',
                    border: '1px solid #ccc',
                    borderRadius: '4px',
                    cursor: 'pointer',
                    fontSize: '14px',
                }}
            >
                📤 Загрузить JSON
            </button>
        </>
    );
}

export { ImportButton };