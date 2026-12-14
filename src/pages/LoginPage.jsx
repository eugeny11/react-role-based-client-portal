import { useEffect } from 'react';

import {
    Navigate,
    useLocation
} from 'react-router-dom';

import {
    useDispatch,
    useSelector
} from 'react-redux';

import {
    ROLES,
    getRoleLabel
} from '../domain/roles';

import {
    signInRequest,
    loadDemoUsersRequest,

    selectAuthStatus,
    selectAuthError,
    selectIsAuthenticated,

    selectDemoUsers,
    selectDemoUsersStatus,
    selectDemoUsersError

} from '../store/authSlice';


/* ==========================================
   1. Role descriptions
   ========================================== */

const ROLE_DESCRIPTIONS = {

    [ROLES.CLIENT]:

        'Create consultation requests and confirm specialist matching.',

    [ROLES.SPECIALIST]:

        'Review assigned requests and accept or reject assignments.',

    [ROLES.COORDINATOR]:

        'Manage requests, review applications and assign specialists.'
};


/* ==========================================
   2. Login page
   ========================================== */

export default function LoginPage() {

    const dispatch = useDispatch();

    const location = useLocation();

    const authStatus = useSelector(
        selectAuthStatus
    );

    const authError = useSelector(
        selectAuthError
    );

    const isAuthenticated = useSelector(
        selectIsAuthenticated
    );

    const demoUsers = useSelector(
        selectDemoUsers
    );

    const usersStatus = useSelector(
        selectDemoUsersStatus
    );

    const usersError = useSelector(
        selectDemoUsersError
    );


    const isSigningIn =
        authStatus === 'loading';

    const isSessionPending =
        authStatus === 'idle'
        || isSigningIn;


    /* ==========================================
       3. Load demonstration users
       ========================================== */

    useEffect(() => {

        if (
            !isAuthenticated
            && usersStatus === 'idle'
        ) {

            dispatch(
                loadDemoUsersRequest()
            );
        }

    }, [
        dispatch,
        isAuthenticated,
        usersStatus
    ]);


    /* ==========================================
       4. Authenticated user redirect
       ========================================== */

    if (isAuthenticated) {

        const from = location.state?.from;

        const destination =
            typeof from?.pathname === 'string'
            && from.pathname.startsWith('/')
            && !from.pathname.startsWith('//')
            && from.pathname !== '/login'

                ? {
                    pathname: from.pathname,
                    search: from.search ?? '',
                    hash: from.hash ?? ''
                }

                : '/dashboard';

        return (

            <Navigate

                to={destination}

                replace

            />
        );
    }


    /* ==========================================
       5. Event handlers
       ========================================== */

    function handleSignIn(userId) {

        if (isSessionPending) {
            return;
        }

        dispatch(
            signInRequest(userId)
        );
    }


    function handleRetry() {

        dispatch(
            loadDemoUsersRequest()
        );
    }


    /* ==========================================
       6. Page interface
       ========================================== */

    return (

        <main className="portal-login">

            <section className="portal-login-intro">

                <span className="portal-login-brand">

                    Nemeton Web Portals

                </span>

                <span className="portal-login-kicker">

                    ENGINEERING DEMO / 06

                </span>

                <h1>

                    Role-Based Client Portal

                </h1>

                <p className="portal-login-description">

                    A multi-role workspace for managing
                    consultation requests, specialist matching
                    and collaborative workflows.

                </p>

                <div className="portal-login-technologies">

                    <span>React</span>

                    <span>Redux Toolkit</span>

                    <span>Redux Saga</span>

                    <span>React Router</span>

                    <span>RBAC</span>

                </div>

                <div className="portal-login-disclaimer">

                    This application uses fictional users
                    and a simulated API. No real authentication
                    or medical data is involved.

                </div>

            </section>


            <section className="portal-login-panel">

                <header className="portal-login-header">

                    <h2>Choose your workspace</h2>

                    <p>

                        Select a demonstration account
                        to explore its features and permissions.

                    </p>

                </header>


                {authError && (

                    <div
                        className="portal-alert portal-alert-error"
                        role="alert"
                    >

                        {authError}

                    </div>
                )}


                {usersStatus === 'loading' && (

                    <div
                        className="portal-loading"
                        role="status"
                    >

                        <div className="portal-spinner" />

                        <p>Loading demonstration accounts...</p>

                    </div>
                )}


                {usersStatus === 'error' && (

                    <div
                        className="portal-alert portal-alert-error"
                        role="alert"
                    >

                        <p>{usersError}</p>

                        <button
                            type="button"
                            className="portal-button"
                            onClick={handleRetry}
                        >

                            Try again

                        </button>

                    </div>
                )}


                {usersStatus === 'success' && (

                    <div className="portal-login-groups">

                        {Object.values(ROLES).map(role => {

                            const users = demoUsers.filter(

                                user => user.role === role
                            );

                            if (users.length === 0) {
                                return null;
                            }

                            return (

                                <section

                                    key={role}

                                    className="portal-login-group"

                                >

                                    <h3>

                                        {getRoleLabel(role)}

                                    </h3>

                                    <p>

                                        {ROLE_DESCRIPTIONS[role]}

                                    </p>


                                    <div className="portal-login-accounts">

                                        {users.map(user => (

                                            <button

                                                key={user.id}

                                                type="button"

                                                className="portal-account-button"

                                                disabled={isSessionPending}

                                                onClick={() =>
                                                    handleSignIn(user.id)
                                                }

                                            >

                                                <span className="portal-account-avatar">

                                                    {user.initials}

                                                </span>


                                                <span className="portal-account-info">

                                                    <strong>

                                                        {user.firstName} {user.lastName}

                                                    </strong>

                                                    <small>

                                                        {user.specialization
                                                            ?? getRoleLabel(user.role)}

                                                    </small>

                                                </span>


                                                <span
                                                    className="portal-account-arrow"
                                                    aria-hidden="true"
                                                >

                                                    &rarr;

                                                </span>

                                            </button>
                                        ))}

                                    </div>

                                </section>
                            );
                        })}

                    </div>
                )}


                {isSessionPending && (

                    <div
                        className="portal-login-progress"
                        role="status"
                    >

                        <div className="portal-spinner" />

                        <span>Preparing your workspace...</span>

                    </div>
                )}


                <footer className="portal-login-footer">

                    No registration or password required.

                </footer>

            </section>

        </main>
    );
}