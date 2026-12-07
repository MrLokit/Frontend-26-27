import { useState, useEffect, useRef } from 'react';
import type { Presentation, SlideObject } from '../index.js';
import { getActiveSlideId, dispatchToSlide } from '../editor.js';
import { removeObject, moveObject, resizeObject } from '../functions/objects.js';
import { SlidePreview } from './SlidePreview.js';
import { SlideProperties } from './SlideProperties.js';
import styles from './Workspace.module.css';

interface WorkspaceProps {
    presentation: Presentation;
}

function Workspace({ presentation }: WorkspaceProps) {
    const activeId = getActiveSlideId();
    const activeSlide = presentation.slides.find(s => s.id === activeId) || presentation.slides[0];
    const [selectedIds, setSelectedIds] = useState<string[]>([]);
    const [previewObjects, setPreviewObjects] = useState<SlideObject[] | null>(null);

    const dragRef = useRef<{
        isDragging: boolean;
        hasMoved: boolean;
        startX: number;
        startY: number;
        initialPositions: Record<string, { x: number; y: number }>;
    } | null>(null);

    const resizeRef = useRef<{
        isResizing: boolean;
        startX: number;
        startY: number;
        initialWidth: number;
        initialHeight: number;
        initialX: number;
        initialY: number;
        objectId: string;
    } | null>(null);

    useEffect(() => {
        setSelectedIds([]);
        setPreviewObjects(null);
    }, [activeId]);

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if ((e.key === 'Delete' || e.key === 'Backspace') && selectedIds.length > 0 && activeSlide) {
                selectedIds.forEach(id => {
                    dispatchToSlide(activeSlide.id, removeObject, id);
                });
                setSelectedIds([]);
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [selectedIds, activeSlide]);

    const handleObjectMouseDown = (e: React.MouseEvent, objectId: string) => {
        e.preventDefault();

        let currentSelection = [...selectedIds];

        if (e.shiftKey) {
            if (currentSelection.includes(objectId)) {
                currentSelection = currentSelection.filter(id => id !== objectId);
                setSelectedIds(currentSelection);
                return;
            } else {
                currentSelection.push(objectId);
                setSelectedIds(currentSelection);
            }
        } else {
            if (!currentSelection.includes(objectId)) {
                currentSelection = [objectId];
                setSelectedIds(currentSelection);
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

        const obj = activeSlide.objects.find(o => o.id === objectId);
        if (!obj) return;

        resizeRef.current = {
            isResizing: true,
            startX: e.clientX,
            startY: e.clientY,
            initialWidth: obj.width,
            initialHeight: obj.height,
            initialX: obj.x,
            initialY: obj.y,
            objectId,
        };
    };

    useEffect(() => {
        const handleMouseMove = (e: MouseEvent) => {
            if (dragRef.current?.isDragging) {
                const dx = e.clientX - dragRef.current.startX;
                const dy = e.clientY - dragRef.current.startY;

                if (!dragRef.current.hasMoved && Math.abs(dx) < 3 && Math.abs(dy) < 3) {
                    return;
                }
                dragRef.current.hasMoved = true;

                const newObjects = activeSlide.objects.map(obj => {
                    const init = dragRef.current!.initialPositions[obj.id];
                    if (init) {
                        return { ...obj, x: init.x + dx, y: init.y + dy };
                    }
                    return obj;
                });
                setPreviewObjects(newObjects);
            }

            if (resizeRef.current?.isResizing) {
                const dx = e.clientX - resizeRef.current.startX;
                const dy = e.clientY - resizeRef.current.startY;

                let newWidth = Math.max(30, resizeRef.current.initialWidth + dx);
                let newHeight = Math.max(30, resizeRef.current.initialHeight + dy);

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
            if (dragRef.current?.hasMoved && previewObjects) {
                const movedObjects = previewObjects.filter(obj => {
                    const init = dragRef.current!.initialPositions[obj.id];
                    return init && (obj.x !== init.x || obj.y !== init.y);
                }).map(obj => ({ id: obj.id, x: obj.x, y: obj.y }));

                if (movedObjects.length > 0) {
                    dispatchToSlide(activeSlide.id, (slide: any, params: any) => {
                        let currentSlide = slide;
                        params.forEach((p: any) => {
                            currentSlide = moveObject(currentSlide, p.id, p.x, p.y);
                        });
                        return currentSlide;
                    }, movedObjects);
                }
            }

            if (resizeRef.current?.isResizing && previewObjects) {
                const resizedObj = previewObjects.find(obj => obj.id === resizeRef.current!.objectId);
                if (resizedObj) {
                    dispatchToSlide(activeSlide.id, (slide: any, params: any) => {
                        return resizeObject(slide, params.id, params.width, params.height);
                    }, { id: resizedObj.id, width: resizedObj.width, height: resizedObj.height });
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
    }, [activeSlide, previewObjects]);

    const handleCanvasMouseDown = (e: React.MouseEvent) => {
        if (e.target === e.currentTarget) { setSelectedIds([]); };
    }

    if (!activeSlide) {
        return <div className={styles.empty}>Нет слайдов</div>;
    }

    const selectedObject = activeSlide.objects.find(obj => selectedIds.includes(obj.id)) || null;
    const objectsToRender = previewObjects || activeSlide.objects;

    return (
        <div className={styles.workspace}>
            <div className={styles.canvasArea} onMouseDown={handleCanvasMouseDown}>
                <SlidePreview 
                    slide={{ ...activeSlide, objects: objectsToRender }} 
                    isEditor={true}
                    selectedIds={selectedIds} 
                    onObjectMouseDown={handleObjectMouseDown} 
                    onObjectResizeMouseDown={handleResizeMouseDown}
                    onSlideMouseDown={handleCanvasMouseDown}
                />
            </div>
            <SlideProperties slide={activeSlide} selectedObject={selectedObject} />
        </div>
    );
}

export { Workspace };