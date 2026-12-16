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
    clearSlideBackground as clearBgFn,
} from '../../functions/slide.js';
import {
    addTextBox as addTextObjFn,
    addImageObject as addImageObjFn,
    removeObject as removeObjFn,
    moveObject as moveObjFn,
    resizeObject as resizeObjFn,
    updateTextBoxStyle as updateTextStyleFn,
} from '../../functions/objects.js';

export interface PresentationState {
    presentation: Presentation | null;
    past: Presentation[];
    future: Presentation[];
    canUndo: boolean;
    canRedo: boolean;
}

const initialState: PresentationState = {
    presentation: null,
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
            state.past = [];
            state.future = [];
            state.canUndo = false;
            state.canRedo = false;
        },

        resetPresentation: (state) => {
            state.presentation = null;
            state.past = [];
            state.future = [];
            state.canUndo = false;
            state.canRedo = false;
        },

        syncPresentationId: (state, action: PayloadAction<string>) => {
            if (state.presentation) {
                state.presentation.id = action.payload;
            }
        },

        clearHistory: (state) => {
            state.past = [];
            state.future = [];
            state.canUndo = false;
            state.canRedo = false;
        },

        pushHistory: (state, action: PayloadAction<Presentation>) => {
            if (!state.presentation) return;

            const currentJson = JSON.stringify(state.presentation);
            const lastPast = state.past[state.past.length - 1];
            const lastPastJson = lastPast ? JSON.stringify(lastPast) : '';

            if (currentJson === lastPastJson) return;

            state.past.push(current(state.presentation) as Presentation);
            state.future = [];
            state.canUndo = true;
            state.canRedo = false;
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
            }
        },

        moveSlide: (state, action: PayloadAction<{ slideId: string; newIndex: number }>) => {
            if (state.presentation) {
                saveToHistory(state);
                state.presentation = moveSlideFn(
                    state.presentation,
                    action.payload.slideId,
                    action.payload.newIndex
                );
            }
        },

        duplicateSlide: (state, action: PayloadAction<{ slideId: string }>) => {
            if (state.presentation) {
                saveToHistory(state);
                state.presentation = duplicateSlideFn(state.presentation, action.payload.slideId);
            }
        },

        setSlideBackgroundColor: (
            state,
            action: PayloadAction<{ slideId: string; color: string }>
        ) => {
            if (!state.presentation) return;
            const slideIndex = state.presentation.slides.findIndex(
                (s) => s.id === action.payload.slideId
            );
            if (slideIndex !== -1) {
                saveToHistory(state);
                state.presentation.slides[slideIndex] = setBgColorFn(
                    state.presentation.slides[slideIndex],
                    action.payload.color
                );
            }
        },

        setSlideBackgroundImage: (
            state,
            action: PayloadAction<{ slideId: string; imageUrl: string }>
        ) => {
            if (!state.presentation) return;
            const slideIndex = state.presentation.slides.findIndex(
                (s) => s.id === action.payload.slideId
            );
            if (slideIndex !== -1) {
                saveToHistory(state);
                state.presentation.slides[slideIndex] = setBgImageFn(
                    state.presentation.slides[slideIndex],
                    action.payload.imageUrl
                );
            }
        },

        setSlideBackgroundGradient: (
            state,
            action: PayloadAction<{ slideId: string; colors: string[]; angle?: number }>
        ) => {
            if (!state.presentation) return;
            const slideIndex = state.presentation.slides.findIndex(
                (s) => s.id === action.payload.slideId
            );
            if (slideIndex !== -1) {
                saveToHistory(state);
                state.presentation.slides[slideIndex] = setBgGradientFn(
                    state.presentation.slides[slideIndex],
                    action.payload.colors,
                    action.payload.angle
                );
            }
        },

        clearSlideBackground: (state, action: PayloadAction<{ slideId: string }>) => {
            if (!state.presentation) return;
            const slideIndex = state.presentation.slides.findIndex(
                (s) => s.id === action.payload.slideId
            );
            if (slideIndex !== -1) {
                saveToHistory(state);
                state.presentation.slides[slideIndex] = clearBgFn(
                    state.presentation.slides[slideIndex]
                );
            }
        },

        addTextBox: (
            state,
            action: PayloadAction<{ slideId: string; data: TextObjectData }>
        ) => {
            if (!state.presentation) return;
            const slideIndex = state.presentation.slides.findIndex(
                (s) => s.id === action.payload.slideId
            );
            if (slideIndex !== -1) {
                saveToHistory(state);
                state.presentation.slides[slideIndex] = addTextObjFn(
                    state.presentation.slides[slideIndex],
                    action.payload.data
                );
            }
        },

        addImageObject: (
            state,
            action: PayloadAction<{ slideId: string; data: ImageObjectData }>
        ) => {
            if (!state.presentation) return;
            const slideIndex = state.presentation.slides.findIndex(
                (s) => s.id === action.payload.slideId
            );
            if (slideIndex !== -1) {
                saveToHistory(state);
                state.presentation.slides[slideIndex] = addImageObjFn(
                    state.presentation.slides[slideIndex],
                    action.payload.data
                );
            }
        },

        removeObject: (
            state,
            action: PayloadAction<{ slideId: string; objectId: string }>
        ) => {
            if (!state.presentation) return;
            const slideIndex = state.presentation.slides.findIndex(
                (s) => s.id === action.payload.slideId
            );
            if (slideIndex !== -1) {
                saveToHistory(state);
                state.presentation.slides[slideIndex] = removeObjFn(
                    state.presentation.slides[slideIndex],
                    action.payload.objectId
                );
            }
        },

        removeObjects: (
            state,
            action: PayloadAction<{ slideId: string; objectIds: string[] }>
        ) => {
            if (!state.presentation) return;
            const slideIndex = state.presentation.slides.findIndex(
                (s) => s.id === action.payload.slideId
            );
            if (slideIndex !== -1) {
                saveToHistory(state);
                let slide = state.presentation.slides[slideIndex];
                action.payload.objectIds.forEach((id) => {
                    slide = removeObjFn(slide, id);
                });
                state.presentation.slides[slideIndex] = slide;
            }
        },

        moveObject: (
            state,
            action: PayloadAction<{
                slideId: string;
                objectId: string;
                newX: number;
                newY: number;
            }>
        ) => {
            if (!state.presentation) return;
            const slideIndex = state.presentation.slides.findIndex(
                (s) => s.id === action.payload.slideId
            );
            if (slideIndex !== -1) {
                saveToHistory(state);
                state.presentation.slides[slideIndex] = moveObjFn(
                    state.presentation.slides[slideIndex],
                    action.payload.objectId,
                    action.payload.newX,
                    action.payload.newY
                );
            }
        },

        moveObjects: (
            state,
            action: PayloadAction<{
                slideId: string;
                moves: Array<{ objectId: string; newX: number; newY: number }>;
            }>
        ) => {
            if (!state.presentation) return;
            const slideIndex = state.presentation.slides.findIndex(
                (s) => s.id === action.payload.slideId
            );
            if (slideIndex !== -1) {
                saveToHistory(state);
                let slide = state.presentation.slides[slideIndex];
                action.payload.moves.forEach((move) => {
                    slide = moveObjFn(slide, move.objectId, move.newX, move.newY);
                });
                state.presentation.slides[slideIndex] = slide;
            }
        },

        resizeObject: (
            state,
            action: PayloadAction<{
                slideId: string;
                objectId: string;
                newWidth: number;
                newHeight: number;
            }>
        ) => {
            if (!state.presentation) return;
            const slideIndex = state.presentation.slides.findIndex(
                (s) => s.id === action.payload.slideId
            );
            if (slideIndex !== -1) {
                saveToHistory(state);
                state.presentation.slides[slideIndex] = resizeObjFn(
                    state.presentation.slides[slideIndex],
                    action.payload.objectId,
                    action.payload.newWidth,
                    action.payload.newHeight
                );
            }
        },

        updateTextBoxStyle: (
            state,
            action: PayloadAction<{
                slideId: string;
                objectId: string;
                fontFamily: string;
                fontSize: number;
                fontColor: string;
            }>
        ) => {
            if (!state.presentation) return;
            const slideIndex = state.presentation.slides.findIndex(
                (s) => s.id === action.payload.slideId
            );
            if (slideIndex !== -1) {
                saveToHistory(state);
                state.presentation.slides[slideIndex] = updateTextStyleFn(
                    state.presentation.slides[slideIndex],
                    action.payload.objectId,
                    action.payload.fontFamily,
                    action.payload.fontSize,
                    action.payload.fontColor
                );
            }
        },
        updateTextBoxContent: (
            state,
            action: PayloadAction<{ slideId: string; objectId: string; content: string }>
        ) => {
            if (!state.presentation) return;

            const slide = state.presentation.slides.find((s) => s.id === action.payload.slideId);
            if (!slide) return;

            const obj = slide.objects.find((o) => o.id === action.payload.objectId);
            if (!obj || obj.type !== 'text') return;

            saveToHistory(state);
            obj.content = action.payload.content;
        },
    },
});

export const {
    setPresentation,
    resetPresentation,
    syncPresentationId,
    clearHistory,
    pushHistory,
    undo,
    redo,
    updatePresentationName,
    addSlide,
    removeSlides,
    moveSlide,
    duplicateSlide,
    setSlideBackgroundColor,
    setSlideBackgroundImage,
    setSlideBackgroundGradient,
    clearSlideBackground,
    addTextBox,
    addImageObject,
    removeObject,
    removeObjects,
    moveObject,
    moveObjects,
    resizeObject,
    updateTextBoxStyle,
    updateTextBoxContent,
} = presentationSlice.actions;

export default presentationSlice.reducer;