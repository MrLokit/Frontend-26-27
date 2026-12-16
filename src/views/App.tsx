import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { LoginPage } from '../pages/LoginPage.js';
import { RegisterPage } from '../pages/RegisterPage.js';
import { PresentationsPage } from '../pages/PresentationsPage.js';
import { EditorPage } from '../pages/EditorPage.js';
import { ViewPage } from '../pages/ViewPage.js';
import { ProtectedRoute } from './components/ProtectedRoute.js';
import { ToastContainer } from './components/ToastContainer.js';

function App() {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />
                <Route
                    path="/"
                    element={
                        <ProtectedRoute>
                            <PresentationsPage />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/editor/:id?"
                    element={
                        <ProtectedRoute>
                            <EditorPage />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/view/:id"
                    element={
                        <ProtectedRoute>
                            <ViewPage />
                        </ProtectedRoute>
                    }
                />
                <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
            <ToastContainer />
        </BrowserRouter>
    );
}

export { App };