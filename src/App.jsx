import {
    useEffect,
    useRef
} from 'react';

import {
    Routes,
    Route,
    Navigate
} from 'react-router-dom';

import { useDispatch } from 'react-redux';

import {
    initializeSessionRequest
} from './store/authSlice';

import {
    PERMISSIONS
} from './domain/permissions';

import ProtectedRoute from './router/ProtectedRoute';

import DashboardLayout from './layouts/DashboardLayout';

import LoginPage from './pages/LoginPage';

import DashboardPage from './pages/DashboardPage';

import RequestsPage from './pages/RequestsPage';

import RequestDetailsPage from './pages/RequestDetailsPage';

import CreateRequestPage from './pages/CreateRequestPage';

import SpecialistsPage from './pages/SpecialistsPage';

import NotesPage from './pages/NotesPage';

import ProfilePage from './pages/ProfilePage';


export default function App() {

    const dispatch = useDispatch();

    const initialized = useRef(false);


    /* ==========================================
       1. Initialize user session
       ========================================== */

    useEffect(() => {

        if (initialized.current) {
            return;
        }

        initialized.current = true;

        dispatch(
            initializeSessionRequest()
        );

    }, [dispatch]);


    /* ==========================================
       2. Application routes
       ========================================== */

    return (

        <Routes>

            {/* Public routes */}

            <Route

                path="/login"

                element={<LoginPage />}

            />


            {/* Protected workspace */}

            <Route element={<ProtectedRoute />}>

                <Route element={<DashboardLayout />}>

                    {/* Dashboard */}

                    <Route

                        path="/dashboard"

                        element={

                            <ProtectedRoute
                                permission={PERMISSIONS.DASHBOARD_VIEW}
                            >

                                <DashboardPage />

                            </ProtectedRoute>
                        }

                    />


                    {/* Requests */}

                    <Route

                        path="/requests"

                        element={<RequestsPage />}

                    />


                    {/* Create request */}

                    <Route

                        path="/requests/new"

                        element={

                            <ProtectedRoute
                                permission={PERMISSIONS.REQUEST_CREATE}
                            >

                                <CreateRequestPage />

                            </ProtectedRoute>
                        }

                    />


                    {/* Request details */}

                    <Route

                        path="/requests/:requestId"

                        element={<RequestDetailsPage />}

                    />


                    {/* Specialists directory */}

                    <Route

                        path="/specialists"

                        element={

                            <ProtectedRoute
                                permission={PERMISSIONS.SPECIALISTS_VIEW}
                            >

                                <SpecialistsPage />

                            </ProtectedRoute>
                        }

                    />


                    {/* Personal notes */}

                    <Route

                        path="/notes"

                        element={

                            <ProtectedRoute
                                permission={PERMISSIONS.NOTES_MANAGE}
                            >

                                <NotesPage />

                            </ProtectedRoute>
                        }

                    />


                    {/* Profile */}

                    <Route

                        path="/profile"

                        element={

                            <ProtectedRoute
                                permission={PERMISSIONS.PROFILE_EDIT}
                            >

                                <ProfilePage />

                            </ProtectedRoute>
                        }

                    />

                </Route>

            </Route>


            {/* Default route */}

            <Route

                path="/"

                element={

                    <Navigate

                        to="/dashboard"

                        replace

                    />
                }

            />


            {/* Unknown routes */}

            <Route

                path="*"

                element={

                    <Navigate

                        to="/dashboard"

                        replace

                    />
                }

            />

        </Routes>
    );
}