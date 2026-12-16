import { configureStore } from '@reduxjs/toolkit';
import presentationReducer from './slices/presentationSlice.js';
import viewReducer from './slices/viewSlice.js';
import uiReducer from './slices/uiSlice.js';
import serverReducer from './slices/serverSlice.js';

export const store = configureStore({
    reducer: {
        presentation: presentationReducer,
        view: viewReducer,
        ui: uiReducer,
        server: serverReducer,
    },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;