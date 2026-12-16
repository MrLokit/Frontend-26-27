import { useEffect, useState, useCallback, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../store/hooks.js';
import { setPresentation, syncPresentationId, clearHistory } from '../store/slices/presentationSlice.js';
import { setActiveSlide, setPreviewMode, clearSelection } from '../store/slices/viewSlice.js';
import { fetchPresentation } from '../store/slices/serverSlice.js';
import { addToast } from '../store/slices/uiSlice.js';
import { createPresentation } from '../functions/presentation.js';
import { getPresentation as selectPresentation, getIsPreviewMode } from '../store/slices/selectors.js';
import { useUndoRedo } from '../hooks/useUndoRedo.js';
import { useAutoSave } from '../hooks/useAutoSave.js';
import { Spinner } from '../views/components/Spinner.js';
import { Toolbar } from '../views/Toolbar.js';
import { SlideList } from '../views/SlideList.js';
import { Workspace } from '../views/Workspace.js';
import { PreviewOverlay } from '../views/PreviewOverlay.js';
import styles from '../views/App.module.css';

function EditorPage() {
    const { id } = useParams<{ id?: string }>();
    const navigate = useNavigate();
    const dispatch = useAppDispatch();

    const presentation = useAppSelector(selectPresentation);
    const isPreviewMode = useAppSelector(getIsPreviewMode);

    const [loading, setLoading] = useState(Boolean(id));
    const [error, setError] = useState('');

    const justSyncedIdRef = useRef<string | null>(null);

    useUndoRedo(true);

    const handleSyncId = useCallback(
        (newId: string) => {
            justSyncedIdRef.current = newId;
            dispatch(syncPresentationId(newId));
            if (newId !== id) {
                navigate(`/editor/${newId}`, { replace: true });
            }
        },
        [dispatch, id, navigate]
    );

    const { status, triggerSave, markSaved } = useAutoSave(presentation, handleSyncId);

    useEffect(() => {
        let cancelled = false;

        if (!id) {
            const fresh = createPresentation('Новая презентация');
            dispatch(setPresentation(fresh));
            dispatch(clearHistory());
            dispatch(setActiveSlide(fresh.slides[0]?.id || ''));
            dispatch(clearSelection());
            setLoading(false);
            setError('');
            return;
        }

        if (justSyncedIdRef.current === id) {
            justSyncedIdRef.current = null;
            setLoading(false);
            return;
        }

        setLoading(true);
        setError('');

        dispatch(fetchPresentation(id))
            .unwrap()
            .then((loaded) => {
                if (cancelled) return;
                dispatch(setPresentation(loaded));
                dispatch(clearHistory());
                dispatch(setActiveSlide(loaded.slides[0]?.id || ''));
                dispatch(clearSelection());
                markSaved();
                setLoading(false);
            })
            .catch((err) => {
                if (cancelled) return;
                console.error(err);
                setError('Презентация не найдена');
                dispatch(addToast({ message: 'Презентация не найдена', type: 'error' }));
                setLoading(false);
                setTimeout(() => navigate('/'), 1500);
            });

        return () => {
            cancelled = true;
        };
    }, [id, dispatch, navigate, markSaved]);

    if (loading) {
        return (
            <div style={{ padding: 40, display: 'flex', alignItems: 'center', gap: 12 }}>
                <Spinner /> Загрузка презентации...
            </div>
        );
    }

    if (error) return <div style={{ padding: 40, color: 'red' }}>{error}</div>;
    if (!presentation) return <div style={{ padding: 40 }}>Загрузка...</div>;

    if (isPreviewMode) {
        return (
            <PreviewOverlay
                presentation={presentation}
                onClose={() => dispatch(setPreviewMode(false))}
            />
        );
    }

    return (
        <div className={styles.appContainer}>
            <Toolbar saveStatus={status} onManualSave={triggerSave} />
            <div className={styles.mainArea}>
                <SlideList presentation={presentation} />
                <Workspace />
            </div>
        </div>
    );
}

export { EditorPage };