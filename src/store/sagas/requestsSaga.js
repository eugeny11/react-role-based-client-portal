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
    canViewRequest
} from '../../domain/requestRules';

import {
    initializeSessionRequest,
    signInRequest,
    signOutRequest,
    resetDemoRequest,
    selectCurrentUser
} from '../authSlice';

import {
    loadRequestsRequest,
    loadRequestsSuccess,
    loadRequestsFailure,

    loadRequestRequest,
    loadRequestSuccess,
    loadRequestFailure,

    createRequestRequest,
    createRequestSuccess,
    createRequestFailure,

    performActionRequest,
    performActionSuccess,
    performActionFailure

} from '../requestsSlice';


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

/**
 * Execute an API operation within
 * the current user session.
 */
function* callWithSession(apiMethod, ...args) {

    const user = yield select(
        selectCurrentUser
    );

    if (!user) {

        throw new Error(
            'Authentication required.'
        );
    }

    const {
        result,
        sessionChanged
    } = yield race({

        result: call(
            apiMethod,
            ...args
        ),

        sessionChanged: take(
            SESSION_ACTIONS
        )
    });

    return {

        result,

        sessionChanged,

        user
    };
}


/* ==========================================
   3. Load request collection
   ========================================== */

function* loadRequestsWorker() {

    try {

        const {
            result,
            sessionChanged
        } = yield call(

            callWithSession,

            mockApi.getRequests
        );

        if (sessionChanged) {
            return;
        }

        yield put(
            loadRequestsSuccess(result)
        );

    } catch (error) {

        yield put(
            loadRequestsFailure(
                getErrorMessage(error)
            )
        );
    }
}


/* ==========================================
   4. Load request details
   ========================================== */

function* loadRequestWorker(action) {

    const requestId = action.payload;

    try {

        const {
            result,
            sessionChanged
        } = yield call(

            callWithSession,

            mockApi.getRequest,

            requestId
        );

        if (sessionChanged) {
            return;
        }

        yield put(
            loadRequestSuccess(result)
        );

    } catch (error) {

        yield put(

            loadRequestFailure({

                requestId,

                error: getErrorMessage(error)
            })
        );
    }
}


/* ==========================================
   5. Create request
   ========================================== */

function* createRequestWorker(action) {

    try {

        const {
            result,
            sessionChanged
        } = yield call(

            callWithSession,

            mockApi.createRequest,

            action.payload
        );

        if (sessionChanged) {
            return;
        }

        yield put(
            createRequestSuccess(result)
        );

    } catch (error) {

        yield put(
            createRequestFailure(
                getErrorMessage(error)
            )
        );
    }
}


/* ==========================================
   6. Execute business action
   ========================================== */

function* performActionWorker(action) {

    try {

        const {
            requestId,

            action: requestAction,

            payload = {}

        } = action.payload;


        const {
            result: updatedRequest,

            sessionChanged,

            user

        } = yield call(

            callWithSession,

            mockApi.performRequestAction,

            requestId,

            requestAction,

            payload
        );


        if (sessionChanged) {
            return;
        }


        // Check whether the user still has
        // access to the updated request.

        const hasAccess = canViewRequest(

            user,

            updatedRequest
        );


        yield put(

            performActionSuccess({

                requestId,

                request: hasAccess

                    ? updatedRequest

                    : null
            })
        );

    } catch (error) {

        yield put(

            performActionFailure(
                getErrorMessage(error)
            )
        );
    }
}


/* ==========================================
   7. Request saga watchers
   ========================================== */

export default function* requestsSaga() {

    yield all([

        takeLatest(

            loadRequestsRequest.type,

            loadRequestsWorker
        ),

        takeLatest(

            loadRequestRequest.type,

            loadRequestWorker
        ),

        takeLeading(

            createRequestRequest.type,

            createRequestWorker
        ),

        takeLeading(

            performActionRequest.type,

            performActionWorker
        )
    ]);
}