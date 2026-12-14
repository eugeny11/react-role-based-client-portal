import { useEffect } from 'react';

import { Link } from 'react-router-dom';

import {
    useDispatch,
    useSelector
} from 'react-redux';

import {
    selectCurrentUser
} from '../store/authSlice';

import {
    loadRequestsRequest,
    selectRequests,
    selectRequestsStatus,
    selectRequestsError
} from '../store/requestsSlice';

import {
    PERMISSIONS,
    hasPermission
} from '../domain/permissions';

import {
    REQUEST_STATUSES,
    getStatusLabel
} from '../domain/requestStatuses';

import {
    getAvailableActions
} from '../domain/requestRules';


const ACTION_LABELS = {

    review: 'Request reviewed',

    assign: 'Specialist assigned',

    accept: 'Assignment accepted',

    reject: 'Assignment rejected',

    confirm: 'Matching confirmed',

    decline: 'Specialist declined'
};


export default function DashboardPage() {

    const dispatch = useDispatch();

    const user = useSelector(selectCurrentUser);

    const requests = useSelector(selectRequests);

    const status = useSelector(selectRequestsStatus);

    const error = useSelector(selectRequestsError);


    useEffect(() => {

        dispatch(loadRequestsRequest());

    }, [dispatch]);


    if (!user) {
        return null;
    }


    /* ==========================================
       1. Dashboard statistics
       ========================================== */

    const total = requests.length;

    const matched = requests.filter(

        request =>
            request.status === REQUEST_STATUSES.MATCHED

    ).length;

    const active = total - matched;

    const requiresAction = requests.filter(

        request =>
            getAvailableActions(user, request).length > 0

    ).length;


    const statistics = [

        {
            label: 'Total requests',
            value: total
        },

        {
            label: 'In progress',
            value: active
        },

        {
            label: 'Matched',
            value: matched
        },

        {
            label: 'Requires your action',
            value: requiresAction
        }
    ];


    /* ==========================================
       2. Recent requests and activity
       ========================================== */

    const recentRequests = [...requests]

        .sort((a, b) =>
            b.updatedAt.localeCompare(a.updatedAt)
        )

        .slice(0, 5);


    const recentActivity = requests

        .flatMap(request =>

            (request.history ?? []).map((entry, index) => ({

                ...entry,

                id: `${request.id}-${index}`,

                requestId: request.id,

                requestTitle: request.title
            }))
        )

        .sort((a, b) =>
            b.timestamp.localeCompare(a.timestamp)
        )

        .slice(0, 5);


    const formatDate = value =>

        new Date(value).toLocaleDateString('en-GB', {

            day: 'numeric',

            month: 'short',

            year: 'numeric'
        });


    /* ==========================================
       3. Permission-based quick actions
       ========================================== */

    const quickActions = [

        {
            label: 'Create request',

            path: '/requests/new',

            permission: PERMISSIONS.REQUEST_CREATE
        },

        {
            label: 'Browse specialists',

            path: '/specialists',

            permission: PERMISSIONS.SPECIALISTS_VIEW
        },

        {
            label: 'Personal notes',

            path: '/notes',

            permission: PERMISSIONS.NOTES_MANAGE
        },

        {
            label: 'Edit profile',

            path: '/profile',

            permission: PERMISSIONS.PROFILE_EDIT
        }

    ].filter(item =>

        hasPermission(user.role, item.permission)
    );


    /* ==========================================
       4. Dashboard interface
       ========================================== */

    return (

        <section className="portal-page portal-dashboard">

            <header className="portal-page-header">

                <div>

                    <span className="portal-page-kicker">

                        WORKSPACE OVERVIEW

                    </span>

                    <h1>Welcome, {user.firstName}</h1>

                    <p>

                        Manage your requests, activities
                        and personal workspace.

                    </p>

                </div>

                <Link
                    to="/requests"
                    className="portal-button"
                >

                    View requests

                </Link>

            </header>


            {/* Loading state */}

            {(status === 'idle' || status === 'loading') && (

                <div
                    className="portal-loading"
                    role="status"
                >

                    <div className="portal-spinner" />

                    <p>Loading your dashboard...</p>

                </div>
            )}


            {/* Error state */}

            {status === 'error' && (

                <div
                    className="portal-alert portal-alert-error"
                    role="alert"
                >

                    <p>{error}</p>

                    <button
                        type="button"
                        className="portal-button"
                        onClick={() =>
                            dispatch(loadRequestsRequest())
                        }
                    >

                        Try again

                    </button>

                </div>
            )}


            {status === 'success' && (

                <>

                    {/* Statistics */}

                    <div className="portal-statistics">

                        {statistics.map(item => (

                            <article
                                key={item.label}
                                className="portal-stat-card"
                            >

                                <span>{item.label}</span>

                                <strong>{item.value}</strong>

                            </article>

                        ))}

                    </div>


                    <div className="portal-dashboard-grid">

                        {/* Recent requests */}

                        <section className="portal-panel">

                            <header className="portal-panel-header">

                                <h2>Recent requests</h2>

                                <Link to="/requests">

                                    View all &rarr;

                                </Link>

                            </header>


                            {recentRequests.length === 0 && (

                                <p className="portal-empty">

                                    No requests available yet.

                                </p>
                            )}


                            <div className="portal-item-list">

                                {recentRequests.map(request => (

                                    <Link

                                        key={request.id}

                                        to={`/requests/${request.id}`}

                                        className="portal-list-item"

                                    >

                                        <div>

                                            <strong>

                                                {request.title}

                                            </strong>

                                            <small>

                                                {request.category}

                                            </small>

                                        </div>

                                        <span

                                            className={
                                                `portal-status portal-status--${request.status}`
                                            }

                                        >

                                            {getStatusLabel(request.status)}

                                        </span>

                                    </Link>

                                ))}

                            </div>

                        </section>


                        {/* Recent activity */}

                        <section className="portal-panel">

                            <header className="portal-panel-header">

                                <h2>Recent activity</h2>

                            </header>


                            {recentActivity.length === 0 && (

                                <p className="portal-empty">

                                    No recent activity.

                                </p>
                            )}


                            <div className="portal-activity-list">

                                {recentActivity.map(entry => (

                                    <Link

                                        key={entry.id}

                                        to={`/requests/${entry.requestId}`}

                                        className="portal-activity-item"

                                    >

                                        <span className="portal-activity-dot" />

                                        <div>

                                            <strong>

                                                {ACTION_LABELS[entry.action]
                                                    ?? entry.action}

                                            </strong>

                                            <p>

                                                {entry.requestTitle}

                                            </p>

                                            <small>

                                                {formatDate(entry.timestamp)}

                                            </small>

                                        </div>

                                    </Link>

                                ))}

                            </div>

                        </section>

                    </div>

                </>
            )}


            {/* Quick actions */}

            <section className="portal-panel portal-quick-actions">

                <header className="portal-panel-header">

                    <h2>Quick actions</h2>

                </header>

                <div className="portal-quick-actions-grid">

                    {quickActions.map(item => (

                        <Link

                            key={item.path}

                            to={item.path}

                            className="portal-quick-action"

                        >

                            <span>{item.label}</span>

                            <span aria-hidden="true">&rarr;</span>

                        </Link>

                    ))}

                </div>

            </section>

        </section>
    );
}