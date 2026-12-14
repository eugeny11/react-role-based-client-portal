import {
    all,
    call,
    put,
    take,
    race,
    select,
    takeLatest,
    takeLeading
} from 'redux-saga/effects';

import { mockApi } from '../../api/mockApi';

import {
    initializeSessionRequest,
    signInRequest,
    signOutRequest,
    resetDemoRequest,
    selectCurrentUser
} from '../authSlice';

import {
    loadNotesRequest,
    loadNotesSuccess,
    loadNotesFailure,

    createNoteRequest,
    createNoteSuccess,
    createNoteFailure,

    deleteNoteRequest,
    deleteNoteSuccess,
    deleteNoteFailure

} from '../notesSlice';


/* ==========================================
   1. Session lifecycle
   ========================================== */

const SESSION_ACTIONS = [

    initializeSessionRequest.type,

    signInRequest.type,

    signOutRequest.type,

    resetDemoRequest.type
];


function getErrorMessage(error) {

    return error instanceof Error

        ? error.message

        : 'An unexpected error occurred.';
}


/* ==========================================
   2. Session-aware API execution
   ========================================== */

function* callWithSession(apiMethod, ...args) {

    const user = yield select(
        selectCurrentUser
    );

    if (!user) {

        throw new Error(
            'Authentication required.'
        );
    }

    return yield race({

        result: call(
            apiMethod,
            ...args
        ),

        sessionChanged: take(
            SESSION_ACTIONS
        )
    });
}


/* ==========================================
   3. Load personal notes
   ========================================== */

function* loadNotesWorker() {

    try {

        const {
            result,
            sessionChanged
        } = yield call(

            callWithSession,

            mockApi.getNotes
        );

        if (sessionChanged) {
            return;
        }

        yield put(
            loadNotesSuccess(result)
        );

    } catch (error) {

        yield put(
            loadNotesFailure(
                getErrorMessage(error)
            )
        );
    }
}


/* ==========================================
   4. Create personal note
   ========================================== */

function* createNoteWorker(action) {

    try {

        const {
            result,
            sessionChanged
        } = yield call(

            callWithSession,

            mockApi.createNote,

            action.payload
        );

        if (sessionChanged) {
            return;
        }

        yield put(
            createNoteSuccess(result)
        );

    } catch (error) {

        yield put(
            createNoteFailure(
                getErrorMessage(error)
            )
        );
    }
}


/* ==========================================
   5. Delete personal note
   ========================================== */

function* deleteNoteWorker(action) {

    try {

        const {
            result,
            sessionChanged
        } = yield call(

            callWithSession,

            mockApi.deleteNote,

            action.payload
        );

        if (sessionChanged) {
            return;
        }

        yield put(
            deleteNoteSuccess(result)
        );

    } catch (error) {

        yield put(
            deleteNoteFailure(
                getErrorMessage(error)
            )
        );
    }
}


/* ==========================================
   6. Notes saga watchers
   ========================================== */

export default function* notesSaga() {

    yield all([

        takeLatest(

            loadNotesRequest.type,

            loadNotesWorker
        ),

        takeLeading(

            createNoteRequest.type,

            createNoteWorker
        ),

        takeLeading(

            deleteNoteRequest.type,

            deleteNoteWorker
        )
    ]);
}