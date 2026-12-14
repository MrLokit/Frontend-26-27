import { useAppDispatch, useAppSelector } from '../store/hooks.js';
import { addSlide, updatePresentationName, setPreviewMode, undo, redo } from '../store/slices/presentationSlice.js';
import { getPresentation, getCanUndo, getCanRedo } from '../store/slices/selectors.js';
import { usePdfExport } from '../hooks/usePdfExport.js';
import { Button } from './components/Button.js';
import { TextInput } from './components/TextInput.js';
import { SlidePreview } from './SlidePreview.js';
import styles from './Toolbar.module.css';

function Toolbar() {
    const dispatch = useAppDispatch();
    const { exportToPdf } = usePdfExport();
    
    const presentation = useAppSelector(getPresentation);
    const canUndo = useAppSelector(getCanUndo);
    const canRedo = useAppSelector(getCanRedo);

    if (!presentation) return null;

    const handleNameChange = (newName: string) => {
        dispatch(updatePresentationName(newName)); 
    };

    return (
        <>
            <div className={styles.toolbar}>
                <div className={styles.left}>
                    <span className={styles.logo}>Presentation Maker</span>
                </div>
                <div className={styles.center}>
                    <TextInput value={presentation.name} className={styles.nameInput} onChange={handleNameChange} />
                </div>
                <div className={styles.right} style={{ display: 'flex', gap: '8px' }}>
                    <Button text="← Отменить" onClick={() => dispatch(undo())} disabled={!canUndo} />
                    <Button text="Вернуть →" onClick={() => dispatch(redo())} disabled={!canRedo} />
                    <Button text="+ Слайд" onClick={() => dispatch(addSlide({ slideName: 'Новый слайд' }))} />
                    <Button text="Экспорт PDF" onClick={() => exportToPdf(presentation)} />
                    <Button text="Просмотр" onClick={() => dispatch(setPreviewMode(true))} /> 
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