import {
    createSlice,
    createSelector
} from '@reduxjs/toolkit';

import {
    initializeSessionRequest,
    signInRequest,
    signOutRequest,
    resetDemoRequest
} from './authSlice';


const initialState = {

    items: [],

    status: 'idle',

    error: null
};


const specialistsSlice = createSlice({

    name: 'specialists',

    initialState,

    reducers: {

        /* ==========================================
           1. Load specialists
           ========================================== */

        loadSpecialistsRequest(state) {

            state.status = 'loading';

            state.error = null;
        },

        loadSpecialistsSuccess(state, action) {

            state.items = action.payload;

            state.status = 'success';

            state.error = null;
        },

        loadSpecialistsFailure(state, action) {

            state.status = 'error';

            state.error = action.payload;
        },


        /* ==========================================
           2. Error management
           ========================================== */

        clearSpecialistsError(state) {

            state.error = null;
        }
    },


    /* ==========================================
       3. Session lifecycle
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
   4. Action exports
   ========================================== */

export const {

    loadSpecialistsRequest,

    loadSpecialistsSuccess,

    loadSpecialistsFailure,

    clearSpecialistsError

} = specialistsSlice.actions;


/* ==========================================
   5. Basic selectors
   ========================================== */

export const selectSpecialists = state =>
    state.specialists.items;

export const selectSpecialistsStatus = state =>
    state.specialists.status;

export const selectSpecialistsError = state =>
    state.specialists.error;


/* ==========================================
   6. Memoized selectors
   ========================================== */

export const selectAvailableSpecialists =
    createSelector(

        [selectSpecialists],

        specialists => specialists.filter(

            specialist =>
                specialist.available === true
        )
    );


export const selectUnavailableSpecialists =
    createSelector(

        [selectSpecialists],

        specialists => specialists.filter(

            specialist =>
                specialist.available !== true
        )
    );


export const selectSpecialistsSummary =
    createSelector(

        [
            selectSpecialists,

            selectAvailableSpecialists,

            selectUnavailableSpecialists
        ],

        (all, available, unavailable) => ({

            total: all.length,

            available: available.length,

            unavailable: unavailable.length
        })
    );


export default specialistsSlice.reducer;