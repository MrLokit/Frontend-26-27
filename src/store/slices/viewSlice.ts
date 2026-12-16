import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

export interface ViewState {
    activeSlideId: string | null;
    selectedObjectIds: string[];
    isPreviewMode: boolean;
    editingTextId: string | null;
}

const initialState: ViewState = {
    activeSlideId: null,
    selectedObjectIds: [],
    isPreviewMode: false,
    editingTextId: null,
};

const viewSlice = createSlice({
    name: 'view',
    initialState,
    reducers: {
        setActiveSlide: (state, action: PayloadAction<string>) => {
            state.activeSlideId = action.payload;
            state.selectedObjectIds = [];
            state.editingTextId = null;
        },
        toggleSelectObject: (state, action: PayloadAction<string>) => {
            const index = state.selectedObjectIds.indexOf(action.payload);
            if (index === -1) state.selectedObjectIds.push(action.payload);
            else state.selectedObjectIds.splice(index, 1);
        },
        clearSelection: (state) => {
            state.selectedObjectIds = [];
            state.editingTextId = null;
        },
        setSelectedObjectIds: (state, action: PayloadAction<string[]>) => {
            state.selectedObjectIds = action.payload;
        },
        setPreviewMode: (state, action: PayloadAction<boolean>) => {
            state.isPreviewMode = action.payload;
        },
        setEditingTextId: (state, action: PayloadAction<string | null>) => {
            state.editingTextId = action.payload;
        },
    },
});

export const {
    setActiveSlide,
    toggleSelectObject,
    clearSelection,
    setSelectedObjectIds,
    setPreviewMode,
    setEditingTextId,
} = viewSlice.actions;

export default viewSlice.reducer;