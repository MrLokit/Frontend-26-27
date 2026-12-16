import { useEffect, useCallback } from 'react';
import { useAppDispatch, useAppSelector } from '../store/hooks.js';
import { getCanUndo, getCanRedo } from '../store/slices/selectors.js';
import { undo as undoAction, redo as redoAction } from '../store/slices/presentationSlice.js';

function useUndoRedo(enableHotkeys: boolean = false) {
    const dispatch = useAppDispatch();
    const canUndo = useAppSelector(getCanUndo);
    const canRedo = useAppSelector(getCanRedo);

    const undo = useCallback(() => {
        dispatch(undoAction());
    }, [dispatch]);

    const redo = useCallback(() => {
        dispatch(redoAction());
    }, [dispatch]);

    useEffect(() => {
        if (!enableHotkeys) return;

        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.ctrlKey && e.key.toLowerCase() === 'z') {
                e.preventDefault();
                undo();
            }
            if (e.ctrlKey && e.key.toLowerCase() === 'y') {
                e.preventDefault();
                redo();
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [enableHotkeys, undo, redo]);

    return { canUndo, canRedo, undo, redo };
}

export { useUndoRedo };