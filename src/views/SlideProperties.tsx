// Информация о слайде
import { useState, useEffect, useRef, useCallback } from 'react';
import type { Slide, SlideObject } from '../index.js';
import { useAppDispatch } from '../store/hooks.js';
import { uploadSlideImage } from '../services/storage.js';
import { 
    addTextBox, 
    addImageObject, 
    updateTextBoxStyle,
    setSlideBackgroundColor,
    setSlideBackgroundImage,
    setSlideBackgroundGradient,
    clearSlideBackground
} from '../store/slices/presentationSlice.js';
import { Button } from './components/Button.js';
import styles from './SlideProperties.module.css';

interface SlidePropertiesProps {
    slide: Slide;
    selectedObject?: SlideObject | null;
}

function SlideProperties({ slide, selectedObject }: SlidePropertiesProps) {
    const dispatch = useAppDispatch();

    const [fontFamily, setFontFamily] = useState('Arial');
    const [fontSize, setFontSize] = useState(24);
    const [fontColor, setFontColor] = useState('#000000');
    const [localFontColor, setLocalFontColor] = useState<string | null>(null);

    const [gradColor1, setGradColor1] = useState('#ff9a9e');
    const [gradColor2, setGradColor2] = useState('#fecfef');
    const [gradAngle, setGradAngle] = useState(90);

    const [localBgColor, setLocalBgColor] = useState<string | null>(null);

    const textObject = selectedObject && selectedObject.type === 'text' ? selectedObject : null;

    const fileInputRef = useRef<HTMLInputElement>(null);
    const bgInputRef = useRef<HTMLInputElement>(null);

    const handleBgColorChange = (e: React.ChangeEvent<HTMLInputElement>) => setLocalBgColor(e.target.value);
    const handleBgColorCommit = () => {
        if (localBgColor) {
            dispatch(setSlideBackgroundColor({ slideId: slide.id, color: localBgColor }));
            setLocalBgColor(null);
        }
    };

    const handleBgFileChange = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        try {
            const url = await uploadSlideImage(file);

            dispatch(setSlideBackgroundImage({
                slideId: slide.id,
                imageUrl: url,
            }));
        } catch (err) {
            console.error('Ошибка загрузки фона:', err);
        }

        e.target.value = '';
    }, [slide.id, dispatch]);

    const handleGradientChange = () => {
        dispatch(setSlideBackgroundGradient({ 
            slideId: slide.id, 
            colors: [gradColor1, gradColor2], 
            angle: gradAngle 
        }));
    };

    const handleClearBg = () => dispatch(clearSlideBackground({ slideId: slide.id }));

    useEffect(() => {
        if (textObject) {
            setFontFamily(textObject.fontFamily);
            setFontSize(textObject.fontSize);
            setFontColor(textObject.fontColor);
            setLocalFontColor(null); 
        }
    }, [textObject?.id]);

    const applyStyle = (newFamily: string, newSize: number, newColor: string) => {
        if (!textObject) return;
        dispatch(updateTextBoxStyle({ 
            slideId: slide.id, 
            objectId: textObject.id, 
            fontFamily: newFamily, 
            fontSize: newSize, 
            fontColor: newColor 
        }));
    };

    const handleFileChange = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        try {
            const url = await uploadSlideImage(file);

            dispatch(addImageObject({
                slideId: slide.id,
                data: {
                    url,
                    x: 200,
                    y: 150,
                    width: 300,
                    height: 200,
                },
            }));
        } catch (err) {
            console.error('Ошибка загрузки изображения:', err);
        }

        e.target.value = '';
    }, [slide.id, dispatch]);

    const handleAddText = () => {
        const input = document.getElementById('new-text-input') as HTMLInputElement;
        const text = input ? input.value : '';
        if (!text.trim()) return alert('Введите текст!');

        dispatch(addTextBox({ 
            slideId: slide.id, 
            data: { content: text, x: 50, y: 50, width: 300, height: 40, fontFamily: 'Arial', fontSize: 24, fontColor: '#000000' } 
        }));
        input.value = '';
    };

    return (
        <div className={styles.properties}>
            <h3 className={styles.title}>Свойства слайда</h3>
            <div className={styles.field}><label>Фон:</label><span>{slide.background.type}</span></div>
            <div className={styles.field}><label>Объектов:</label><span>{slide.objects.length}</span></div>
            
            <hr className={styles.divider} />

            {textObject && (
                <div style={{ marginBottom: '16px', padding: '12px', background: '#f0f0f0', borderRadius: '8px' }}>
                    <h4 className={styles.subtitle}>Свойства текста</h4>
                    <div style={{ marginBottom: '8px' }}>
                        <label style={{ display: 'block', fontSize: '12px' }}>Шрифт:</label>
                        <select value={fontFamily} onChange={(e) => { setFontFamily(e.target.value); applyStyle(e.target.value, fontSize, fontColor); }} style={{ width: '100%', padding: '4px' }}>
                            <option value="Arial">Arial</option>
                            <option value="Times New Roman">Times New Roman</option>
                            <option value="Courier New">Courier New</option>
                            <option value="Georgia">Georgia</option>
                            <option value="Verdana">Verdana</option>
                        </select>
                    </div>
                    <div style={{ marginBottom: '8px', display: 'flex', gap: '4px', alignItems: 'center' }}>
                        <button className={styles.customInput} onClick={() => { const s = Math.max(8, fontSize - 2); setFontSize(s); applyStyle(fontFamily, s, fontColor); }}>-</button>
                        <input type="number" value={fontSize} onChange={(e) => { const val = Math.min(200, Math.max(8, Number(e.target.value))); setFontSize(val); applyStyle(fontFamily, val, fontColor); }} style={{ width: '60px', textAlign: 'center', padding: '4px' }} min="8" max="200" />
                        <button className={styles.customInput} onClick={() => { const s = Math.min(200, fontSize + 2); setFontSize(s); applyStyle(fontFamily, s, fontColor); }}>+</button>
                    </div>
                    <div>
                        <label style={{ display: 'block', fontSize: '12px' }}>Цвет:</label>
                        <input 
                            type="color" 
                            value={localFontColor ?? fontColor} 
                            onChange={(e) => setLocalFontColor(e.target.value)} 
                            onMouseUp={() => {
                                if (localFontColor) {
                                    setFontColor(localFontColor);
                                    applyStyle(fontFamily, fontSize, localFontColor);
                                    setLocalFontColor(null);
                                }
                            }}
                            onBlur={() => {
                                if (localFontColor) {
                                    setFontColor(localFontColor);
                                    applyStyle(fontFamily, fontSize, localFontColor);
                                    setLocalFontColor(null);
                                }
                            }}
                            style={{ width: '100%', height: '30px', padding: 0, border: 'none' }} 
                        />
                    </div>
                </div>
            )}

            {!selectedObject && (
                <div style={{ marginBottom: '16px', padding: '12px', background: '#f0f0f0', borderRadius: '8px' }}>
                    <h4 className={styles.subtitle}>Настройки фона</h4>
                    <div style={{ marginBottom: '8px' }}>
                        <label style={{ display: 'block', fontSize: '12px' }}>Цвет фона:</label>
                        <input type="color" value={localBgColor ?? (slide.background.type === 'color' ? slide.background.color : '#ffffff')} onChange={handleBgColorChange} onMouseUp={handleBgColorCommit} onBlur={handleBgColorCommit} style={{ width: '100%', height: '30px', padding: 0, border: 'none' }} />
                    </div>
                    <div style={{ marginBottom: '8px' }}>
                        <input type="file" accept="image/*" ref={bgInputRef} onChange={handleBgFileChange} style={{ display: 'none' }} />
                        <Button text="Добавить фон-картинку" onClick={() => bgInputRef.current?.click()} />
                    </div>
                     <div style={{ marginBottom: '16px', paddingTop: '8px', borderTop: '1px solid #ddd' }}>
                        <label style={{ display: 'block', fontSize: '12px', marginBottom: '4px' }}>Градиент:</label>
                        <div style={{ display: 'flex', gap: '8px', marginBottom: '8px' }}>
                            <div style={{ flex: 1 }}><label style={{ fontSize: '10px', color: '#666' }}>Цвет 1</label><input type="color" value={gradColor1} onChange={(e) => setGradColor1(e.target.value)} style={{ width: '100%', height: '25px', padding: 0, border: 'none' }} /></div>
                            <div style={{ flex: 1 }}><label style={{ fontSize: '10px', color: '#666' }}>Цвет 2</label><input type="color" value={gradColor2} onChange={(e) => setGradColor2(e.target.value)} style={{ width: '100%', height: '25px', padding: 0, border: 'none' }} /></div>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                            <label style={{ fontSize: '12px', flex: 1 }}>Угол: {gradAngle}°</label>
                            <input type="range" min="0" max="360" value={gradAngle} onChange={(e) => setGradAngle(Number(e.target.value))} style={{ flex: 2 }} />
                        </div>
                        <Button text="Применить градиент" onClick={handleGradientChange} />
                    </div>
                    <div><Button text="Убрать фон" onClick={handleClearBg} /></div>
                </div>
            )}

            <hr className={styles.divider} />
            <h4 className={styles.subtitle}>Добавить текст</h4>
            <div className={styles.addObjectForm}>
                <input id="new-text-input" className={styles.customInput} placeholder="Введите текст..." />
                <Button text="+ Добавить" onClick={handleAddText} />
            </div>
            <h4 className={styles.subtitle} style={{ marginTop: '16px' }}>Добавить картинку</h4>
            <div className={styles.addObjectForm}>
                <input type="file" accept="image/*" ref={fileInputRef} onChange={handleFileChange} style={{ display: 'none' }} />
                <Button text="Выбрать файл..." onClick={() => fileInputRef.current?.click()} />
            </div>
        </div>
    );
}

export { SlideProperties };