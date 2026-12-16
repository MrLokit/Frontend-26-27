import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import type { Presentation } from '../../schemas/presentation.js';
import {
    getPresentations,
    getPresentation,
    savePresentation,
    deletePresentation,
} from '../../services/presentation.js';

export const fetchPresentations = createAsyncThunk<Presentation[], void>(
    'server/fetchPresentations',
    async () => await getPresentations()
);

export const fetchPresentation = createAsyncThunk<Presentation, string>(
    'server/fetchPresentation',
    async (id: string) => await getPresentation(id)
);

export const savePresentationAsync = createAsyncThunk<Presentation, Presentation>(
    'server/savePresentation',
    async (presentation: Presentation) => await savePresentation(presentation)
);

export const removePresentationAsync = createAsyncThunk<string, string>(
    'server/removePresentation',
    async (id: string) => {
        await deletePresentation(id);
        return id;
    }
);

export interface ServerState {
    status: 'idle' | 'loading' | 'saving' | 'error';
    error: string | null;
    items: Presentation[];
}

const initialState: ServerState = {
    status: 'idle',
    error: null,
    items: [],
};

const serverSlice = createSlice({
    name: 'server',
    initialState,
    reducers: {
        clearServerError: (state) => {
            state.error = null;
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(fetchPresentations.pending, (state) => {
                state.status = 'loading';
                state.error = null;
            })
            .addCase(fetchPresentations.fulfilled, (state, action) => {
                state.status = 'idle';
                state.items = action.payload;
            })
            .addCase(fetchPresentations.rejected, (state, action) => {
                state.status = 'error';
                state.error = action.error.message ?? 'Ошибка загрузки списка';
            })

            .addCase(fetchPresentation.pending, (state) => {
                state.status = 'loading';
                state.error = null;
            })
            .addCase(fetchPresentation.fulfilled, (state) => {
                state.status = 'idle';
            })
            .addCase(fetchPresentation.rejected, (state, action) => {
                state.status = 'error';
                state.error = action.error.message ?? 'Ошибка загрузки презентации';
            })

            .addCase(savePresentationAsync.pending, (state) => {
                state.status = 'saving';
                state.error = null;
            })
            .addCase(savePresentationAsync.fulfilled, (state) => {
                state.status = 'idle';
            })
            .addCase(savePresentationAsync.rejected, (state, action) => {
                state.status = 'error';
                state.error = action.error.message ?? 'Ошибка сохранения';
            })

            .addCase(removePresentationAsync.pending, (state) => {
                state.status = 'loading';
                state.error = null;
            })
            .addCase(removePresentationAsync.fulfilled, (state, action) => {
                state.status = 'idle';
                state.items = state.items.filter((p) => p.id !== action.payload);
            })
            .addCase(removePresentationAsync.rejected, (state, action) => {
                state.status = 'error';
                state.error = action.error.message ?? 'Ошибка удаления';
            });
    },
});

export const { clearServerError } = serverSlice.actions;
export default serverSlice.reducer;