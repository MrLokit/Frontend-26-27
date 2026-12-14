import type { RootState } from '../index.js';
import type { Slide, SlideObject } from '../../index.js';

export const getPresentation = (state: RootState) => state.presentation.presentation;

export const getActiveSlide = (state: RootState): Slide | null => {
    const presentation = state.presentation.presentation;
    const activeSlideId = state.presentation.activeSlideId;
    if (!presentation || !activeSlideId) return null;
    return presentation.slides.find(s => s.id === activeSlideId) || null;
};

export const getSelectedObjects = (state: RootState): SlideObject[] => {
    const slide = getActiveSlide(state);
    const selectedIds = state.presentation.selectedObjectIds;
    if (!slide) return [];
    return slide.objects.filter(obj => selectedIds.includes(obj.id));
};

export const getCanUndo = (state: RootState) => state.presentation.canUndo;
export const getCanRedo = (state: RootState) => state.presentation.canRedo;
export const getIsPreviewMode = (state: RootState) => state.presentation.isPreviewMode;

export const getActiveSlideId = (state: RootState) => state.presentation.activeSlideId;
export const getSelectedObjectIds = (state: RootState) => state.presentation.selectedObjectIds;