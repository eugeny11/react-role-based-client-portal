import {
    all,
    fork
} from 'redux-saga/effects';

import authSaga from './authSaga';

import requestsSaga from './requestsSaga';

import notesSaga from './notesSaga';

import specialistsSaga from './specialistsSaga';


/**
 * Start all application sagas.
 */
export default function* rootSaga() {

    yield all([

        fork(authSaga),

        fork(requestsSaga),

        fork(notesSaga),

        fork(specialistsSaga)
    ]);
}