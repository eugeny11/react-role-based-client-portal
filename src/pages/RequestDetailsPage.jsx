import {
    useEffect,
    useState
} from 'react';

import {
    Link,
    Navigate,
    useParams
} from 'react-router-dom';

import {
    useDispatch,
    useSelector
} from 'react-redux';

import {
    selectCurrentUser
} from '../store/authSlice';

import {
    loadRequestRequest,
    clearSelectedRequest,
    performActionRequest,

    selectSelectedRequest,
    selectSelectedRequestId,
    selectRequestDetailStatus,
    selectRequestDetailError,
    selectRequestActionStatus,
    selectRequestActionError
} from '../store/requestsSlice';

import {
    loadSpecialistsRequest,
    selectAvailableSpecialists,
    selectSpecialistsStatus,
    selectSpecialistsError
} from '../store/specialistsSlice';

import {
    REQUEST_ACTIONS,
    getAvailableActions
} from '../domain/requestRules';

import {
    REQUEST_STATUSES,
    getStatusLabel
} from '../domain/requestStatuses';

import {
    PERMISSIONS,
    hasPermission
} from '../domain/permissions';

import {
    getRoleLabel
} from '../domain/roles';


/* ==========================================
   1. Action configuration
   ========================================== */

const ACTION_LABELS = {

    [REQUEST_ACTIONS.REVIEW]:
        'Start review',

    [REQUEST_ACTIONS.ASSIGN]:
        'Assign specialist',

    [REQUEST_ACTIONS.ACCEPT]:
        'Accept assignment',

    [REQUEST_ACTIONS.REJECT]:
        'Reject assignment',

    [REQUEST_ACTIONS.CONFIRM]:
        'Confirm matching',

    [REQUEST_ACTIONS.DECLINE]:
        'Decline specialist'
};


const HISTORY_LABELS = {

    review: 'Request reviewed',

    assign: 'Specialist assigned',

    accept: 'Assignment accepted',

    reject: 'Assignment rejected',

    confirm: 'Matching confirmed',

    decline: 'Specialist declined'
};


const WORKFLOW_STEPS = Object.values(
    REQUEST_STATUSES
);


function formatDate(value) {

    return new Date(value).toLocaleString('en-GB', {

        day: 'numeric',

        month: 'short',

        year: 'numeric',

        hour: '2-digit',

        minute: '2-digit'
    });
}


/* ==========================================
   2. Request details page
   ========================================== */

