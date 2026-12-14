import { createSlice } from '@reduxjs/toolkit';

import {
    initializeSessionRequest,
    signInRequest,
    signOutRequest,
    resetDemoRequest
} from './authSlice';


const initialState = {

    items: [],

    listStatus: 'idle',

    listError: null,

    selectedRequest: null,

    selectedRequestId: null,

    detailStatus: 'idle',

    detailError: null,

    createStatus: 'idle',

    createError: null,

    createdRequestId: null,

    actionStatus: 'idle',

    actionError: null
};


/**
 * Insert or update a request in the collection.
 */
function upsertRequest(state, request) {

    const index = state.items.findIndex(

        item => item.id === request.id
    );

    if (index === -1) {

        state.items.unshift(request);

    } else {

        state.items[index] = request;
    }
}


const requestsSlice = createSlice({

    name: 'requests',

    initialState,

    reducers: {

        /* ==========================================
           1. Request list
           ========================================== */

        loadRequestsRequest(state) {

            state.listStatus = 'loading';

            state.listError = null;
        },

        loadRequestsSuccess(state, action) {

            state.items = action.payload;

            state.listStatus = 'success';

            state.listError = null;
        },

        loadRequestsFailure(state, action) {

            state.listStatus = 'error';

            state.listError = action.payload;
        },


        /* ==========================================
           2. Request details
           ========================================== */

        loadRequestRequest(state, action) {

            state.selectedRequestId = action.payload;

            state.selectedRequest = null;

            state.detailStatus = 'loading';

            state.detailError = null;
        },

        loadRequestSuccess(state, action) {

            const request = action.payload;

            if (
                state.selectedRequestId !== request.id
            ) {
                return;
            }

            state.selectedRequest = request;

            state.detailStatus = 'success';

            state.detailError = null;

            upsertRequest(state, request);
        },

        loadRequestFailure(state, action) {

            const { requestId, error } = action.payload;

            if (
                state.selectedRequestId !== requestId
            ) {
                return;
            }

            state.selectedRequest = null;

            state.detailStatus = 'error';

            state.detailError = error;
        },

        clearSelectedRequest(state) {

            state.selectedRequest = null;

            state.selectedRequestId = null;

            state.detailStatus = 'idle';

            state.detailError = null;
        },


        /* ==========================================
           3. Request creation
           ========================================== */

        createRequestRequest(state) {

            state.createStatus = 'loading';

            state.createError = null;

            state.createdRequestId = null;
        },

        createRequestSuccess(state, action) {

            const request = action.payload;

            upsertRequest(state, request);

            state.createdRequestId = request.id;

            state.createStatus = 'success';

            state.createError = null;
        },

        createRequestFailure(state, action) {

            state.createStatus = 'error';

            state.createError = action.payload;
        },

        clearCreateStatus(state) {

            state.createStatus = 'idle';

            state.createError = null;

            state.createdRequestId = null;
        },


        /* ==========================================
           4. Business actions
           ========================================== */

        performActionRequest(state) {

            state.actionStatus = 'loading';

            state.actionError = null;
        },

        performActionSuccess(state, action) {

            const {
                requestId,
                request
            } = action.payload;

            if (request === null) {

                // The current user no longer has
                // access to this request.

                state.items = state.items.filter(

                    item => item.id !== requestId
                );

                if (
                    state.selectedRequestId === requestId
                ) {

                    state.selectedRequest = null;

                    state.selectedRequestId = null;

                    state.detailStatus = 'idle';
                }

            } else {

                upsertRequest(state, request);

                if (
                    state.selectedRequestId === requestId
                ) {

                    state.selectedRequest = request;

                    state.detailStatus = 'success';
                }
            }

            state.actionStatus = 'success';

            state.actionError = null;
        },

        performActionFailure(state, action) {

            state.actionStatus = 'error';

            state.actionError = action.payload;
        },

        clearActionStatus(state) {

            state.actionStatus = 'idle';

            state.actionError = null;
        }
    },


    /* ==========================================
       5. Session lifecycle
       ========================================== */

    extraReducers: builder => {

        builder

            .addCase(
                initializeSessionRequest,
                () => initialState
            )

            .addCase(
                signInRequest,
                () => initialState
            )

            .addCase(
                signOutRequest,
                () => initialState
            )

            .addCase(
                resetDemoRequest,
                () => initialState
            );
    }
});


/* ==========================================
   6. Action exports
   ========================================== */

export const {

    loadRequestsRequest,
    loadRequestsSuccess,
    loadRequestsFailure,

    loadRequestRequest,
    loadRequestSuccess,
    loadRequestFailure,
    clearSelectedRequest,

    createRequestRequest,
    createRequestSuccess,
    createRequestFailure,
    clearCreateStatus,

    performActionRequest,
    performActionSuccess,
    performActionFailure,
    clearActionStatus

} = requestsSlice.actions;


/* ==========================================
   7. Selectors
   ========================================== */

export const selectRequests = state =>
    state.requests.items;

export const selectRequestsStatus = state =>
    state.requests.listStatus;

export const selectRequestsError = state =>
    state.requests.listError;

export const selectSelectedRequest = state =>
    state.requests.selectedRequest;

export const selectSelectedRequestId = state =>
    state.requests.selectedRequestId;

export const selectRequestDetailStatus = state =>
    state.requests.detailStatus;

export const selectRequestDetailError = state =>
    state.requests.detailError;

export const selectCreateRequestStatus = state =>
    state.requests.createStatus;

export const selectCreateRequestError = state =>
    state.requests.createError;

export const selectCreatedRequestId = state =>
    state.requests.createdRequestId;

export const selectRequestActionStatus = state =>
    state.requests.actionStatus;

export const selectRequestActionError = state =>
    state.requests.actionError;


export default requestsSlice.reducer;