import {
    DEMO_USERS,
    getFullName
} from '../data/users';

import {
    createInitialRequests,
    REQUEST_CATEGORIES
} from '../data/requests';

import { ROLES } from '../domain/roles';

import {
    PERMISSIONS,
    hasPermission
} from '../domain/permissions';

import {
    REQUEST_ACTIONS,
    canViewRequest,
    getVisibleRequests,
    applyRequestAction
} from '../domain/requestRules';

import {
    REQUEST_STATUSES
} from '../domain/requestStatuses';


const STORAGE_KEY = 'nwp-client-portal-v1';

const REQUEST_DELAY = 400;


/* ==========================================
   1. Database and persistence
   ========================================== */

function createInitialState() {

    return {
        users: structuredClone(DEMO_USERS),

        requests: createInitialRequests(),

        notes: [],

        sessionUserId: null
    };
}


function loadDatabase() {

    try {

        const raw = localStorage.getItem(
            STORAGE_KEY
        );

        if (raw) {

            const parsed = JSON.parse(raw);

            if (
                parsed
                && Array.isArray(parsed.users)
                && Array.isArray(parsed.requests)
                && Array.isArray(parsed.notes)
            ) {
                return parsed;
            }
        }

    } catch (error) {

        console.warn(
            'Unable to restore demo data.',
            error
        );
    }

    return createInitialState();
}


let database = loadDatabase();

let sessionRevision = 0;


function saveDatabase(nextDatabase) {

    database = nextDatabase;

    try {

        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(database)
        );

    } catch (error) {

        console.warn(
            'Unable to persist demo data.',
            error
        );
    }
}


/* ==========================================
   2. Utility functions
   ========================================== */

function delay(milliseconds = REQUEST_DELAY) {

    return new Promise(resolve => {

        setTimeout(resolve, milliseconds);
    });
}


function findUser(userId) {

    return database.users.find(
        user => user.id === userId
    ) ?? null;
}


function findRequest(requestId) {

    return database.requests.find(
        request => request.id === requestId
    ) ?? null;
}


function getSessionUser() {

    return findUser(
        database.sessionUserId
    );
}


function requireSessionUser() {

    const user = getSessionUser();

    if (!user) {

        throw new Error(
            'Authentication required.'
        );
    }

    return user;
}


function requirePermission(user, permission) {

    if (!hasPermission(user.role, permission)) {

        throw new Error(
            'Access denied.'
        );
    }
}


function validateText(
    value,
    field,
    minLength,
    maxLength
) {

    if (typeof value !== 'string') {

        throw new Error(
            `Invalid ${field}.`
        );
    }

    const normalized = value.trim();

    if (
        normalized.length < minLength
        || normalized.length > maxLength
    ) {

        throw new Error(
            `${field} must contain between `
            + `${minLength} and ${maxLength} characters.`
        );
    }

    return normalized;
}


/**
 * Execute an operation within the current session.
 * Reject operations belonging to an outdated session.
 */
async function withSession(operation) {

    const user = requireSessionUser();

    const revision = sessionRevision;

    await delay();

    if (
        revision !== sessionRevision
        || database.sessionUserId !== user.id
    ) {

        throw new Error(
            'The user session has changed.'
        );
    }

    return structuredClone(
        operation(requireSessionUser())
    );
}


/**
 * Add display names to a request.
 */
function enrichRequest(request) {

    return {

        ...request,

        clientName: getFullName(
            findUser(request.clientId)
        ),

        specialistName: request.specialistId

            ? getFullName(
                findUser(request.specialistId)
            )

            : null
    };
}


/* ==========================================
   3. Authentication and session
   ========================================== */

async function signIn(userId) {

    const user = findUser(userId);

    if (!user) {

        throw new Error(
            'User not found.'
        );
    }

    const revision = ++sessionRevision;

    await delay();

    if (revision !== sessionRevision) {

        throw new Error(
            'Sign-in request is outdated.'
        );
    }

    sessionRevision++;

    saveDatabase({

        ...database,

        sessionUserId: user.id
    });

    return structuredClone(
        findUser(userId)
    );
}


async function signOut() {

    sessionRevision++;

    saveDatabase({

        ...database,

        sessionUserId: null
    });

    return null;
}


async function getSession() {

    await delay();

    return structuredClone(
        getSessionUser()
    );
}


async function getDemoUsers() {

    await delay();

    return structuredClone(
        database.users
    );
}


/* ==========================================
   4. Request management
   ========================================== */

async function getRequests() {

    return withSession(user => {

        return getVisibleRequests(
            user,
            database.requests
        ).map(enrichRequest);
    });
}


async function getRequest(requestId) {

    return withSession(user => {

        const request = findRequest(requestId);

        if (
            !request
            || !canViewRequest(user, request)
        ) {

            throw new Error(
                'Request not found or access denied.'
            );
        }

        return enrichRequest(request);
    });
}


