export const REQUEST_STATUSES = Object.freeze({

    NEW: 'new',

    UNDER_REVIEW: 'under_review',

    SPECIALIST_PROPOSED: 'specialist_proposed',

    AWAITING_CONFIRMATION: 'awaiting_confirmation',

    MATCHED: 'matched'
});


export const STATUS_LABELS = Object.freeze({

    [REQUEST_STATUSES.NEW]:
        'New request',

    [REQUEST_STATUSES.UNDER_REVIEW]:
        'Under review',

    [REQUEST_STATUSES.SPECIALIST_PROPOSED]:
        'Specialist proposed',

    [REQUEST_STATUSES.AWAITING_CONFIRMATION]:
        'Awaiting confirmation',

    [REQUEST_STATUSES.MATCHED]:
        'Matched'
});


/**
 * Allowed transitions between request statuses.
 */
const STATUS_TRANSITIONS = Object.freeze({

    [REQUEST_STATUSES.NEW]: Object.freeze([

        REQUEST_STATUSES.UNDER_REVIEW
    ]),

    [REQUEST_STATUSES.UNDER_REVIEW]: Object.freeze([

        REQUEST_STATUSES.SPECIALIST_PROPOSED
    ]),

    [REQUEST_STATUSES.SPECIALIST_PROPOSED]: Object.freeze([

        REQUEST_STATUSES.AWAITING_CONFIRMATION,

        REQUEST_STATUSES.UNDER_REVIEW
    ]),

    [REQUEST_STATUSES.AWAITING_CONFIRMATION]: Object.freeze([

        REQUEST_STATUSES.MATCHED,

        REQUEST_STATUSES.UNDER_REVIEW
    ]),

    [REQUEST_STATUSES.MATCHED]: Object.freeze([])
});


/**
 * Check whether a request status is supported.
 */
export function isValidStatus(status) {

    return Object.values(
        REQUEST_STATUSES
    ).includes(status);
}


/**
 * Return a human-readable status label.
 */
export function getStatusLabel(status) {

    if (!isValidStatus(status)) {
        return 'Unknown status';
    }

    return STATUS_LABELS[status];
}


/**
 * Return allowed transitions from the current status.
 */
export function getAllowedTransitions(status) {

    if (!isValidStatus(status)) {
        return [];
    }

    return [...STATUS_TRANSITIONS[status]];
}


/**
 * Check whether a status transition is allowed.
 */
export function canTransition(currentStatus, nextStatus) {

    if (
        !isValidStatus(currentStatus)
        || !isValidStatus(nextStatus)
    ) {
        return false;
    }

    return getAllowedTransitions(
        currentStatus
    ).includes(nextStatus);
}


/**
 * Check whether a request has reached its final status.
 */
export function isFinalStatus(status) {

    return isValidStatus(status)
        && getAllowedTransitions(status).length === 0;
}