import type { Slide } from '../../schemas/presentation.js';

interface SlideThumbnailProps {
    slide: Slide;
}

const SCALE = 0.2;

function SlideThumbnail({ slide }: SlideThumbnailProps) {
    const bgStyle: React.CSSProperties = {
        width: '100%',
        height: '100%',
        background:
            slide.background.type === 'none'
                ? '#ffffff'
                : slide.background.type === 'color'
                ? slide.background.color
                : slide.background.type === 'image'
                ? `url(${slide.background.url}) center/cover no-repeat`
                : `linear-gradient(${slide.background.angle ?? 0}deg, ${slide.background.colors.join(', ')})`,
    };

    return (
        <div
            style={{
                width: 160,
                height: 90,
                border: '1px solid #ddd',
                borderRadius: 4,
                overflow: 'hidden',
                position: 'relative',
                background: '#f5f5f5',
                flexShrink: 0,
            }}
        >
            <div style={{ ...bgStyle, position: 'absolute', inset: 0 }}>
                {slide.objects.map((obj) => {
                    if (obj.type === 'text') {
                        return (
                            <div
                                key={obj.id}
                                style={{
                                    position: 'absolute',
                                    left: obj.x * SCALE,
                                    top: obj.y * SCALE,
                                    width: obj.width * SCALE,
                                    height: obj.height * SCALE,
                                    fontFamily: obj.fontFamily,
                                    fontSize: Math.max(3, obj.fontSize * SCALE),
                                    color: obj.fontColor,
                                    overflow: 'hidden',
                                    whiteSpace: 'nowrap',
                                    textOverflow: 'ellipsis',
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
                                    left: obj.x * SCALE,
                                    top: obj.y * SCALE,
                                    width: obj.width * SCALE,
                                    height: obj.height * SCALE,
                                    objectFit: 'cover',
                                }}
                            />
                        );
                    }

                    return null;
                })}
            </div>
        </div>
    );
}

export { SlideThumbnail };