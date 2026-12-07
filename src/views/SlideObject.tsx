// Рисует конкретный текст или картинку на слайде
import type { SlideObject as SlideObjectType } from '../index.js';
import styles from './SlideObject.module.css';

interface SlideObjectProps {
    object: SlideObjectType;
    isSelected?: boolean;
    onMouseDown?: (e: React.MouseEvent, objectId: string) => void;
    onResizeMouseDown?: (e: React.MouseEvent, objectId: string) => void;
}

function SlideObject({ object, isSelected = false, onMouseDown, onResizeMouseDown }: SlideObjectProps) {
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
            style={wrapperStyles}
            onMouseDown={onMouseDown ? (e) => onMouseDown(e, object.id) : undefined}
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
                    onMouseDown={onResizeMouseDown ? (e) => onResizeMouseDown(e, object.id) : undefined}
                />
            )}
        </div>
    );
}

export { SlideObject };