export default function RequestDetailsPage() {

    const { requestId } = useParams();

    const dispatch = useDispatch();

    const user = useSelector(selectCurrentUser);

    const request = useSelector(selectSelectedRequest);

    const selectedRequestId = useSelector(
        selectSelectedRequestId
    );

    const detailStatus = useSelector(
        selectRequestDetailStatus
    );

    const detailError = useSelector(
        selectRequestDetailError
    );

    const actionStatus = useSelector(
        selectRequestActionStatus
    );

    const actionError = useSelector(
        selectRequestActionError
    );

    const specialists = useSelector(
        selectAvailableSpecialists
    );

    const specialistsStatus = useSelector(
        selectSpecialistsStatus
    );

    const specialistsError = useSelector(
        selectSpecialistsError
    );


    const [specialistId, setSpecialistId] =
        useState('');

    const [submittedRequestId, setSubmittedRequestId] =
        useState(null);


    const canAssign = hasPermission(

        user?.role,

        PERMISSIONS.REQUEST_ASSIGN
    );

    const isProcessing =
        actionStatus === 'loading';

    const hasSubmitted =
        submittedRequestId === requestId;


    /* ==========================================
       3. Load request and specialists
       ========================================== */

    useEffect(() => {

        dispatch(
            loadRequestRequest(requestId)
        );

        return () => {

            dispatch(
                clearSelectedRequest()
            );
        };

    }, [dispatch, requestId]);


    useEffect(() => {

        if (canAssign) {

            dispatch(
                loadSpecialistsRequest()
            );
        }

    }, [dispatch, canAssign]);


    /* ==========================================
       4. Business action handler
       ========================================== */

    function handleAction(action) {

        if (isProcessing || !request || !user) {
            return;
        }

        if (
            !getAvailableActions(
                user,
                request
            ).includes(action)
        ) {
            return;
        }


        let payload = {};


        if (action === REQUEST_ACTIONS.ASSIGN) {

            const validSpecialist = specialists.some(

                specialist =>
                    specialist.id === specialistId
            );

            if (!validSpecialist) {
                return;
            }

            payload = {
                specialistId
            };
        }


        if (

            action === REQUEST_ACTIONS.REJECT

            || action === REQUEST_ACTIONS.DECLINE

        ) {

            const confirmed = window.confirm(

                'Return this request to the coordinator '
                + 'for another specialist assignment?'
            );

            if (!confirmed) {
                return;
            }
        }


        setSubmittedRequestId(requestId);

        dispatch(

            performActionRequest({

                requestId,

                action,

                payload
            })
        );
    }


    /* ==========================================
       5. Access loss after rejection
       ========================================== */

    if (
        hasSubmitted
        && actionStatus === 'success'
        && selectedRequestId === null
    ) {

        return (

            <Navigate
                to="/requests"
                replace
            />
        );
    }


    /* ==========================================
       6. Loading and error states
       ========================================== */

    if (
        selectedRequestId !== requestId

        || detailStatus === 'idle'

        || detailStatus === 'loading'
    ) {

        return (

            <div
                className="portal-loading"
                role="status"
            >

                <div className="portal-spinner" />

                <p>Loading request details...</p>

            </div>
        );
    }


    if (detailStatus === 'error' || !request) {

        return (

            <section className="portal-page">

                <div
                    className="portal-alert portal-alert-error"
                    role="alert"
                >

                    <h2>Unable to load request</h2>

                    <p>

                        {detailError
                            ?? 'Request not found.'}

                    </p>

                    <Link
                        to="/requests"
                        className="portal-button"
                    >

                        Back to requests

                    </Link>

                </div>

            </section>
        );
    }


    /* ==========================================
       7. Derived request information
       ========================================== */

    const availableActions = getAvailableActions(

        user,

        request
    );


    const currentStep = WORKFLOW_STEPS.indexOf(

        request.status
    );


    const history = [...(request.history ?? [])]

        .reverse();


    const isValidSpecialist = specialists.some(

        specialist =>
            specialist.id === specialistId
    );


    /* ==========================================
       8. Page interface
       ========================================== */

    return (

        <section className="portal-page portal-request-details">

            <Link
                to="/requests"
                className="portal-back-link"
            >

                &larr; Back to requests

            </Link>


            <header className="portal-page-header">

                <div>

                    <span className="portal-page-kicker">

                        REQUEST DETAILS

                    </span>

                    <h1>{request.title}</h1>

                    <p>{request.category}</p>

                </div>

                <span

                    className={
                        `portal-status portal-status--${request.status}`
                    }

                >

                    {getStatusLabel(request.status)}

                </span>

            </header>


            {/* Business workflow */}

            <section className="portal-panel">

                <header className="portal-panel-header">

                    <h2>Request progress</h2>

                </header>

                <div className="portal-workflow">

                    {WORKFLOW_STEPS.map((step, index) => {

                        const stepClass =

                            index < currentStep

                                ? ' is-completed'

                                : index === currentStep

                                    ? ' is-current'

                                    : '';


                        return (

                            <div

                                key={step}

                                className={
                                    'portal-workflow-step'
                                    + stepClass
                                }

                                aria-current={
                                    index === currentStep
                                        ? 'step'
                                        : undefined
                                }

                            >

                                <span className="portal-workflow-number">

                                    {index < currentStep
                                        ? '✓'
                                        : index + 1}

                                </span>

                                <span>

                                    {getStatusLabel(step)}

                                </span>

                            </div>
                        );
                    })}

                </div>

            </section>


            <div className="portal-details-grid">

                {/* Request information */}

                <section className="portal-panel">

                    <header className="portal-panel-header">

                        <h2>Request information</h2>

                    </header>


                    <p className="portal-request-description">

                        {request.description}

                    </p>


                    <dl className="portal-details-list">

                        <div>
                            <dt>Client</dt>
                            <dd>{request.clientName}</dd>
                        </div>

                        <div>
                            <dt>Specialist</dt>
                            <dd>

                                {request.specialistName
                                    ?? 'Not assigned'}

                            </dd>
                        </div>

                        <div>
                            <dt>Category</dt>
                            <dd>{request.category}</dd>
                        </div>

                        <div>
                            <dt>Created</dt>
                            <dd>
                                {formatDate(request.createdAt)}
                            </dd>
                        </div>

                        <div>
                            <dt>Last updated</dt>
                            <dd>
                                {formatDate(request.updatedAt)}
                            </dd>
                        </div>

                        <div>
                            <dt>Request ID</dt>
                            <dd>{request.id}</dd>
                        </div>

                    </dl>

                </section>


                {/* Available business actions */}

                <section className="portal-panel">

                    <header className="portal-panel-header">

                        <h2>Available actions</h2>

                    </header>


                    {hasSubmitted && actionStatus === 'error' && (

                        <div

                            className="portal-alert portal-alert-error"

                            role="alert"

                        >

                            {actionError}

                        </div>
                    )}


                    {hasSubmitted && actionStatus === 'success' && (

                        <div

                            className="portal-alert portal-alert-success"

                            role="status"

                        >

                            Request updated successfully.

                        </div>
                    )}


                    {availableActions.length === 0 && (

                        <div className="portal-empty">

                            <h3>No actions available</h3>

                            <p>

                                {request.status === REQUEST_STATUSES.MATCHED

                                    ? 'This request has been completed.'

                                    : 'Waiting for the next participant to take action.'}

                            </p>

                        </div>
                    )}


                    <div className="portal-business-actions">

                        {availableActions.map(action => {

                            if (action === REQUEST_ACTIONS.ASSIGN) {

                                return (

                                    <div

                                        key={action}

                                        className="portal-assignment-form"

                                    >

                                        <label className="portal-field">

                                            <span>Select specialist</span>

                                            <select

                                                value={
                                                    isValidSpecialist
                                                        ? specialistId
                                                        : ''
                                                }

                                                disabled={

                                                    isProcessing

                                                    || specialistsStatus !== 'success'
                                                }

                                                onChange={event =>

                                                    setSpecialistId(
                                                        event.target.value
                                                    )
                                                }

                                            >

                                                <option value="">

                                                    Choose a specialist

                                                </option>


                                                {specialists.map(specialist => (

                                                    <option

                                                        key={specialist.id}

                                                        value={specialist.id}

                                                    >

                                                        {specialist.firstName}
                                                        {' '}
                                                        {specialist.lastName}
                                                        {' — '}
                                                        {specialist.specialization}

                                                    </option>
                                                ))}

                                            </select>

                                        </label>


                                        {specialistsStatus === 'loading' && (

                                            <p>Loading specialists...</p>
                                        )}


                                        {specialistsStatus === 'error' && (

                                            <div

                                                className="portal-alert portal-alert-error"

                                                role="alert"

                                            >

                                                <p>{specialistsError}</p>

                                                <button

                                                    type="button"

                                                    className="portal-button portal-button-secondary"

                                                    onClick={() =>

                                                        dispatch(
                                                            loadSpecialistsRequest()
                                                        )
                                                    }

                                                >

                                                    Try again

                                                </button>

                                            </div>
                                        )}


                                        {specialistsStatus === 'success'
                                            && specialists.length === 0 && (

                                                <p>

                                                    No specialists are currently available.

                                                </p>
                                            )}


                                        <button

                                            type="button"

                                            className="portal-button"

                                            disabled={

                                                isProcessing

                                                || !isValidSpecialist

                                                || specialistsStatus !== 'success'
                                            }

                                            onClick={() =>
                                                handleAction(action)
                                            }

                                        >

                                            Assign specialist

                                        </button>

                                    </div>
                                );
                            }


                            const isNegativeAction =

                                action === REQUEST_ACTIONS.REJECT

                                || action === REQUEST_ACTIONS.DECLINE;


                            return (

                                <button

                                    key={action}

                                    type="button"

                                    className={

                                        isNegativeAction

                                            ? 'portal-button portal-button-danger'

                                            : 'portal-button'
                                    }

                                    disabled={isProcessing}

                                    onClick={() =>
                                        handleAction(action)
                                    }

                                >

                                    {ACTION_LABELS[action]}

                                </button>
                            );
                        })}

                    </div>


                    {isProcessing && (

                        <div

                            className="portal-inline-loading"

                            role="status"

                        >

                            <div className="portal-spinner" />

                            <span>Updating request...</span>

                        </div>
                    )}

                </section>

            </div>


            {/* Request history */}

            <section className="portal-panel">

                <header className="portal-panel-header">

                    <h2>Activity history</h2>

                    <span>

                        {history.length} recorded actions

                    </span>

                </header>


                {history.length === 0 && (

                    <p className="portal-empty">

                        No business actions recorded yet.

                    </p>
                )}


                <div className="portal-history">

                    {history.map((entry, index) => (

                        <article

                            key={`${entry.timestamp}-${index}`}

                            className="portal-history-item"

                        >

                            <span className="portal-activity-dot" />


                            <div className="portal-history-content">

                                <strong>

                                    {HISTORY_LABELS[entry.action]
                                        ?? entry.action}

                                </strong>

                                <p>

                                    Performed by {getRoleLabel(entry.actorRole)}

                                </p>


                                <div className="portal-history-transition">

                                    <span

                                        className={
                                            `portal-status portal-status--${entry.previousStatus}`
                                        }

                                    >

                                        {getStatusLabel(
                                            entry.previousStatus
                                        )}

                                    </span>

                                    <span aria-hidden="true">

                                        &rarr;

                                    </span>

                                    <span

                                        className={
                                            `portal-status portal-status--${entry.nextStatus}`
                                        }

                                    >

                                        {getStatusLabel(
                                            entry.nextStatus
                                        )}

                                    </span>

                                </div>

                                <small>

                                    {formatDate(entry.timestamp)}

                                </small>

                            </div>

                        </article>
                    ))}

                </div>

            </section>

        </section>
    );
}
