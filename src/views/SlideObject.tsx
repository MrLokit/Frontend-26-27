import { useEffect, useRef } from 'react';
import type { SlideObject as SlideObjectType } from '../index.js';
import styles from './SlideObject.module.css';

interface SlideObjectProps {
    object: SlideObjectType;
    isSelected?: boolean;
    isEditing?: boolean;
    onMouseDown?: (e: React.MouseEvent, objectId: string) => void;
    onResizeMouseDown?: (e: React.MouseEvent, objectId: string) => void;
    onStartEdit?: (objectId: string) => void;
    onFinishEdit?: (objectId: string, newContent: string) => void;
}

function SlideObject({
    object,
    isSelected = false,
    isEditing = false,
    onMouseDown,
    onResizeMouseDown,
    onStartEdit,
    onFinishEdit,
}: SlideObjectProps) {
    const editableRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (isEditing && editableRef.current && object.type === 'text') {
            editableRef.current.textContent = object.content;
            editableRef.current.focus();

            const range = document.createRange();
            range.selectNodeContents(editableRef.current);
            range.collapse(false);

            const sel = window.getSelection();
            if (sel) {
                sel.removeAllRanges();
                sel.addRange(range);
            }
        }

        return () => {
            if (editableRef.current) {
                editableRef.current.textContent = '';
            }
        };
    }, [isEditing, object.id, object.type]);

    useEffect(() => {
        if (!isEditing) return;

        const handleDocumentMouseDown = (e: MouseEvent) => {
            if (editableRef.current && !editableRef.current.contains(e.target as Node)) {
                editableRef.current.blur();
            }
        };

        document.addEventListener('mousedown', handleDocumentMouseDown, true);
        return () => document.removeEventListener('mousedown', handleDocumentMouseDown, true);
    }, [isEditing]);

    if (object.type === 'text' && isEditing) {
        return (
            <div
                key={`edit-${object.id}`}
                ref={editableRef}
                contentEditable
                suppressContentEditableWarning
                onBlur={(e) => {
                    const newContent = e.currentTarget.textContent || '';
                    onFinishEdit?.(object.id, newContent);
                }}
                onKeyDown={(e) => {
                    if (e.key === 'Escape' || (e.key === 'Enter' && !e.shiftKey)) {
                        e.preventDefault();
                        e.currentTarget.blur();
                    }
                }}
                onMouseDown={(e) => e.stopPropagation()}
                style={{
                    position: 'absolute',
                    left: object.x,
                    top: object.y,
                    width: object.width,
                    height: object.height,
                    fontFamily: object.fontFamily,
                    fontSize: object.fontSize,
                    color: object.fontColor,
                    outline: '2px solid #007bff',
                    cursor: 'text',
                    overflow: 'auto',
                    boxSizing: 'border-box',
                    wordBreak: 'break-word',
                }}
            />
        );
    }

    const wrapperStyles: React.CSSProperties = {
        position: 'absolute',
        left: object.x,
        top: object.y,
        width: object.width,
        height: object.height,
    };

    if (isSelected) {
        wrapperStyles.outline = '2px solid #007bff';
        wrapperStyles.cursor = 'pointer';
    }

    return (
        <div
            key={`view-${object.id}`}
            style={wrapperStyles}
            onMouseDown={onMouseDown ? (e) => onMouseDown(e, object.id) : undefined}
            onDoubleClick={
                object.type === 'text' && onStartEdit
                    ? (e) => {
                          e.stopPropagation();
                          onStartEdit(object.id);
                      }
                    : undefined
            }
        >
            {object.type === 'text' ? (
                <div
                    className={styles.textObject}
                    style={{
                        width: '100%',
                        height: '100%',
                        fontFamily: object.fontFamily,
                        fontSize: object.fontSize,
                        color: object.fontColor,
                    }}
                >
                    {object.content}
                </div>
            ) : (
                <img
                    className={styles.imageObject}
                    src={object.url}
                    alt="Slide object"
                    style={{ width: '100%', height: '100%' }}
                />
            )}

            {isSelected && (
                <div
                    className={styles.resizeHandle}
                    onMouseDown={
                        onResizeMouseDown
                            ? (e) => onResizeMouseDown(e, object.id)
                            : undefined
                    }
                />
            )}
        </div>
    );
}

export { SlideObject };