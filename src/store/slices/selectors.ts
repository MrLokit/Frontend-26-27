import type { RootState } from '../index.js';
import type { Slide, SlideObject } from '../../index.js';

export const getPresentation = (state: RootState) => state.presentation.presentation;
export const getCanUndo = (state: RootState) => state.presentation.canUndo;
export const getCanRedo = (state: RootState) => state.presentation.canRedo;

export const getActiveSlideId = (state: RootState) => state.view.activeSlideId;
export const getSelectedObjectIds = (state: RootState) => state.view.selectedObjectIds;
export const getIsPreviewMode = (state: RootState) => state.view.isPreviewMode;

export const getActiveSlide = (state: RootState): Slide | null => {
    const presentation = state.presentation.presentation;
    const activeSlideId = state.view.activeSlideId;
    if (!presentation || !activeSlideId) return null;
    return presentation.slides.find(s => s.id === activeSlideId) || null;
};

export const getSelectedObjects = (state: RootState): SlideObject[] => {
    const slide = getActiveSlide(state);
    const selectedIds = state.view.selectedObjectIds;
    if (!slide) return [];
    return slide.objects.filter(obj => selectedIds.includes(obj.id));
};

export const getToasts = (state: RootState) => state.ui.toasts;

export const getServerItems = (state: RootState) => state.server.items;
export const getServerStatus = (state: RootState) => state.server.status;
export const getServerError = (state: RootState) => state.server.error;

export const getEditingTextId = (state: RootState) => state.view.editingTextId;