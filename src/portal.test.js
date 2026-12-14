import {
    describe,
    it,
    expect,
    beforeEach,
    afterEach,
    vi
} from 'vitest';

import { webcrypto } from 'node:crypto';

import { ROLES } from './domain/roles';

import {
    PERMISSIONS,
    hasPermission
} from './domain/permissions';

import {
    REQUEST_STATUSES,
    canTransition
} from './domain/requestStatuses';

import {
    REQUEST_ACTIONS,
    canViewRequest,
    canPerformAction,
    applyRequestAction
} from './domain/requestRules';

import { findUserById } from './data/users';

import { createInitialRequests } from './data/requests';


const client = findUserById('client-1');

const specialist = findUserById('specialist-1');

const coordinator = findUserById('coordinator-1');

const S = REQUEST_STATUSES;

const A = REQUEST_ACTIONS;


const requestPayload = {

    title: 'Test consultation request',

    category: 'Personal Development',

    description: 'Testing specialist matching workflow.'
};


/* ==========================================
   1. Role-based permissions
   ========================================== */

describe('Role-based permissions', () => {

    it('allows clients to create requests', () => {

        expect(

            hasPermission(
                ROLES.CLIENT,
                PERMISSIONS.REQUEST_CREATE
            )

        ).toBe(true);
    });


    it('prevents specialists from assigning requests', () => {

        expect(

            hasPermission(
                ROLES.SPECIALIST,
                PERMISSIONS.REQUEST_ASSIGN
            )

        ).toBe(false);
    });


    it('rejects unknown roles', () => {

        expect(

            hasPermission(
                'unknown',
                PERMISSIONS.REQUEST_VIEW_ALL
            )

        ).toBe(false);
    });
});


/* ==========================================
   2. Request workflow
   ========================================== */

describe('Request workflow', () => {

    it('rejects invalid status transitions', () => {

        expect(

            canTransition(S.NEW, S.MATCHED)

        ).toBe(false);
    });


    it('prevents clients from viewing other requests', () => {

        const requests = createInitialRequests();

        const request = requests.find(
            item => item.id === 'request-102'
        );

        expect(

            canViewRequest(client, request)

        ).toBe(false);

        expect(

            canViewRequest(coordinator, request)

        ).toBe(true);
    });


    it('prevents unauthorized business actions', () => {

        const request = createInitialRequests()[0];

        expect(

            canPerformAction(
                client,
                request,
                A.REVIEW
            )

        ).toBe(false);
    });


    it('completes the entire matching workflow', () => {

        const original = createInitialRequests()[0];

        let request = applyRequestAction(
            coordinator,
            original,
            A.REVIEW
        );

        request = applyRequestAction(
            coordinator,
            request,
            A.ASSIGN,
            { specialist }
        );

        request = applyRequestAction(
            specialist,
            request,
            A.ACCEPT
        );

        request = applyRequestAction(
            client,
            request,
            A.CONFIRM
        );

        expect(request.status).toBe(S.MATCHED);

        expect(request.specialistId)
            .toBe(specialist.id);

        expect(request.history).toHaveLength(4);

        expect(original.status).toBe(S.NEW);

        expect(original.history).toHaveLength(0);
    });


    it('removes specialist access after rejection', () => {

        const request = createInitialRequests().find(
            item => item.id === 'request-103'
        );

        const updated = applyRequestAction(
            specialist,
            request,
            A.REJECT
        );

        expect(updated.status)
            .toBe(S.UNDER_REVIEW);

        expect(updated.specialistId).toBeNull();

        expect(
            canViewRequest(specialist, updated)
        ).toBe(false);
    });


    it('returns declined requests to the coordinator', () => {

        const request = createInitialRequests().find(
            item => item.id === 'request-104'
        );

        const owner = findUserById('client-2');

        const updated = applyRequestAction(
            owner,
            request,
            A.DECLINE
        );

        expect(updated.status)
            .toBe(S.UNDER_REVIEW);

        expect(updated.specialistId).toBeNull();

        expect(
            canViewRequest(coordinator, updated)
        ).toBe(true);
    });
});


/* ==========================================
   3. Mock API integration
   ========================================== */

describe('Mock API integration', () => {

    let api;


    beforeEach(async () => {

        vi.resetModules();

        vi.useFakeTimers();

        const storage = new Map();

        vi.stubGlobal('localStorage', {

            getItem: key =>
                storage.get(key) ?? null,

            setItem: (key, value) =>
                storage.set(key, String(value)),

            removeItem: key =>
                storage.delete(key),

            clear: () =>
                storage.clear()
        });

        vi.stubGlobal('crypto', webcrypto);

        const module = await import('./api/mockApi');

        api = module.mockApi;
    });


    afterEach(() => {

        vi.useRealTimers();

        vi.unstubAllGlobals();
    });


    /**
     * Complete simulated API delays
     * without waiting in real time.
     */
    async function run(promise) {

        const result = promise.then(

            value => ({ value }),

            error => ({ error })
        );

        await vi.runAllTimersAsync();

        const outcome = await result;

        if ('error' in outcome) {

            throw outcome.error;
        }

        return outcome.value;
    }


    it('creates and persists a client request', async () => {

        await run(api.signIn('client-1'));

        const request = await run(

            api.createRequest(requestPayload)
        );

        expect(request.clientId).toBe('client-1');

        expect(request.status).toBe(S.NEW);

        // Simulate an application reload.

        vi.resetModules();

        const module = await import('./api/mockApi');

        api = module.mockApi;

        const session = await run(api.getSession());

        expect(session.id).toBe('client-1');

        const requests = await run(api.getRequests());

        expect(

            requests.some(item => item.id === request.id)

        ).toBe(true);
    });


    it('rejects invalid request data', async () => {

        await run(api.signIn('client-1'));

        await expect(

            run(api.createRequest({

                ...requestPayload,

                title: 'A'

            }))

        ).rejects.toThrow('Title');
    });


    it('prevents access to another client request', async () => {

        await run(api.signIn('client-1'));

        await expect(

            run(api.getRequest('request-102'))

        ).rejects.toThrow('access denied');
    });


    it('rejects unavailable specialist assignments', async () => {

        await run(api.signIn('coordinator-1'));

        await expect(

            run(api.performRequestAction(

                'request-102',

                A.ASSIGN,

                { specialistId: 'specialist-3' }
            ))

        ).rejects.toThrow('unavailable');
    });


    it('isolates personal notes between accounts', async () => {

        await run(api.signIn('client-1'));

        const note = await run(

            api.createNote({

                title: 'Personal note',

                content: 'Demonstration content.'
            })
        );

        await api.signOut();

        await run(api.signIn('client-2'));

        const notes = await run(api.getNotes());

        expect(notes).toHaveLength(0);

        await expect(

            run(api.deleteNote(note.id))

        ).rejects.toThrow('access denied');
    });


    it('rejects pending operations after session changes', async () => {

        await run(api.signIn('client-1'));

        const pendingRequest =
            api.createRequest(requestPayload);

        await api.signOut();

        await expect(

            run(pendingRequest)

        ).rejects.toThrow('session has changed');
    });


    it('updates profile information', async () => {

        await run(api.signIn('client-1'));

        const user = await run(

            api.updateProfile({

                firstName: 'Alice',

                lastName: 'Brown'
            })
        );

        expect(user.firstName).toBe('Alice');

        expect(user.lastName).toBe('Brown');

        expect(user.initials).toBe('AB');

        expect(user.role).toBe(ROLES.CLIENT);
    });
});