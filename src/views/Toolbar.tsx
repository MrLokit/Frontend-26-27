// Верхняя панель
import type { Presentation } from '../index.js';
import { dispatch, setPreviewMode } from '../editor.js';
import { updatePresentationName } from '../functions/presentation.js';
import { addSlide } from '../functions/slide.js';
import { usePdfExport } from '../hooks/usePdfExport.js';
import { Button } from './components/Button.js';
import { TextInput } from './components/TextInput.js';
import { SlidePreview } from './SlidePreview.js';
import styles from './Toolbar.module.css';

interface ToolbarProps {
    presentation: Presentation;
    canUndo: boolean;
    canRedo: boolean;
    onUndo: () => void;
    onRedo: () => void;
}

function Toolbar({ presentation, canUndo, canRedo, onUndo, onRedo }: ToolbarProps) {
    const { exportToPdf } = usePdfExport();

    const handleNameChange = (newName: string) => {
        dispatch(updatePresentationName, newName, true); 
    };

    return (
        <>
            <div className={styles.toolbar}>
                <div className={styles.left}>
                    <span className={styles.logo}>Presentation Maker</span>
                </div>
                <div className={styles.center}>
                    <TextInput 
                        value={presentation.name} 
                        className={styles.nameInput} 
                        onChange={handleNameChange} 
                    />
                </div>
                <div className={styles.right} style={{ display: 'flex', gap: '8px' }}>
                    <Button text="← Отменить" onClick={onUndo} disabled={!canUndo} />
                    <Button text="Вернуть →" onClick={onRedo} disabled={!canRedo} />
                    <Button text="+ Слайд" onClick={() => dispatch(addSlide)} />
                    <Button text="Экспорт PDF" onClick={() => exportToPdf(presentation)} />
                    <Button text="Просмотр" onClick={() => setPreviewMode(true)} /> 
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