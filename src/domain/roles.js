export const ROLES = Object.freeze({
    CLIENT: 'client',
    SPECIALIST: 'specialist',
    COORDINATOR: 'coordinator'
});

export const ROLE_LABELS = Object.freeze({
    [ROLES.CLIENT]: 'Client',
    [ROLES.SPECIALIST]: 'Specialist',
    [ROLES.COORDINATOR]: 'Coordinator'
});

/**
 * Check whether a user role is supported.
 */
export function isValidRole(role) {
    return Object.values(ROLES).includes(role);
}

/**
 * Return a human-readable role label.
 */
export function getRoleLabel(role) {
    return ROLE_LABELS[role] ?? 'Unknown role';
}