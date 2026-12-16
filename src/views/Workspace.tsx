import { useState, useEffect, useRef } from 'react';
import type { SlideObject } from '../index.js';
import { useAppDispatch, useAppSelector } from '../store/hooks.js';
import { getActiveSlide, getSelectedObjectIds, getEditingTextId } from '../store/slices/selectors.js';
import {
    clearSelection,
    toggleSelectObject,
    setSelectedObjectIds,
    setEditingTextId,
} from '../store/slices/viewSlice.js';
import {
    updateTextBoxContent,
    removeObjects,
    moveObjects,
    resizeObject,
} from '../store/slices/presentationSlice.js';
import { SlidePreview } from './SlidePreview.js';
import { SlideProperties } from './SlideProperties.js';
import styles from './Workspace.module.css';

function Workspace() {
    const dispatch = useAppDispatch();
    
    const activeSlide = useAppSelector(getActiveSlide);
    const selectedIds = useAppSelector(getSelectedObjectIds);
    const editingTextId = useAppSelector(getEditingTextId);
    
    const [previewObjects, setPreviewObjects] = useState<SlideObject[] | null>(null);

    const dragRef = useRef<any>(null);
    const resizeRef = useRef<any>(null);

    useEffect(() => {
        dispatch(clearSelection());
        setPreviewObjects(null);
    }, [activeSlide?.id, dispatch]);

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (editingTextId) return;

            if ((e.key === 'Delete' || e.key === 'Backspace') && selectedIds.length > 0 && activeSlide) {
                dispatch(removeObjects({ slideId: activeSlide.id, objectIds: selectedIds }));
                dispatch(clearSelection());
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [selectedIds, activeSlide, dispatch, editingTextId]);

    const handleObjectMouseDown = (e: React.MouseEvent, objectId: string) => {
        e.preventDefault();
        if (!activeSlide) return;

        let currentSelection = [...selectedIds];

        if (e.shiftKey) {
            dispatch(toggleSelectObject(objectId));
            if (currentSelection.includes(objectId)) return;
            currentSelection.push(objectId);
        } else {
            if (!currentSelection.includes(objectId)) {
                currentSelection = [objectId];
                dispatch(setSelectedObjectIds(currentSelection));
            }
        }

        const initialPositions: Record<string, { x: number; y: number }> = {};
        activeSlide.objects.forEach(obj => {
            if (currentSelection.includes(obj.id)) {
                initialPositions[obj.id] = { x: obj.x, y: obj.y };
            }
        });

        dragRef.current = {
            isDragging: true,
            hasMoved: false,
            startX: e.clientX,
            startY: e.clientY,
            initialPositions,
        };
    };

    const handleResizeMouseDown = (e: React.MouseEvent, objectId: string) => {
        e.preventDefault();
        if (!activeSlide) return;
        const obj = activeSlide.objects.find(o => o.id === objectId);
        if (!obj) return;

        resizeRef.current = {
            isResizing: true,
            startX: e.clientX,
            startY: e.clientY,
            initialWidth: obj.width,
            initialHeight: obj.height,
            objectId,
        };
    };

    const handleStartEdit = (objectId: string) => {
        setPreviewObjects(null);
        dispatch(setEditingTextId(objectId));
    };

    const handleFinishEdit = (objectId: string, newContent: string) => {
        if (!activeSlide) return;
        dispatch(
            updateTextBoxContent({
                slideId: activeSlide.id,
                objectId,
                content: newContent,
            })
        );
        dispatch(setEditingTextId(null));
        setPreviewObjects(null);
    };
    useEffect(() => {
        const handleMouseMove = (e: MouseEvent) => {
            if (!activeSlide) return;

            if (dragRef.current?.isDragging) {
                const dx = e.clientX - dragRef.current.startX;
                const dy = e.clientY - dragRef.current.startY;

                if (!dragRef.current.hasMoved && Math.abs(dx) < 3 && Math.abs(dy) < 3) return;
                dragRef.current.hasMoved = true;

                const newObjects = activeSlide.objects.map(obj => {
                    const init = dragRef.current!.initialPositions[obj.id];
                    if (init) return { ...obj, x: init.x + dx, y: init.y + dy };
                    return obj;
                });
                setPreviewObjects(newObjects);
            }

            if (resizeRef.current?.isResizing) {
                const dx = e.clientX - resizeRef.current.startX;
                const dy = e.clientY - resizeRef.current.startY;
                const newWidth = Math.max(30, resizeRef.current.initialWidth + dx);
                const newHeight = Math.max(30, resizeRef.current.initialHeight + dy);

                const newObjects = activeSlide.objects.map(obj => {
                    if (obj.id === resizeRef.current!.objectId) {
                        return { ...obj, width: newWidth, height: newHeight };
                    }
                    return obj;
                });
                setPreviewObjects(newObjects);
            }
        };

        const handleMouseUp = () => {
            if (!activeSlide) return;

            if (dragRef.current?.hasMoved && previewObjects) {
                const moves = previewObjects
                    .filter(obj => {
                        const init = dragRef.current!.initialPositions[obj.id];
                        return init && (obj.x !== init.x || obj.y !== init.y);
                    })
                    .map(obj => ({ objectId: obj.id, newX: obj.x, newY: obj.y }));

                if (moves.length > 0) {
                    dispatch(moveObjects({ slideId: activeSlide.id, moves }));
                }
            }

            if (resizeRef.current?.isResizing && previewObjects) {
                const resizedObj = previewObjects.find(obj => obj.id === resizeRef.current!.objectId);
                if (resizedObj) {
                    dispatch(resizeObject({ 
                        slideId: activeSlide.id, 
                        objectId: resizedObj.id, 
                        newWidth: resizedObj.width, 
                        newHeight: resizedObj.height 
                    }));
                }
            }

            if (dragRef.current) dragRef.current = null;
            if (resizeRef.current) resizeRef.current = null;
            setPreviewObjects(null);
        };

        document.addEventListener('mousemove', handleMouseMove);
        document.addEventListener('mouseup', handleMouseUp);
        return () => {
            document.removeEventListener('mousemove', handleMouseMove);
            document.removeEventListener('mouseup', handleMouseUp);
        };
    }, [activeSlide, previewObjects, dispatch]);

    const handleCanvasMouseDown = (e: React.MouseEvent) => {
        if (e.target === e.currentTarget) {
            dispatch(clearSelection());
        }
    };

    if (!activeSlide) return <div className={styles.empty}>Нет слайдов</div>;

    const selectedObject = activeSlide.objects.find(obj => selectedIds.includes(obj.id)) || null;
    const objectsToRender = previewObjects || activeSlide.objects;

    return (
        <div className={styles.workspace}>
            <div className={styles.canvasArea} onMouseDown={handleCanvasMouseDown}>
                <SlidePreview
                    slide={{ ...activeSlide, objects: objectsToRender }}
                    isEditor={true}
                    selectedIds={selectedIds}
                    editingTextId={editingTextId}
                    onObjectMouseDown={handleObjectMouseDown}
                    onObjectResizeMouseDown={handleResizeMouseDown}
                    onSlideMouseDown={handleCanvasMouseDown}
                    onStartEdit={handleStartEdit}
                    onFinishEdit={handleFinishEdit}
                />
            </div>
            <SlideProperties slide={activeSlide} selectedObject={selectedObject} />
        </div>
    );
}

export { Workspace };