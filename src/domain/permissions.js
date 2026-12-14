import { ROLES, isValidRole } from './roles';

export const PERMISSIONS = Object.freeze({

    DASHBOARD_VIEW: 'dashboard:view',

    REQUEST_CREATE: 'request:create',

    REQUEST_VIEW_OWN: 'request:view:own',

    REQUEST_VIEW_ASSIGNED: 'request:view:assigned',

    REQUEST_VIEW_ALL: 'request:view:all',

    REQUEST_REVIEW: 'request:review',

    REQUEST_ASSIGN: 'request:assign',

    REQUEST_ACCEPT: 'request:accept',

    REQUEST_REJECT: 'request:reject',

    REQUEST_CONFIRM: 'request:confirm',

    REQUEST_DECLINE: 'request:decline',

    SPECIALISTS_VIEW: 'specialists:view',

    PROFILE_EDIT: 'profile:edit',

    NOTES_MANAGE: 'notes:manage'
});


/**
 * Role-based permission matrix.
 */
const ROLE_PERMISSIONS = Object.freeze({

    [ROLES.CLIENT]: Object.freeze([

        PERMISSIONS.DASHBOARD_VIEW,

        PERMISSIONS.REQUEST_CREATE,

        PERMISSIONS.REQUEST_VIEW_OWN,

        PERMISSIONS.REQUEST_CONFIRM,

        PERMISSIONS.REQUEST_DECLINE,

        PERMISSIONS.SPECIALISTS_VIEW,

        PERMISSIONS.PROFILE_EDIT,

        PERMISSIONS.NOTES_MANAGE
    ]),

    [ROLES.SPECIALIST]: Object.freeze([

        PERMISSIONS.DASHBOARD_VIEW,

        PERMISSIONS.REQUEST_VIEW_ASSIGNED,

        PERMISSIONS.REQUEST_ACCEPT,

        PERMISSIONS.REQUEST_REJECT,

        PERMISSIONS.PROFILE_EDIT,

        PERMISSIONS.NOTES_MANAGE
    ]),

    [ROLES.COORDINATOR]: Object.freeze([

        PERMISSIONS.DASHBOARD_VIEW,

        PERMISSIONS.REQUEST_VIEW_ALL,

        PERMISSIONS.REQUEST_REVIEW,

        PERMISSIONS.REQUEST_ASSIGN,

        PERMISSIONS.SPECIALISTS_VIEW,

        PERMISSIONS.PROFILE_EDIT,

        PERMISSIONS.NOTES_MANAGE
    ])
});


/**
 * Return all permissions for a given role.
 */
export function getPermissions(role) {

    if (!isValidRole(role)) {
        return [];
    }

    return [...ROLE_PERMISSIONS[role]];
}


/**
 * Check whether a role has a specific permission.
 */
export function hasPermission(role, permission) {

    return getPermissions(role).includes(permission);
}


/**
 * Check whether a role has at least one
 * of the specified permissions.
 */
export function hasAnyPermission(role, permissions) {

    if (!Array.isArray(permissions)) {
        return false;
    }

    return permissions.some(
        permission => hasPermission(role, permission)
    );
}


/**
 * Check whether a role has all specified permissions.
 */
export function hasAllPermissions(role, permissions) {

    if (
        !isValidRole(role)
        || !Array.isArray(permissions)
        || permissions.length === 0
    ) {
        return false;
    }

    return permissions.every(
        permission => hasPermission(role, permission)
    );
}