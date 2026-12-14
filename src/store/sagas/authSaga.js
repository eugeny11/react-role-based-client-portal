import {
    all,
    call,
    put,
    take,
    race,
    takeLatest,
    takeLeading
} from 'redux-saga/effects';

import { mockApi } from '../../api/mockApi';

import {
    initializeSessionRequest,
    initializeSessionSuccess,
    initializeSessionFailure,

    signInRequest,
    signInSuccess,
    signInFailure,

    signOutRequest,
    signOutSuccess,
    signOutFailure,

    loadDemoUsersRequest,
    loadDemoUsersSuccess,
    loadDemoUsersFailure,

    updateProfileRequest,
    updateProfileSuccess,
    updateProfileFailure,

    resetDemoRequest,
    resetDemoSuccess,
    resetDemoFailure

} from '../authSlice';


/* ==========================================
   1. Session lifecycle actions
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
   2. Session initialization
   ========================================== */

function* initializeSessionWorker() {

    try {

        const user = yield call(
            mockApi.getSession
        );

        yield put(
            initializeSessionSuccess(user)
        );

    } catch (error) {

        yield put(
            initializeSessionFailure(
                getErrorMessage(error)
            )
        );
    }
}


/* ==========================================
   3. Sign in
   ========================================== */

function* signInWorker(action) {

    try {

        const user = yield call(

            mockApi.signIn,

            action.payload
        );

        yield put(
            signInSuccess(user)
        );

    } catch (error) {

        // Remove any previous demo session
        // after a failed sign-in attempt.

        yield call(mockApi.signOut);

        yield put(
            signInFailure(
                getErrorMessage(error)
            )
        );
    }
}


/* ==========================================
   4. Sign out
   ========================================== */

function* signOutWorker() {

    try {

        yield call(
            mockApi.signOut
        );

        yield put(
            signOutSuccess()
        );

    } catch (error) {

        yield put(
            signOutFailure(
                getErrorMessage(error)
            )
        );
    }
}


/* ==========================================
   5. Load demo users
   ========================================== */

function* loadDemoUsersWorker() {

    try {

        const { users, reset } = yield race({

            users: call(
                mockApi.getDemoUsers
            ),

            reset: take(
                resetDemoRequest.type
            )
        });

        if (reset) {
            return;
        }

        yield put(
            loadDemoUsersSuccess(users)
        );

    } catch (error) {

        yield put(
            loadDemoUsersFailure(
                getErrorMessage(error)
            )
        );
    }
}


/* ==========================================
   6. Profile update
   ========================================== */

function* updateProfileWorker(action) {

    try {

        const {
            user,
            sessionChanged
        } = yield race({

            user: call(

                mockApi.updateProfile,

                action.payload
            ),

            sessionChanged: take(
                SESSION_ACTIONS
            )
        });

        if (sessionChanged) {
            return;
        }

        yield put(
            updateProfileSuccess(user)
        );

    } catch (error) {

        yield put(
            updateProfileFailure(
                getErrorMessage(error)
            )
        );
    }
}


/* ==========================================
   7. Demo reset
   ========================================== */

function* resetDemoWorker() {

    try {

        yield call(
            mockApi.resetDemo
        );

        yield put(
            resetDemoSuccess()
        );

    } catch (error) {

        yield put(
            resetDemoFailure(
                getErrorMessage(error)
            )
        );
    }
}


/* ==========================================
   8. Session lifecycle handler
   ========================================== */

function* sessionWorker(action) {

    switch (action.type) {

        case initializeSessionRequest.type:

            yield call(
                initializeSessionWorker
            );

            break;


        case signInRequest.type:

            yield call(
                signInWorker,
                action
            );

            break;


        case signOutRequest.type:

            yield call(
                signOutWorker
            );

            break;


        case resetDemoRequest.type:

            yield call(
                resetDemoWorker
            );

            break;


        default:

            break;
    }
}


/* ==========================================
   9. Auth saga watchers
   ========================================== */

export default function* authSaga() {

    yield all([

        takeLatest(

            SESSION_ACTIONS,

            sessionWorker
        ),

        takeLatest(

            loadDemoUsersRequest.type,

            loadDemoUsersWorker
        ),

        takeLeading(

            updateProfileRequest.type,

            updateProfileWorker
        )
    ]);
}