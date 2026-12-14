import { createSlice, type PayloadAction, type Draft, current } from '@reduxjs/toolkit';
import type { Presentation } from '../../types/presentation.js';
import type { TextObjectData, ImageObjectData } from '../../types/objects.js';
import { updatePresentationName as updateNameFn } from '../../functions/presentation.js';
import { 
    addSlide as addSlideFn, 
    removeSlides as removeSlidesFn, 
    moveSlide as moveSlideFn, 
    duplicateSlide as duplicateSlideFn,
    setSlideBackgroundColor as setBgColorFn,
    setSlideBackgroundImage as setBgImageFn,
    setSlideBackgroundGradient as setBgGradientFn,
    clearSlideBackground as clearBgFn
} from '../../functions/slide.js';
import { 
    addTextBox as addTextObjFn,
    addImageObject as addImageObjFn,
    removeObject as removeObjFn,
    moveObject as moveObjFn,
    resizeObject as resizeObjFn,
    updateTextBoxStyle as updateTextStyleFn
} from '../../functions/objects.js';

export interface PresentationState {
    presentation: Presentation | null;
    activeSlideId: string | null;
    selectedObjectIds: string[];
    isPreviewMode: boolean;
    past: Presentation[];
    future: Presentation[];
    canUndo: boolean;
    canRedo: boolean;
}

const initialState: PresentationState = {
    presentation: null,
    activeSlideId: null, /** отдельно вынести вью */
    selectedObjectIds: [], /** */
    isPreviewMode: false,
    past: [],
    future: [],
    canUndo: false,
    canRedo: false,
};

const saveToHistory = (state: Draft<PresentationState>) => {
    if (state.presentation) {
        state.past.push(current(state.presentation) as Presentation);
        state.future = [];
        state.canUndo = true;
        state.canRedo = false;
    }
};