async function createRequest(payload) {

    return withSession(user => {

        requirePermission(
            user,
            PERMISSIONS.REQUEST_CREATE
        );

        const title = validateText(
            payload?.title,
            'Title',
            5,
            100
        );

        const description = validateText(
            payload?.description,
            'Description',
            10,
            1000
        );

        const category = payload?.category;

        if (!REQUEST_CATEGORIES.includes(category)) {

            throw new Error(
                'Invalid request category.'
            );
        }

        const timestamp = new Date().toISOString();

        const request = {

            id: crypto.randomUUID(),

            clientId: user.id,

            specialistId: null,

            title,

            description,

            category,

            status: REQUEST_STATUSES.NEW,

            createdAt: timestamp,

            updatedAt: timestamp,

            history: []
        };

        saveDatabase({

            ...database,

            requests: [
                request,
                ...database.requests
            ]
        });

        return enrichRequest(request);
    });
}


async function performRequestAction(
    requestId,
    action,
    payload = {}
) {

    return withSession(user => {

        const request = findRequest(requestId);

        if (
            !request
            || !canViewRequest(user, request)
        ) {

            throw new Error(
                'Request not found or access denied.'
            );
        }

        let actionPayload = {};

        // Validate the assigned specialist.

        if (action === REQUEST_ACTIONS.ASSIGN) {

            const specialist = findUser(
                payload.specialistId
            );

            if (
                !specialist
                || specialist.role !== ROLES.SPECIALIST
                || specialist.available !== true
            ) {

                throw new Error(
                    'The selected specialist is unavailable.'
                );
            }

            actionPayload = {
                specialist
            };
        }

        const updatedRequest = applyRequestAction(
            user,
            request,
            action,
            actionPayload
        );

        saveDatabase({

            ...database,

            requests: database.requests.map(item =>

                item.id === requestId

                    ? updatedRequest

                    : item
            )
        });

        return enrichRequest(updatedRequest);
    });
}


/* ==========================================
   5. Specialist catalog
   ========================================== */

async function getSpecialists() {

    return withSession(user => {

        requirePermission(
            user,
            PERMISSIONS.SPECIALISTS_VIEW
        );

        return database.users.filter(

            item => item.role === ROLES.SPECIALIST
        );
    });
}


/* ==========================================
   6. User profile
   ========================================== */

async function updateProfile(payload) {

    return withSession(user => {

        requirePermission(
            user,
            PERMISSIONS.PROFILE_EDIT
        );

        const firstName = validateText(
            payload?.firstName,
            'First name',
            2,
            50
        );

        const lastName = validateText(
            payload?.lastName,
            'Last name',
            2,
            50
        );

        const updatedUser = {

            ...user,

            firstName,

            lastName,

            initials: (
                firstName.charAt(0)
                + lastName.charAt(0)
            ).toUpperCase()
        };

        saveDatabase({

            ...database,

            users: database.users.map(item =>

                item.id === user.id

                    ? updatedUser

                    : item
            )
        });

        return updatedUser;
    });
}


/* ==========================================
   7. Personal notes
   ========================================== */

async function getNotes() {

    return withSession(user => {

        requirePermission(
            user,
            PERMISSIONS.NOTES_MANAGE
        );

        return database.notes.filter(

            note => note.userId === user.id
        );
    });
}


async function createNote(payload) {

    return withSession(user => {

        requirePermission(
            user,
            PERMISSIONS.NOTES_MANAGE
        );

        const title = validateText(
            payload?.title,
            'Note title',
            2,
            100
        );

        const content = validateText(
            payload?.content,
            'Note content',
            1,
            2000
        );

        const note = {

            id: crypto.randomUUID(),

            userId: user.id,

            title,

            content,

            createdAt: new Date().toISOString()
        };

        saveDatabase({

            ...database,

            notes: [
                note,
                ...database.notes
            ]
        });

        return note;
    });
}


async function deleteNote(noteId) {

    return withSession(user => {

        requirePermission(
            user,
            PERMISSIONS.NOTES_MANAGE
        );

        const note = database.notes.find(

            item => item.id === noteId
                && item.userId === user.id
        );

        if (!note) {

            throw new Error(
                'Note not found or access denied.'
            );
        }

        saveDatabase({

            ...database,

            notes: database.notes.filter(

                item => item.id !== noteId
            )
        });

        return noteId;
    });
}


/* ==========================================
   8. Demo reset
   ========================================== */

async function resetDemo() {

    sessionRevision++;

    saveDatabase(
        createInitialState()
    );

    return null;
}


/* ==========================================
   9. Public API
   ========================================== */

export const mockApi = {

    signIn,

    signOut,

    getSession,

    getDemoUsers,

    getRequests,

    getRequest,

    createRequest,

    performRequestAction,

    getSpecialists,

    updateProfile,

    getNotes,

    createNote,

    deleteNote,

    resetDemo
};