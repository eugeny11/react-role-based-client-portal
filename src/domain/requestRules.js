import { ROLES } from './roles';

import {
    PERMISSIONS,
    hasPermission
} from './permissions';

import {
    REQUEST_STATUSES,
    canTransition
} from './requestStatuses';


/**
 * Supported business actions.
 */
export const REQUEST_ACTIONS = Object.freeze({

    REVIEW: 'review',

    ASSIGN: 'assign',

    ACCEPT: 'accept',

    REJECT: 'reject',

    CONFIRM: 'confirm',

    DECLINE: 'decline'
});


/**
 * Action configuration.
 */
const ACTION_RULES = Object.freeze({

    [REQUEST_ACTIONS.REVIEW]: {

        permission: PERMISSIONS.REQUEST_REVIEW,

        from: REQUEST_STATUSES.NEW,

        to: REQUEST_STATUSES.UNDER_REVIEW
    },

    [REQUEST_ACTIONS.ASSIGN]: {

        permission: PERMISSIONS.REQUEST_ASSIGN,

        from: REQUEST_STATUSES.UNDER_REVIEW,

        to: REQUEST_STATUSES.SPECIALIST_PROPOSED
    },

    [REQUEST_ACTIONS.ACCEPT]: {

        permission: PERMISSIONS.REQUEST_ACCEPT,

        from: REQUEST_STATUSES.SPECIALIST_PROPOSED,

        to: REQUEST_STATUSES.AWAITING_CONFIRMATION
    },

    [REQUEST_ACTIONS.REJECT]: {

        permission: PERMISSIONS.REQUEST_REJECT,

        from: REQUEST_STATUSES.SPECIALIST_PROPOSED,

        to: REQUEST_STATUSES.UNDER_REVIEW
    },

    [REQUEST_ACTIONS.CONFIRM]: {

        permission: PERMISSIONS.REQUEST_CONFIRM,

        from: REQUEST_STATUSES.AWAITING_CONFIRMATION,

        to: REQUEST_STATUSES.MATCHED
    },

    [REQUEST_ACTIONS.DECLINE]: {

        permission: PERMISSIONS.REQUEST_DECLINE,

        from: REQUEST_STATUSES.AWAITING_CONFIRMATION,

        to: REQUEST_STATUSES.UNDER_REVIEW
    }
});


/**
 * Validate an entity identifier.
 */
function isValidId(id) {

    return typeof id === 'string'
        && id.trim().length > 0;
}


/**
 * Check whether a user owns a request.
 */
export function isRequestOwner(user, request) {

    return Boolean(

        user

        && request

        && user.role === ROLES.CLIENT

        && isValidId(user.id)

        && request.clientId === user.id
    );
}


/**
 * Check whether a specialist is assigned
 * to a specific request.
 */
export function isAssignedSpecialist(user, request) {

    return Boolean(

        user

        && request

        && user.role === ROLES.SPECIALIST

        && isValidId(user.id)

        && request.specialistId === user.id
    );
}


/**
 * Check whether a user can view a request.
 */
export function canViewRequest(user, request) {

    if (
        !user
        || !request
        || !isValidId(user.id)
    ) {
        return false;
    }

    if (
        hasPermission(
            user.role,
            PERMISSIONS.REQUEST_VIEW_ALL
        )
    ) {
        return true;
    }

    if (
        hasPermission(
            user.role,
            PERMISSIONS.REQUEST_VIEW_OWN
        )
    ) {
        return isRequestOwner(user, request);
    }

    if (
        hasPermission(
            user.role,
            PERMISSIONS.REQUEST_VIEW_ASSIGNED
        )
    ) {
        return isAssignedSpecialist(user, request);
    }

    return false;
}


/**
 * Filter requests according to user permissions.
 */
export function getVisibleRequests(user, requests) {

    if (!Array.isArray(requests)) {
        return [];
    }

    return requests.filter(
        request => canViewRequest(user, request)
    );
}


/**
 * Check whether a business action is allowed.
 */
export function canPerformAction(
    user,
    request,
    action
) {

    if (!canViewRequest(user, request)) {
        return false;
    }

    if (!Object.hasOwn(ACTION_RULES, action)) {
        return false;
    }

    const rule = ACTION_RULES[action];

    if (
        !hasPermission(
            user.role,
            rule.permission
        )
    ) {
        return false;
    }

    if (request.status !== rule.from) {
        return false;
    }

    if (
        !canTransition(
            request.status,
            rule.to
        )
    ) {
        return false;
    }

    return true;
}


/**
 * Return all currently available actions.
 */
export function getAvailableActions(user, request) {

    return Object.values(
        REQUEST_ACTIONS
    ).filter(
        action => canPerformAction(
            user,
            request,
            action
        )
    );
}


/**
 * Execute a request business action.
 */
export function applyRequestAction(
    user,
    request,
    action,
    payload = {}
) {

    if (
        !canPerformAction(
            user,
            request,
            action
        )
    ) {
        throw new Error(
            'This action is not allowed.'
        );
    }

    const rule = ACTION_RULES[action];

    let specialistId =
        request.specialistId ?? null;


    // Assign a specialist to the request.

    if (action === REQUEST_ACTIONS.ASSIGN) {

        const specialist = payload.specialist;

        if (
            !specialist
            || specialist.role !== ROLES.SPECIALIST
            || !isValidId(specialist.id)
        ) {
            throw new Error(
                'A valid specialist is required.'
            );
        }

        specialistId = specialist.id;
    }


    // Remove the assignment after rejection
    // or client decline.

    if (
        action === REQUEST_ACTIONS.REJECT

        || action === REQUEST_ACTIONS.DECLINE
    ) {
        specialistId = null;
    }


    // Validate assignment before confirmation.

    if (
        action === REQUEST_ACTIONS.ACCEPT

        || action === REQUEST_ACTIONS.CONFIRM
    ) {

        if (!isValidId(specialistId)) {

            throw new Error(
                'The request has no assigned specialist.'
            );
        }
    }


    const updatedAt = new Date().toISOString();


    // Record the business action in request history.

    const historyEntry = {

        action,

        actorId: user.id,

        actorRole: user.role,

        previousStatus: request.status,

        nextStatus: rule.to,

        previousSpecialistId:
            request.specialistId ?? null,

        specialistId,

        timestamp: updatedAt
    };


    // Return a new request without mutating
    // the original object.

    return {

        ...request,

        status: rule.to,

        specialistId,

        updatedAt,

        history: [

            ...(request.history ?? []),

            historyEntry
        ]
    };
}