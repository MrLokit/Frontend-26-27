import { useNavigate } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../store/hooks.js';
import { addSlide, updatePresentationName } from '../store/slices/presentationSlice.js';
import { setPreviewMode } from '../store/slices/viewSlice.js';
import { getPresentation } from '../store/slices/selectors.js';
import { usePdfExport } from '../hooks/usePdfExport.js';
import { useUndoRedo } from '../hooks/useUndoRedo.js';
import type { SaveStatus } from '../hooks/useAutoSave.js';
import { Button } from './components/Button.js';
import { ExportButton } from './components/ExportButton.js';
import { ImportButton } from './components/ImportButton.js';
import { TextInput } from './components/TextInput.js';
import { SlidePreview } from './SlidePreview.js';
import styles from './Toolbar.module.css';

interface ToolbarProps {
    saveStatus?: SaveStatus;
    onManualSave?: () => void;
}

const statusMessages: Record<SaveStatus, string> = {
    idle: 'Не сохранено',
    saving: 'Сохранение...',
    saved: 'Сохранено',
    error: 'Повторить сохранение',
};

function Toolbar({ saveStatus = 'idle', onManualSave }: ToolbarProps) {
    const dispatch = useAppDispatch();
    const navigate = useNavigate();
    const { exportToPdf } = usePdfExport();
    const { canUndo, canRedo, undo, redo } = useUndoRedo(false);

    const presentation = useAppSelector(getPresentation);

    if (!presentation) return null;

    const handleNameChange = (newName: string) => {
        dispatch(updatePresentationName(newName));
    };

    return (
        <>
            <div className={styles.toolbar}>
                <div className={styles.left}>
                    <Button text="← К списку" onClick={() => navigate('/')} />
                    <span className={styles.logo}>Presentation Maker</span>
                </div>

                <div className={styles.center}>
                    <TextInput
                        value={presentation.name}
                        className={styles.nameInput}
                        onChange={handleNameChange}
                    />
                </div>

                <div className={styles.right}>
                    <Button text="← Отменить" onClick={undo} disabled={!canUndo} />
                    <Button text="Вернуть →" onClick={redo} disabled={!canRedo} />
                    <Button
                        text="+ Слайд"
                        onClick={() => dispatch(addSlide({ slideName: 'Новый слайд' }))}
                    />
                    <Button text="Экспорт PDF" onClick={() => exportToPdf(presentation)} />
                    <ExportButton presentation={presentation} />
                    <ImportButton />
                    <Button text="Просмотр" onClick={() => dispatch(setPreviewMode(true))} />
                    {onManualSave && (
                        <Button text={statusMessages[saveStatus]} onClick={onManualSave} />
                    )}
                </div>
            </div>

            <div style={{ position: 'absolute', left: '-9999px', top: '-9999px' }}>
                {presentation.slides.map((slide, index) => (
                    <div key={slide.id} id={`pdf-slide-${index}`}>
                        <SlidePreview slide={slide} />
                    </div>
                ))}
            </div>
        </>
    );
}

export { Toolbar };