import {
    useEffect,
    useState
} from 'react';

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


export default function RequestsPage() {

    const dispatch = useDispatch();

    const user = useSelector(selectCurrentUser);

    const requests = useSelector(selectRequests);

    const status = useSelector(selectRequestsStatus);

    const error = useSelector(selectRequestsError);


    /* ==========================================
       1. Local filter state
       ========================================== */

    const [search, setSearch] = useState('');

    const [statusFilter, setStatusFilter] =
        useState('all');

    const [sortOrder, setSortOrder] =
        useState('newest');

    const [actionOnly, setActionOnly] =
        useState(false);


    useEffect(() => {

        dispatch(loadRequestsRequest());

    }, [dispatch]);


    if (!user) {
        return null;
    }


    /* ==========================================
       2. Permissions
       ========================================== */

    const canCreate = hasPermission(

        user.role,

        PERMISSIONS.REQUEST_CREATE
    );

    const canViewAll = hasPermission(

        user.role,

        PERMISSIONS.REQUEST_VIEW_ALL
    );

    const canViewAssigned = hasPermission(

        user.role,

        PERMISSIONS.REQUEST_VIEW_ASSIGNED
    );


    const pageTitle = canViewAll

        ? 'All requests'

        : canViewAssigned

            ? 'Assigned requests'

            : 'My requests';


    /* ==========================================
       3. Filtering and sorting
       ========================================== */

    const normalizedSearch =
        search.trim().toLowerCase();


    const filteredRequests = requests

        .filter(request => {

            const matchesSearch = [

                request.id,

                request.title,

                request.description,

                request.category,

                request.clientName,

                request.specialistName

            ].some(value =>

                String(value ?? '')

                    .toLowerCase()

                    .includes(normalizedSearch)
            );


            const matchesStatus =

                statusFilter === 'all'

                || request.status === statusFilter;


            const matchesAction =

                !actionOnly

                || getAvailableActions(
                    user,
                    request
                ).length > 0;


            return matchesSearch

                && matchesStatus

                && matchesAction;
        })

        .sort((a, b) => {

            if (sortOrder === 'oldest') {

                return a.updatedAt.localeCompare(
                    b.updatedAt
                );
            }

            if (sortOrder === 'title') {

                return a.title.localeCompare(
                    b.title
                );
            }

            return b.updatedAt.localeCompare(
                a.updatedAt
            );
        });


    const formatDate = value =>

        new Date(value).toLocaleDateString('en-GB', {

            day: 'numeric',

            month: 'short',

            year: 'numeric'
        });


    function resetFilters() {

        setSearch('');

        setStatusFilter('all');

        setSortOrder('newest');

        setActionOnly(false);
    }


    /* ==========================================
       4. Page interface
       ========================================== */

    return (

        <section className="portal-page portal-requests">

            <header className="portal-page-header">

                <div>

                    <span className="portal-page-kicker">

                        REQUEST MANAGEMENT

                    </span>

                    <h1>{pageTitle}</h1>

                    <p>

                        Browse requests, track their status
                        and manage available actions.

                    </p>

                </div>


                {canCreate && (

                    <Link

                        to="/requests/new"

                        className="portal-button"

                    >

                        + Create request

                    </Link>
                )}

            </header>


            {/* Loading state */}

            {(status === 'idle' || status === 'loading') && (

                <div
                    className="portal-loading"
                    role="status"
                >

                    <div className="portal-spinner" />

                    <p>Loading requests...</p>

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

                <section className="portal-panel">

                    {/* Filters */}

                    <div className="portal-filters">

                        <label className="portal-field">

                            <span>Search requests</span>

                            <input

                                type="search"

                                placeholder="Search by title, category or name..."

                                value={search}

                                onChange={event =>
                                    setSearch(event.target.value)
                                }

                            />

                        </label>


                        <label className="portal-field">

                            <span>Status</span>

                            <select

                                value={statusFilter}

                                onChange={event =>
                                    setStatusFilter(event.target.value)
                                }

                            >

                                <option value="all">

                                    All statuses

                                </option>


                                {Object.values(
                                    REQUEST_STATUSES
                                ).map(item => (

                                    <option
                                        key={item}
                                        value={item}
                                    >

                                        {getStatusLabel(item)}

                                    </option>

                                ))}

                            </select>

                        </label>


                        <label className="portal-field">

                            <span>Sort by</span>

                            <select

                                value={sortOrder}

                                onChange={event =>
                                    setSortOrder(event.target.value)
                                }

                            >

                                <option value="newest">
                                    Recently updated
                                </option>

                                <option value="oldest">
                                    Oldest updated
                                </option>

                                <option value="title">
                                    Title A–Z
                                </option>

                            </select>

                        </label>

                    </div>


                    <div className="portal-filter-options">

                        <label className="portal-checkbox">

                            <input

                                type="checkbox"

                                checked={actionOnly}

                                onChange={event =>
                                    setActionOnly(event.target.checked)
                                }

                            />

                            Requires my action

                        </label>


                        <button

                            type="button"

                            className="portal-button portal-button-secondary"

                            onClick={resetFilters}

                        >

                            Reset filters

                        </button>

                    </div>


                    {/* Results summary */}

                    <div
                        className="portal-results-summary"
                        aria-live="polite"
                    >

                        Showing {filteredRequests.length}
                        {' '}of {requests.length} requests

                    </div>


                    {/* Empty state */}

                    {filteredRequests.length === 0 && (

                        <div className="portal-empty">

                            <h3>No requests found</h3>

                            <p>

                                {requests.length === 0

                                    ? 'There are no requests in your workspace yet.'

                                    : 'Try changing your search or filters.'}

                            </p>


                            {canCreate && requests.length === 0 && (

                                <Link

                                    to="/requests/new"

                                    className="portal-button"

                                >

                                    Create your first request

                                </Link>

                            )}

                        </div>
                    )}


                    {/* Requests table */}

                    {filteredRequests.length > 0 && (

                        <div className="portal-table-wrapper">

                            <table className="portal-table">

                                <thead>

                                    <tr>

                                        <th scope="col">Request</th>

                                        {(canViewAll || canViewAssigned) && (

                                            <th scope="col">Client</th>
                                        )}

                                        {!canViewAssigned && (

                                            <th scope="col">Specialist</th>
                                        )}

                                        <th scope="col">Status</th>

                                        <th scope="col">Updated</th>

                                        <th scope="col">Details</th>

                                    </tr>

                                </thead>


                                <tbody>

                                    {filteredRequests.map(request => {

                                        const availableActions =
                                            getAvailableActions(
                                                user,
                                                request
                                            );


                                        return (

                                            <tr key={request.id}>

                                                <td>

                                                    <div className="portal-table-title">

                                                        <Link
                                                            to={`/requests/${request.id}`}
                                                        >

                                                            {request.title}

                                                        </Link>

                                                        <small>

                                                            {request.category}

                                                        </small>

                                                    </div>

                                                </td>


                                                {(canViewAll || canViewAssigned) && (

                                                    <td>

                                                        {request.clientName}

                                                    </td>
                                                )}


                                                {!canViewAssigned && (

                                                    <td>

                                                        {request.specialistName
                                                            ?? 'Not assigned'}

                                                    </td>
                                                )}


                                                <td>

                                                    <span

                                                        className={
                                                            `portal-status portal-status--${request.status}`
                                                        }

                                                    >

                                                        {getStatusLabel(
                                                            request.status
                                                        )}

                                                    </span>


                                                    {availableActions.length > 0 && (

                                                        <small className="portal-action-required">

                                                            Action available

                                                        </small>
                                                    )}

                                                </td>


                                                <td>

                                                    {formatDate(
                                                        request.updatedAt
                                                    )}

                                                </td>


                                                <td>

                                                    <Link

                                                        to={`/requests/${request.id}`}

                                                        className="portal-table-link"

                                                        aria-label={`View ${request.title}`}

                                                    >

                                                        View &rarr;

                                                    </Link>

                                                </td>

                                            </tr>
                                        );
                                    })}

                                </tbody>

                            </table>

                        </div>
                    )}

                </section>
            )}

        </section>
    );
}