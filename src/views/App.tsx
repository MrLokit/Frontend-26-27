import { useEffect } from 'react';
import { useAppSelector, useAppDispatch } from '../store/hooks.js';
import { setPreviewMode, undo, redo } from '../store/slices/presentationSlice.js';
import { Toolbar } from './Toolbar.js';
import { SlideList } from './SlideList.js';
import { Workspace } from './Workspace.js';
import { PreviewOverlay } from './PreviewOverlay.js';
import { getPresentation, getIsPreviewMode } from '../store/slices/selectors.js';
import styles from './App.module.css';

function App() {
    const presentation = useAppSelector(getPresentation);
    const isPreviewMode = useAppSelector(getIsPreviewMode);
    const dispatch = useAppDispatch();

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.ctrlKey && e.key.toLowerCase() === 'z') {
                e.preventDefault();
                dispatch(undo());
            }
            if (e.ctrlKey && e.key.toLowerCase() === 'y') {
                e.preventDefault();
                dispatch(redo());
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [dispatch]);

    if (!presentation) return <div>Загрузка...</div>;

    if (isPreviewMode) {
        return <PreviewOverlay presentation={presentation} onClose={() => dispatch(setPreviewMode(false))} />;
    }

    return (
        <div className={styles.appContainer}>
            <Toolbar />
            <div className={styles.mainArea}>
                <SlideList presentation={presentation} />
                <Workspace />
            </div>
        </div>
    );
}

export { App };