import {
    Navigate,
    Outlet,
    Link,
    useLocation
} from 'react-router-dom';

import { useSelector } from 'react-redux';

import {
    selectCurrentUser,
    selectAuthStatus
} from '../store/authSlice';

import {
    hasPermission
} from '../domain/permissions';


export default function ProtectedRoute({

    permission = null,

    children

}) {

    const user = useSelector(
        selectCurrentUser
    );

    const authStatus = useSelector(
        selectAuthStatus
    );

    const location = useLocation();


    /* ==========================================
       1. Session initialization
       ========================================== */

    if (
        authStatus === 'idle'
        || authStatus === 'loading'
    ) {

        return (

            <div
                className="portal-loading"
                role="status"
            >

                <div className="portal-spinner" />

                <p>Loading your workspace...</p>

            </div>
        );
    }


    /* ==========================================
       2. Authentication check
       ========================================== */

    if (
        authStatus !== 'authenticated'
        || !user
    ) {

        return (

            <Navigate

                to="/login"

                replace

                state={{
                    from: location
                }}

            />
        );
    }


    /* ==========================================
       3. Permission check
       ========================================== */

    if (
        permission !== null
        && !hasPermission(
            user.role,
            permission
        )
    ) {

        return (

            <section className="portal-access-denied">

                <span className="portal-error-code">
                    403
                </span>

                <h1>Access denied</h1>

                <p>
                    You do not have permission
                    to access this page.
                </p>

                <Link

                    to="/dashboard"

                    className="portal-button"

                >
                    Back to dashboard
                </Link>

            </section>
        );
    }


    /* ==========================================
       4. Render protected content
       ========================================== */

    return children ?? <Outlet />;
}