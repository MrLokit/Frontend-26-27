import { useEffect, useRef, useState, useCallback } from 'react';
import { useAppDispatch } from '../store/hooks.js';
import { addToast } from '../store/slices/uiSlice.js';
import { savePresentationAsync } from '../store/slices/serverSlice.js';
import { pushHistory } from '../store/slices/presentationSlice.js';
import type { Presentation } from '../schemas/presentation.js';

export type SaveStatus = 'idle' | 'saving' | 'saved' | 'error';

function useAutoSave(
    presentation: Presentation | null,
    onSyncId?: (newId: string) => void
) {
    const dispatch = useAppDispatch();
    const [status, setStatus] = useState<SaveStatus>('idle');
    const timerRef = useRef<number | null>(null);
    const prevJsonRef = useRef<string>('');
    const savingRef = useRef(false);
    const isMountedRef = useRef(true);

    useEffect(() => {
        isMountedRef.current = true;
        return () => {
            isMountedRef.current = false;
            if (timerRef.current) clearTimeout(timerRef.current);
        };
    }, []);

    useEffect(() => {
        if (presentation) {
            prevJsonRef.current = JSON.stringify(presentation);
        }
    }, [presentation?.id]);

    const performSave = useCallback(
        async (dataToSave: Presentation) => {
            if (savingRef.current) return;
            savingRef.current = true;
            if (isMountedRef.current) setStatus('saving');

            try {
                const saved = await dispatch(savePresentationAsync(dataToSave)).unwrap();
                prevJsonRef.current = JSON.stringify(saved);

                if (isMountedRef.current) {
                    setStatus('saved');
                }

                dispatch(pushHistory(saved));

                if (saved.id && dataToSave.id !== saved.id && onSyncId) {
                    onSyncId(saved.id);
                }
            } catch (err) {
                console.error('AutoSave error:', err);
                if (isMountedRef.current) {
                    setStatus('error');
                }
                dispatch(
                    addToast({
                        message: 'Ошибка сохранения. Нажмите «Повторить сохранение» в панели.',
                        type: 'error',
                    })
                );
            } finally {
                savingRef.current = false;
            }
        },
        [onSyncId, dispatch]
    );

    useEffect(() => {
        if (!presentation) return;

        const currentJson = JSON.stringify(presentation);
        if (currentJson === prevJsonRef.current) return;

        if (isMountedRef.current) {
            setStatus('saving');
        }

        if (timerRef.current) clearTimeout(timerRef.current);

        timerRef.current = window.setTimeout(() => {
            performSave(presentation);
        }, 2000);

        return () => {
            if (timerRef.current) clearTimeout(timerRef.current);
        };
    }, [presentation, performSave]);

    const triggerSave = useCallback(() => {
        if (!presentation) return;
        if (timerRef.current) clearTimeout(timerRef.current);
        performSave(presentation);
    }, [presentation, performSave]);

    const markSaved = useCallback(() => {
        if (isMountedRef.current) setStatus('saved');
    }, []);

    return { status, triggerSave, markSaved };
}

export default useAutoSave;
export { useAutoSave };