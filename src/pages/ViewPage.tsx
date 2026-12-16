import { Spinner } from '../views/components/Spinner.js';
import { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getPresentation } from '../services/presentation.js';
import type { Presentation } from '../schemas/presentation.js';

function ViewPage() {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();

    const [presentation, setPresentation] = useState<Presentation | null>(null);
    const [currentSlideIndex, setCurrentSlideIndex] = useState(0);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (!id) return;

        getPresentation(id)
            .then((data) => {
                setPresentation(data);
                setLoading(false);
            })
            .catch(() => {
                setError('Презентация не найдена');
                setLoading(false);
            });
    }, [id]);

    const goNext = useCallback(() => {
        if (!presentation) return;
        setCurrentSlideIndex((prev) => Math.min(prev + 1, presentation.slides.length - 1));
    }, [presentation]);

    const goPrev = useCallback(() => {
        setCurrentSlideIndex((prev) => Math.max(prev - 1, 0));
    }, []);

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'ArrowRight' || e.key === ' ') {
                e.preventDefault();
                goNext();
            }
            if (e.key === 'ArrowLeft') goPrev();
            if (e.key === 'Escape') navigate('/');
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [goNext, goPrev, navigate]);

    if (loading) {
        return (
            <div style={{ padding: 40, display: 'flex', alignItems: 'center', gap: 12 }}>
                <Spinner /> Загрузка...
            </div>
        );
    }
    if (error || !presentation) return <div style={{ padding: 40 }}>{error || 'Презентация не найдена'}</div>;
    if (presentation.slides.length === 0) return <div style={{ padding: 40 }}>Нет слайдов</div>;

    const slide = presentation.slides[currentSlideIndex];

    const backgroundStyle: React.CSSProperties =
        slide.background.type === 'none'
            ? { background: '#ffffff' }
            : slide.background.type === 'color'
            ? { background: slide.background.color }
            : slide.background.type === 'image'
            ? { background: `url(${slide.background.url}) center/cover` }
            : {
                  background: `linear-gradient(${slide.background.angle ?? 0}deg, ${slide.background.colors.join(', ')})`,
              };

    return (
        <div
            style={{
                position: 'fixed',
                inset: 0,
                background: '#111',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
            }}
        >
            <div
                style={{
                    width: '90vw',
                    height: '80vh',
                    maxWidth: '1280px',
                    aspectRatio: '16/9',
                    position: 'relative',
                    ...backgroundStyle,
                }}
            >
                {slide.objects.map((obj) => {
                    if (obj.type === 'text') {
                        return (
                            <div
                                key={obj.id}
                                style={{
                                    position: 'absolute',
                                    left: obj.x,
                                    top: obj.y,
                                    width: obj.width,
                                    height: obj.height,
                                    fontFamily: obj.fontFamily,
                                    fontSize: obj.fontSize,
                                    color: obj.fontColor,
                                    overflow: 'hidden',
                                }}
                            >
                                {obj.content}
                            </div>
                        );
                    }
                    if (obj.type === 'image') {
                        return (
                            <img
                                key={obj.id}
                                src={obj.url}
                                alt=""
                                style={{
                                    position: 'absolute',
                                    left: obj.x,
                                    top: obj.y,
                                    width: obj.width,
                                    height: obj.height,
                                    objectFit: 'cover',
                                }}
                            />
                        );
                    }
                    return null;
                })}
            </div>

            <div
                style={{
                    position: 'absolute',
                    bottom: 20,
                    left: '50%',
                    transform: 'translateX(-50%)',
                    display: 'flex',
                    gap: 10,
                    alignItems: 'center',
                }}
            >
                <button onClick={goPrev} disabled={currentSlideIndex === 0}>
                    ◀ Назад
                </button>
                <span style={{ color: '#fff' }}>
                    {currentSlideIndex + 1} / {presentation.slides.length}
                </span>
                <button
                    onClick={goNext}
                    disabled={currentSlideIndex === presentation.slides.length - 1}
                >
                    Далее ▶
                </button>
                <button onClick={() => navigate('/')}>✕ Закрыть</button>
            </div>

            <div style={{ position: 'absolute', top: 20, left: 20, color: '#fff', fontSize: 14 }}>
                {presentation.name}
            </div>
        </div>
    );
}

export { ViewPage };