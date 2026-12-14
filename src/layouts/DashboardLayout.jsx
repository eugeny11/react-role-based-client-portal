import {
    NavLink,
    Outlet
} from 'react-router-dom';

import {
    useDispatch,
    useSelector
} from 'react-redux';

import { getRoleLabel } from '../domain/roles';

import {
    PERMISSIONS,
    hasAnyPermission
} from '../domain/permissions';

import {
    selectCurrentUser,
    signOutRequest,
    resetDemoRequest
} from '../store/authSlice';


/* ==========================================
   1. Navigation configuration
   ========================================== */

const NAVIGATION_ITEMS = [

    {
        path: '/dashboard',

        label: 'Overview',

        icon: '▦',

        permissions: [
            PERMISSIONS.DASHBOARD_VIEW
        ]
    },

    {
        path: '/requests',

        label: 'Requests',

        icon: '▤',

        permissions: [

            PERMISSIONS.REQUEST_VIEW_OWN,

            PERMISSIONS.REQUEST_VIEW_ASSIGNED,

            PERMISSIONS.REQUEST_VIEW_ALL
        ]
    },

    {
        path: '/specialists',

        label: 'Specialists',

        icon: '◎',

        permissions: [
            PERMISSIONS.SPECIALISTS_VIEW
        ]
    },

    {
        path: '/notes',

        label: 'Personal notes',

        icon: '▧',

        permissions: [
            PERMISSIONS.NOTES_MANAGE
        ]
    },

    {
        path: '/profile',

        label: 'My profile',

        icon: '◉',

        permissions: [
            PERMISSIONS.PROFILE_EDIT
        ]
    }
];


/* ==========================================
   2. Dashboard layout
   ========================================== */

export default function DashboardLayout() {

    const dispatch = useDispatch();

    const user = useSelector(
        selectCurrentUser
    );


    if (!user) {
        return null;
    }


    /* ==========================================
       3. Permission-based navigation
       ========================================== */

    const navigationItems =
        NAVIGATION_ITEMS.filter(item =>

            hasAnyPermission(

                user.role,

                item.permissions
            )
        );


    const fullName =
        `${user.firstName} ${user.lastName}`;

    const roleLabel =
        getRoleLabel(user.role);


    /* ==========================================
       4. Session handlers
       ========================================== */

    function handleSignOut() {

        dispatch(
            signOutRequest()
        );
    }


    function handleResetDemo() {

        const confirmed = window.confirm(

            'Reset all demonstration data? '
            + 'Your requests, notes and profile changes '
            + 'will be removed.'
        );

        if (!confirmed) {
            return;
        }

        dispatch(
            resetDemoRequest()
        );
    }


    /* ==========================================
       5. Layout interface
       ========================================== */

    return (

        <div className="portal-layout">

            {/* Sidebar */}

            <aside className="portal-sidebar">

                <div className="portal-sidebar-brand">

                    <span className="portal-brand-symbol">

                        N

                    </span>

                    <div>

                        <strong>Nemeton</strong>

                        <small>Client Portal</small>

                    </div>

                </div>


                {/* Current workspace */}

                <div className="portal-sidebar-workspace">

                    <span>ACTIVE WORKSPACE</span>

                    <strong>{roleLabel}</strong>

                </div>


                {/* Dynamic navigation */}

                <nav

                    className="portal-navigation"

                    aria-label="Main navigation"

                >

                    <span className="portal-navigation-label">

                        WORKSPACE

                    </span>


                    {navigationItems.map(item => (

                        <NavLink

                            key={item.path}

                            to={item.path}

                            end={item.path !== '/requests'}

                            className={({ isActive }) =>

                                'portal-nav-link'

                                + (
                                    isActive
                                        ? ' is-active'
                                        : ''
                                )
                            }

                        >

                            <span

                                className="portal-nav-icon"

                                aria-hidden="true"

                            >

                                {item.icon}

                            </span>

                            <span>{item.label}</span>

                        </NavLink>

                    ))}

                </nav>


                {/* Sidebar footer */}

                <div className="portal-sidebar-footer">

                    <span className="portal-demo-label">

                        DEMONSTRATION MODE

                    </span>

                    <p>

                        Fictional users and simulated
                        business workflows.

                    </p>


                    <button

                        type="button"

                        className="portal-reset-button"

                        onClick={handleResetDemo}

                    >

                        Reset demo data

                    </button>

                </div>

            </aside>


            {/* Main workspace */}

            <div className="portal-workspace">

                {/* Top bar */}

                <header className="portal-topbar">

                    <div className="portal-topbar-title">

                        <span>Workspace</span>

                        <strong>{roleLabel} Portal</strong>

                    </div>


                    <div className="portal-topbar-actions">

                        <div className="portal-current-user">

                            <span className="portal-user-avatar">

                                {user.initials}

                            </span>

                            <div className="portal-user-info">

                                <strong>{fullName}</strong>

                                <small>{roleLabel}</small>

                            </div>

                        </div>


                        <button

                            type="button"

                            className="portal-switch-button"

                            onClick={handleSignOut}

                        >

                            Switch account

                        </button>

                    </div>

                </header>


                {/* Active route content */}

                <main className="portal-content">

                    <Outlet />

                </main>


                {/* Workspace footer */}

                <footer className="portal-workspace-footer">

                    <span>

                        Nemeton Web Portals

                    </span>

                    <span>

                        Engineering Demo / 06

                    </span>

                </footer>

            </div>

        </div>
    );
}