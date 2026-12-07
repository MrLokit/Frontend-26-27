import type { Presentation } from './index.js';

let currentPresentation: Presentation | null = null;
let past: Presentation[] = [];
let future: Presentation[] = [];
let activeSlideId: string | null = null;
let isPreviewMode = false;
let previewSlideIndex = 0;
let editorChangeHandlers: (() => void)[] = [];

type Modifier<P = any> = (model: Presentation, params: P) => Presentation;

function setInitialState(presentation: Presentation): void {
    currentPresentation = presentation;
    past = [];
    future = [];
    if (presentation.slides.length > 0) {
        activeSlideId = presentation.slides[0].id;
    }
}

function getState(): Presentation | null { return currentPresentation; }
function triggerChange(): void { editorChangeHandlers.forEach(h => h()); }

function saveToHistory(): void {
    if (!currentPresentation) return;
    past.push(currentPresentation);
    future = [];
}

function dispatch(modifier: Modifier, params: any = null): void {
    if (!currentPresentation) return;
    saveToHistory();
    currentPresentation = modifier(currentPresentation, params);
    triggerChange();
}

function dispatchToSlide(slideId: string, modifier: any, params: any = null): void {
    if (!currentPresentation) return;
    saveToHistory();
    const newSlides = currentPresentation.slides.map(slide => {
        if (slide.id === slideId) return modifier(slide, params);
        return slide;
    });
    currentPresentation = { ...currentPresentation, slides: newSlides };
    triggerChange();
}

function undo(): void {
    if (past.length === 0 || !currentPresentation) return;
    future.unshift(currentPresentation);
    currentPresentation = past.pop()!;
    triggerChange();
}

function redo(): void {
    if (future.length === 0 || !currentPresentation) return;
    past.push(currentPresentation);
    currentPresentation = future.shift()!;
    triggerChange();
}

function getCanUndo(): boolean { return past.length > 0; }
function getCanRedo(): boolean { return future.length > 0; }

function addEditorChangeHandler(handler: () => void): () => void {
    editorChangeHandlers.push(handler);
    return () => { editorChangeHandlers = editorChangeHandlers.filter(h => h !== handler); };
}

function setPreviewMode(mode: boolean): void {
    isPreviewMode = mode;
    if (mode) previewSlideIndex = 0;
    triggerChange();
}

function getPreviewMode(): boolean { return isPreviewMode; }
function setPreviewSlideIndex(index: number): void { previewSlideIndex = index; triggerChange(); }
function getPreviewSlideIndex(): number { return previewSlideIndex; }
function setActiveSlideId(id: string): void { activeSlideId = id; triggerChange(); }
function getActiveSlideId(): string | null { return activeSlideId; }

export {
    setInitialState, getState, dispatch, dispatchToSlide,
    undo, redo, getCanUndo, getCanRedo, addEditorChangeHandler,
    setPreviewMode, getPreviewMode, setPreviewSlideIndex, getPreviewSlideIndex,
    setActiveSlideId, getActiveSlideId
};