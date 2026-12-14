import { ROLES } from '../domain/roles';

/**
 * Fictional application users.
 */
export const DEMO_USERS = [

    {
        id: 'client-1',
        role: ROLES.CLIENT,
        firstName: 'Emma',
        lastName: 'Wilson',
        email: 'emma@example.com',
        initials: 'EW'
    },

    {
        id: 'client-2',
        role: ROLES.CLIENT,
        firstName: 'Daniel',
        lastName: 'Morgan',
        email: 'daniel@example.com',
        initials: 'DM'
    },

    {
        id: 'specialist-1',
        role: ROLES.SPECIALIST,
        firstName: 'Sarah',
        lastName: 'Mitchell',
        email: 'sarah@example.com',
        initials: 'SM',

        specialization: 'Clinical Psychology',

        experience: 8,

        available: true,

        description:
            'Specializes in anxiety, stress management and emotional well-being.'
    },

    {
        id: 'specialist-2',
        role: ROLES.SPECIALIST,
        firstName: 'Michael',
        lastName: 'Reed',
        email: 'michael@example.com',
        initials: 'MR',

        specialization: 'Relationship Counseling',

        experience: 12,

        available: true,

        description:
            'Focuses on interpersonal relationships and family counseling.'
    },

    {
        id: 'specialist-3',
        role: ROLES.SPECIALIST,
        firstName: 'Laura',
        lastName: 'Bennett',
        email: 'laura@example.com',
        initials: 'LB',

        specialization: 'Behavioral Psychology',

        experience: 6,

        available: false,

        description:
            'Works with behavioral patterns and personal development.'
    },

    {
        id: 'coordinator-1',
        role: ROLES.COORDINATOR,
        firstName: 'Olivia',
        lastName: 'Carter',
        email: 'olivia@example.com',
        initials: 'OC'
    }
];


/**
 * Find a user by ID.
 */
export function findUserById(userId) {

    return DEMO_USERS.find(
        user => user.id === userId
    ) ?? null;
}


/**
 * Return users with a specific role.
 */
export function getUsersByRole(role) {

    return DEMO_USERS.filter(
        user => user.role === role
    );
}


/**
 * Return all specialists.
 */
export function getSpecialists() {

    return getUsersByRole(
        ROLES.SPECIALIST
    );
}


/**
 * Return specialists available for assignment.
 */
export function getAvailableSpecialists() {

    return getSpecialists().filter(
        specialist => specialist.available === true
    );
}


/**
 * Return a user's full name.
 */
export function getFullName(user) {

    if (!user) {
        return 'Unknown user';
    }

    return `${user.firstName} ${user.lastName}`;
}