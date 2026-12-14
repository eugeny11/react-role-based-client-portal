import { REQUEST_STATUSES } from '../domain/requestStatuses';

/**
 * Fictional specialist matching requests.
 */
export const DEMO_REQUESTS = [

    {
        id: 'request-101',

        clientId: 'client-1',

        specialistId: null,

        title: 'Stress management consultation',

        description:
            'Looking for a specialist to help develop stress management strategies.',

        category: 'Stress Management',

        status: REQUEST_STATUSES.NEW,

        createdAt: '2026-12-10T09:00:00.000Z',

        updatedAt: '2026-12-10T09:00:00.000Z',

        history: []
    },

    {
        id: 'request-102',

        clientId: 'client-2',

        specialistId: null,

        title: 'Personal development consultation',

        description:
            'Interested in improving personal development and everyday habits.',

        category: 'Personal Development',

        status: REQUEST_STATUSES.UNDER_REVIEW,

        createdAt: '2026-12-09T10:00:00.000Z',

        updatedAt: '2026-12-09T12:00:00.000Z',

        history: [

            {
                action: 'review',

                actorId: 'coordinator-1',

                actorRole: 'coordinator',

                previousStatus: REQUEST_STATUSES.NEW,

                nextStatus: REQUEST_STATUSES.UNDER_REVIEW,

                previousSpecialistId: null,

                specialistId: null,

                timestamp: '2026-12-09T12:00:00.000Z'
            }
        ]
    },

    {
        id: 'request-103',

        clientId: 'client-1',

        specialistId: 'specialist-1',

        title: 'Emotional well-being consultation',

        description:
            'Looking for professional support with emotional well-being.',

        category: 'Emotional Well-being',

        status: REQUEST_STATUSES.SPECIALIST_PROPOSED,

        createdAt: '2026-12-08T09:00:00.000Z',

        updatedAt: '2026-12-08T14:00:00.000Z',

        history: [

            {
                action: 'review',

                actorId: 'coordinator-1',

                actorRole: 'coordinator',

                previousStatus: REQUEST_STATUSES.NEW,

                nextStatus: REQUEST_STATUSES.UNDER_REVIEW,

                previousSpecialistId: null,

                specialistId: null,

                timestamp: '2026-12-08T11:00:00.000Z'
            },

            {
                action: 'assign',

                actorId: 'coordinator-1',

                actorRole: 'coordinator',

                previousStatus: REQUEST_STATUSES.UNDER_REVIEW,

                nextStatus: REQUEST_STATUSES.SPECIALIST_PROPOSED,

                previousSpecialistId: null,

                specialistId: 'specialist-1',

                timestamp: '2026-12-08T14:00:00.000Z'
            }
        ]
    },

    {
        id: 'request-104',

        clientId: 'client-2',

        specialistId: 'specialist-2',

        title: 'Relationship counseling',

        description:
            'Interested in improving interpersonal communication.',

        category: 'Relationships',

        status: REQUEST_STATUSES.AWAITING_CONFIRMATION,

        createdAt: '2026-12-07T09:00:00.000Z',

        updatedAt: '2026-12-08T10:00:00.000Z',

        history: [

            {
                action: 'review',

                actorId: 'coordinator-1',

                actorRole: 'coordinator',

                previousStatus: REQUEST_STATUSES.NEW,

                nextStatus: REQUEST_STATUSES.UNDER_REVIEW,

                previousSpecialistId: null,

                specialistId: null,

                timestamp: '2026-12-07T11:00:00.000Z'
            },

            {
                action: 'assign',

                actorId: 'coordinator-1',

                actorRole: 'coordinator',

                previousStatus: REQUEST_STATUSES.UNDER_REVIEW,

                nextStatus: REQUEST_STATUSES.SPECIALIST_PROPOSED,

                previousSpecialistId: null,

                specialistId: 'specialist-2',

                timestamp: '2026-12-07T14:00:00.000Z'
            },

            {
                action: 'accept',

                actorId: 'specialist-2',

                actorRole: 'specialist',

                previousStatus: REQUEST_STATUSES.SPECIALIST_PROPOSED,

                nextStatus: REQUEST_STATUSES.AWAITING_CONFIRMATION,

                previousSpecialistId: 'specialist-2',

                specialistId: 'specialist-2',

                timestamp: '2026-12-08T10:00:00.000Z'
            }
        ]
    },

    {
        id: 'request-105',

        clientId: 'client-1',

        specialistId: 'specialist-1',

        title: 'Work-life balance consultation',

        description:
            'Looking for guidance on maintaining a healthy work-life balance.',

        category: 'Stress Management',

        status: REQUEST_STATUSES.MATCHED,

        createdAt: '2026-12-04T09:00:00.000Z',

        updatedAt: '2026-12-06T12:00:00.000Z',

        history: [

            {
                action: 'review',

                actorId: 'coordinator-1',

                actorRole: 'coordinator',

                previousStatus: REQUEST_STATUSES.NEW,

                nextStatus: REQUEST_STATUSES.UNDER_REVIEW,

                previousSpecialistId: null,

                specialistId: null,

                timestamp: '2026-12-04T11:00:00.000Z'
            },

            {
                action: 'assign',

                actorId: 'coordinator-1',

                actorRole: 'coordinator',

                previousStatus: REQUEST_STATUSES.UNDER_REVIEW,

                nextStatus: REQUEST_STATUSES.SPECIALIST_PROPOSED,

                previousSpecialistId: null,

                specialistId: 'specialist-1',

                timestamp: '2026-12-04T15:00:00.000Z'
            },

            {
                action: 'accept',

                actorId: 'specialist-1',

                actorRole: 'specialist',

                previousStatus: REQUEST_STATUSES.SPECIALIST_PROPOSED,

                nextStatus: REQUEST_STATUSES.AWAITING_CONFIRMATION,

                previousSpecialistId: 'specialist-1',

                specialistId: 'specialist-1',

                timestamp: '2026-12-05T10:00:00.000Z'
            },

            {
                action: 'confirm',

                actorId: 'client-1',

                actorRole: 'client',

                previousStatus: REQUEST_STATUSES.AWAITING_CONFIRMATION,

                nextStatus: REQUEST_STATUSES.MATCHED,

                previousSpecialistId: 'specialist-1',

                specialistId: 'specialist-1',

                timestamp: '2026-12-06T12:00:00.000Z'
            }
        ]
    }
];


/**
 * Supported request categories.
 */
export const REQUEST_CATEGORIES = Object.freeze([

    'Stress Management',

    'Emotional Well-being',

    'Personal Development',

    'Relationships',

    'Other'
]);


/**
 * Return an independent copy of the initial dataset.
 */
export function createInitialRequests() {

    return structuredClone(DEMO_REQUESTS);
}