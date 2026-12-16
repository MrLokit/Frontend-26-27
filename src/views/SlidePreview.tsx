import type { Slide } from '../index.js';
import { SlideObject } from './SlideObject.js';
import styles from './SlidePreview.module.css';

interface SlidePreviewProps {
    slide: Slide;
    isThumbnail?: boolean;
    isEditor?: boolean;
    selectedIds?: string[];
    editingTextId?: string | null;
    onObjectMouseDown?: (e: React.MouseEvent, objectId: string) => void;
    onObjectResizeMouseDown?: (e: React.MouseEvent, objectId: string) => void;
    onSlideMouseDown?: (e: React.MouseEvent) => void;
    onStartEdit?: (objectId: string) => void;
    onFinishEdit?: (objectId: string, newContent: string) => void;
}

function SlidePreview({
    slide,
    isThumbnail = false,
    isEditor = false,
    selectedIds = [],
    editingTextId = null,
    onObjectMouseDown,
    onObjectResizeMouseDown,
    onSlideMouseDown,
    onStartEdit,
    onFinishEdit,
}: SlidePreviewProps) {
    const backgroundStyles: React.CSSProperties = {};

    if (slide.background.type === 'color') {
        backgroundStyles.backgroundColor = slide.background.color;
    } else if (slide.background.type === 'image') {
        backgroundStyles.backgroundImage = `url(${slide.background.url})`;
        backgroundStyles.backgroundSize = 'cover';
        backgroundStyles.backgroundPosition = 'center';
    } else if (slide.background.type === 'gradient') {
        const colorsStr = slide.background.colors.join(', ');
        const angle = slide.background.angle || 0;
        backgroundStyles.background = `linear-gradient(${angle}deg, ${colorsStr})`;
    }

    const innerStyles: React.CSSProperties = isThumbnail
        ? {
              transform: 'scale(0.2)',
              transformOrigin: 'top left',
              width: '800px',
              height: '450px',
          }
        : {};

    return (
        <div
            className={`${styles.slide} ${isEditor ? styles.editorCanvas : ''} ${
                isThumbnail ? styles.thumbnail : ''
            }`}
            style={backgroundStyles}
            onMouseDown={onSlideMouseDown}
        >
            <div style={innerStyles}>
                {slide.objects.map((obj) => (
                    <SlideObject
                        key={obj.id}
                        object={obj}
                        isSelected={selectedIds.includes(obj.id)}
                        isEditing={editingTextId === obj.id}
                        onMouseDown={onObjectMouseDown}
                        onResizeMouseDown={onObjectResizeMouseDown}
                        onStartEdit={onStartEdit}
                        onFinishEdit={onFinishEdit}
                    />
                ))}
            </div>
        </div>
    );
}

export { SlidePreview };