const presentationSlice = createSlice({
    name: 'presentation',
    initialState,
    reducers: {
        setPresentation: (state, action: PayloadAction<Presentation>) => {
            state.presentation = action.payload;
            state.activeSlideId = action.payload.slides[0]?.id || null;
            state.selectedObjectIds = [];
            state.past = [];
            state.future = [];
            state.canUndo = false;
            state.canRedo = false;
        },
        setActiveSlide: (state, action: PayloadAction<string>) => {
            state.activeSlideId = action.payload;
            state.selectedObjectIds = [];
        },
        setPreviewMode: (state, action: PayloadAction<boolean>) => {
            state.isPreviewMode = action.payload;
        },
        
        undo: (state) => {
            if (state.past.length === 0 || !state.presentation) return;
            
            const previous = state.past[state.past.length - 1];
            state.past = state.past.slice(0, -1);
            
            state.future = [current(state.presentation) as Presentation, ...state.future];
            
            state.presentation = previous;
            state.canUndo = state.past.length > 0;
            state.canRedo = true;
        },

        redo: (state) => {
            if (state.future.length === 0 || !state.presentation) return;
            
            const next = state.future[0];
            state.future = state.future.slice(1);

            state.past = [...state.past, current(state.presentation) as Presentation];
            
            state.presentation = next;
            state.canUndo = true;
            state.canRedo = state.future.length > 0;
        },

        toggleSelectObject: (state, action: PayloadAction<string>) => {
            const index = state.selectedObjectIds.indexOf(action.payload);
            if (index === -1) state.selectedObjectIds.push(action.payload);
            else state.selectedObjectIds.splice(index, 1);
        },
        clearSelection: (state) => { state.selectedObjectIds = []; },
        setSelectedObjectIds: (state, action: PayloadAction<string[]>) => { state.selectedObjectIds = action.payload; },

        updatePresentationName: (state, action: PayloadAction<string>) => {
            if (state.presentation) {
                saveToHistory(state);
                state.presentation = updateNameFn(state.presentation, action.payload);
            }
        },
        addSlide: (state, action: PayloadAction<{ slideName?: string }>) => {
            if (state.presentation) {
                saveToHistory(state);
                state.presentation = addSlideFn(state.presentation, action.payload.slideName);
            }
        },
        removeSlides: (state, action: PayloadAction<{ slideIds: string[] }>) => {
            if (state.presentation) {
                saveToHistory(state);
                state.presentation = removeSlidesFn(state.presentation, action.payload.slideIds);
                if (state.activeSlideId && action.payload.slideIds.includes(state.activeSlideId)) {
                    state.activeSlideId = state.presentation.slides[0]?.id || null;
                }
            }
        },
        moveSlide: (state, action: PayloadAction<{ slideId: string; newIndex: number }>) => {
            if (state.presentation) {
                saveToHistory(state);
                state.presentation = moveSlideFn(state.presentation, action.payload.slideId, action.payload.newIndex);
            }
        },
        duplicateSlide: (state, action: PayloadAction<{ slideId: string }>) => {
            if (state.presentation) {
                saveToHistory(state);
                state.presentation = duplicateSlideFn(state.presentation, action.payload.slideId);
            }
        },
        setSlideBackgroundColor: (state, action: PayloadAction<{ slideId: string; color: string }>) => {
            if (!state.presentation) return;
            const slideIndex = state.presentation.slides.findIndex(s => s.id === action.payload.slideId);
            if (slideIndex !== -1) {
                saveToHistory(state);
                state.presentation.slides[slideIndex] = setBgColorFn(state.presentation.slides[slideIndex], action.payload.color);
            }
        },
        setSlideBackgroundImage: (state, action: PayloadAction<{ slideId: string; imageUrl: string }>) => {
            if (!state.presentation) return;
            const slideIndex = state.presentation.slides.findIndex(s => s.id === action.payload.slideId);
            if (slideIndex !== -1) {
                saveToHistory(state);
                state.presentation.slides[slideIndex] = setBgImageFn(state.presentation.slides[slideIndex], action.payload.imageUrl);
            }
        },
        setSlideBackgroundGradient: (state, action: PayloadAction<{ slideId: string; colors: string[]; angle?: number }>) => {
            if (!state.presentation) return;
            const slideIndex = state.presentation.slides.findIndex(s => s.id === action.payload.slideId);
            if (slideIndex !== -1) {
                saveToHistory(state);
                state.presentation.slides[slideIndex] = setBgGradientFn(state.presentation.slides[slideIndex], action.payload.colors, action.payload.angle);
            }
        },
        clearSlideBackground: (state, action: PayloadAction<{ slideId: string }>) => {
            if (!state.presentation) return;
            const slideIndex = state.presentation.slides.findIndex(s => s.id === action.payload.slideId);
            if (slideIndex !== -1) {
                saveToHistory(state);
                state.presentation.slides[slideIndex] = clearBgFn(state.presentation.slides[slideIndex]);
            }
        },
        addTextBox: (state, action: PayloadAction<{ slideId: string; data: TextObjectData }>) => {
            if (!state.presentation) return;
            const slideIndex = state.presentation.slides.findIndex(s => s.id === action.payload.slideId);
            if (slideIndex !== -1) {
                saveToHistory(state);
                state.presentation.slides[slideIndex] = addTextObjFn(state.presentation.slides[slideIndex], action.payload.data);
            }
        },
        addImageObject: (state, action: PayloadAction<{ slideId: string; data: ImageObjectData }>) => {
            if (!state.presentation) return;
            const slideIndex = state.presentation.slides.findIndex(s => s.id === action.payload.slideId);
            if (slideIndex !== -1) {
                saveToHistory(state);
                state.presentation.slides[slideIndex] = addImageObjFn(state.presentation.slides[slideIndex], action.payload.data);
            }
        },
        removeObject: (state, action: PayloadAction<{ slideId: string; objectId: string }>) => {
            if (!state.presentation) return;
            const slideIndex = state.presentation.slides.findIndex(s => s.id === action.payload.slideId);
            if (slideIndex !== -1) {
                saveToHistory(state);
                state.presentation.slides[slideIndex] = removeObjFn(state.presentation.slides[slideIndex], action.payload.objectId);
            }
        },
        moveObject: (state, action: PayloadAction<{ slideId: string; objectId: string; newX: number; newY: number }>) => {
            if (!state.presentation) return;
            const slideIndex = state.presentation.slides.findIndex(s => s.id === action.payload.slideId);
            if (slideIndex !== -1) {
                saveToHistory(state);
                state.presentation.slides[slideIndex] = moveObjFn(state.presentation.slides[slideIndex], action.payload.objectId, action.payload.newX, action.payload.newY);
            }
        },
        resizeObject: (state, action: PayloadAction<{ slideId: string; objectId: string; newWidth: number; newHeight: number }>) => {
            if (!state.presentation) return;
            const slideIndex = state.presentation.slides.findIndex(s => s.id === action.payload.slideId);
            if (slideIndex !== -1) {
                saveToHistory(state);
                state.presentation.slides[slideIndex] = resizeObjFn(state.presentation.slides[slideIndex], action.payload.objectId, action.payload.newWidth, action.payload.newHeight);
            }
        },
        updateTextBoxStyle: (state, action: PayloadAction<{ slideId: string; objectId: string; fontFamily: string; fontSize: number; fontColor: string }>) => {
            if (!state.presentation) return;
            const slideIndex = state.presentation.slides.findIndex(s => s.id === action.payload.slideId);
            if (slideIndex !== -1) {
                saveToHistory(state);
                state.presentation.slides[slideIndex] = updateTextStyleFn(
                    state.presentation.slides[slideIndex], action.payload.objectId, action.payload.fontFamily, action.payload.fontSize, action.payload.fontColor
                );
            }
        }
    },
});

export const {
    setPresentation, setActiveSlide, setPreviewMode, undo, redo,
    toggleSelectObject, clearSelection, setSelectedObjectIds,
    updatePresentationName, addSlide, removeSlides, moveSlide, duplicateSlide,
    setSlideBackgroundColor, setSlideBackgroundImage, setSlideBackgroundGradient, clearSlideBackground,
    addTextBox, addImageObject, removeObject, moveObject, resizeObject, updateTextBoxStyle
} = presentationSlice.actions;

export default presentationSlice.reducer;