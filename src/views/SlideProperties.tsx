// Информация о слайде
import type { Slide } from '../index.js';
import { dispatchToSlide } from '../editor.js';
import { addTextBox, addImageObject, moveObject } from '../functions/objects.js';
import { Button } from './components/Button.js';
import styles from './SlideProperties.module.css';

interface SlidePropertiesProps {
    slide: Slide;
}

function SlideProperties({ slide }: SlidePropertiesProps) {
    const handleMoveObject = () => {
        const lastObject = slide.objects[slide.objects.length - 1];
        if (!lastObject) return alert('Сначала добавьте объект!');

        const xInput = document.getElementById('move-x') as HTMLInputElement;
        const yInput = document.getElementById('move-y') as HTMLInputElement;

        const newX = Number(xInput.value);
        const newY = Number(yInput.value);

        dispatchToSlide(slide.id, (s, p) => moveObject(s, p.objectId, p.newX, p.newY), {
            objectId: lastObject.id,
            newX: newX,
            newY: newY
        });
    };

    const handleAddText = () => {
        const input = document.getElementById('new-text-input') as HTMLInputElement;
        const text = input ? input.value : '';

        if (!text.trim()) return alert('Введите текст!');

        dispatchToSlide(slide.id, addTextBox, {
            content: text,
            x: 50,
            y: 50,
            width: 300,
            height: 40,
            fontFamily: 'Arial',
            fontSize: 24,
            fontColor: '#000000',
        });

        input.value = '';
    };

    // Этот обработчик вызывается, как только пользователь выбрал файл
    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        // Создаем объект FileReader для чтения файла
        const reader = new FileReader();

        // Когда файл прочитается...
        reader.onload = (event) => {
            const base64String = event.target?.result as string;

            // ...добавляем его на слайд как картинку!
            dispatchToSlide(slide.id, addImageObject, {
                url: base64String,
                x: 50,
                y: 50,
                width: 200,
                height: 200,
            });
        };

        // Читаем файл как Data URL (Base64)
        reader.readAsDataURL(file);
        
        // Очищаем инпут, чтобы можно было выбрать эту же картинку снова
        e.target.value = ''; 
    };

    return (
        <div className={styles.properties}>
            <h3 className={styles.title}>Свойства слайда</h3>
            
            <div className={styles.field}>
                <label>Фон:</label>
                <span>{slide.background.type}</span>
            </div>
            <div className={styles.field}>
                <label>Объектов:</label>
                <span>{slide.objects.length}</span>
            </div>
            
            <hr className={styles.divider} />

            <h4 className={styles.subtitle}>Добавить текст</h4>
            <div className={styles.addObjectForm}>
                <input 
                    id="new-text-input"
                    className={styles.customInput} 
                    placeholder="Введите текст..." 
                />
                <Button text="+ Добавить" onClick={handleAddText} />
            </div>

            <h4 className={styles.subtitle} style={{ marginTop: '16px' }}>Добавить картинку</h4>
            <div className={styles.addObjectForm}>
                <input 
                    id="new-image-input"
                    type="file" 
                    accept="image/*" 
                    onChange={handleFileChange}
                    className={styles.customInput} 
                />
            </div>
            
            <hr className={styles.divider} />

            <h4 className={styles.subtitle}>Переместить последний объект</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <div style={{ display: 'flex', gap: '8px' }}>
                    <input id="move-x" type="number" placeholder="X" className={styles.customInput} style={{ flex: 1, minWidth: 0 }} />
                    <input id="move-y" type="number" placeholder="Y" className={styles.customInput} style={{ flex: 1, minWidth: 0 }} />
                </div>
                <Button text="Переместить" onClick={handleMoveObject} className={styles.fullWidth} />
            </div>
        </div>
    );
}

export { SlideProperties };