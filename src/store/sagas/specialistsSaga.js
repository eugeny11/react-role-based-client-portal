import {
    call,
    put,
    take,
    race,
    select,
    takeLatest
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
    loadSpecialistsRequest,
    loadSpecialistsSuccess,
    loadSpecialistsFailure
} from '../specialistsSlice';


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
   2. Load specialists
   ========================================== */

function* loadSpecialistsWorker() {

    try {

        const user = yield select(
            selectCurrentUser
        );

        if (!user) {

            throw new Error(
                'Authentication required.'
            );
        }


        const {
            specialists,
            sessionChanged
        } = yield race({

            specialists: call(
                mockApi.getSpecialists
            ),

            sessionChanged: take(
                SESSION_ACTIONS
            )
        });


        if (sessionChanged) {
            return;
        }


        yield put(
            loadSpecialistsSuccess(specialists)
        );

    } catch (error) {

        yield put(

            loadSpecialistsFailure(
                getErrorMessage(error)
            )
        );
    }
}


/* ==========================================
   3. Specialists saga watcher
   ========================================== */

export default function* specialistsSaga() {

    yield takeLatest(

        loadSpecialistsRequest.type,

        loadSpecialistsWorker
    );
}