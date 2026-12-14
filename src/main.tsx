import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import { store } from './store/index.js';
import { setPresentation } from './store/slices/presentationSlice.js';
import { createTestPresentation } from './data.js';
import { App } from './views/App.js';

const initialData = createTestPresentation();
store.dispatch(setPresentation(initialData));

const rootElement = document.getElementById('root');
if (!rootElement) throw new Error('Root element not found');
const root = createRoot(rootElement);

root.render(
    <Provider store={store}>
        <App />
    </Provider>
);