// Левая колонка с миниатюрами
import type { Presentation } from '../index.js';
import { useAppDispatch, useAppSelector } from '../store/hooks.js';
import { removeSlides } from '../store/slices/presentationSlice.js';
import { setActiveSlide } from '../store/slices/viewSlice.js';
import { getActiveSlideId } from '../store/slices/selectors.js';
import { SlidePreview } from './SlidePreview.js';
import styles from './SlideList.module.css';

interface SlideListProps {
    presentation: Presentation;
}

function SlideList({ presentation }: SlideListProps) {
    const dispatch = useAppDispatch();
    const activeId = useAppSelector(getActiveSlideId);

    const handleContextMenu = (e: React.MouseEvent, slideId: string) => {
        e.preventDefault();
        if (window.confirm('Удалить этот слайд?')) {
            dispatch(removeSlides({ slideIds: [slideId] }));
        }
    };

    return (
        <div className={styles.sidebar}>
            <h3 className={styles.title}>Слайды</h3>
            <div className={styles.list}>
                {presentation.slides.map((slide, index) => {
                    const isActive = slide.id === activeId;
                    return (
                        <div 
                            key={slide.id} 
                            className={`${styles.slideItem} ${isActive ? styles.active : ''}`}
                            onClick={() => dispatch(setActiveSlide(slide.id))}
                            onContextMenu={(e) => handleContextMenu(e, slide.id)}
                        >
                            <span className={styles.slideNumber}>{index + 1}</span>
                            <SlidePreview slide={slide} isThumbnail={true} />
                        </div>
                    );
                })}
            </div>
        </div>
    );
}

export { SlideList };