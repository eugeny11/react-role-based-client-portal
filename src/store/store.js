import { configureStore } from '@reduxjs/toolkit';

import createSagaMiddleware from 'redux-saga';

import authReducer from './authSlice';

import requestsReducer from './requestsSlice';

import notesReducer from './notesSlice';

import specialistsReducer from './specialistsSlice';

import rootSaga from './sagas/rootSaga';


/* ==========================================
   1. Saga middleware
   ========================================== */

const sagaMiddleware = createSagaMiddleware();


/* ==========================================
   2. Redux Store configuration
   ========================================== */

export const store = configureStore({

    reducer: {

        auth: authReducer,

        requests: requestsReducer,

        notes: notesReducer,

        specialists: specialistsReducer
    },

    middleware: getDefaultMiddleware =>

        getDefaultMiddleware({

            thunk: false

        }).concat(sagaMiddleware),

    devTools: import.meta.env.DEV
});


/* ==========================================
   3. Start root saga
   ========================================== */

sagaMiddleware.run(rootSaga);


export default store;