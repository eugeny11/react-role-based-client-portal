import { createSlice } from '@reduxjs/toolkit';


const initialState = {

    user: null,

    status: 'idle',

    error: null,

    demoUsers: [],

    usersStatus: 'idle',

    usersError: null,

    profileStatus: 'idle',

    profileError: null
};


const authSlice = createSlice({

    name: 'auth',

    initialState,

    reducers: {

        /* ==========================================
           1. Session initialization
           ========================================== */

        initializeSessionRequest(state) {

            state.status = 'loading';

            state.error = null;

            state.user = null;
        },

        initializeSessionSuccess(state, action) {

            state.user = action.payload;

            state.status = state.user
                ? 'authenticated'
                : 'anonymous';

            state.error = null;
        },

        initializeSessionFailure(state, action) {

            state.user = null;

            state.status = 'anonymous';

            state.error = action.payload;
        },


        /* ==========================================
           2. Sign in
           ========================================== */

        signInRequest(state) {

            state.user = null;

            state.status = 'loading';

            state.error = null;

            state.profileStatus = 'idle';

            state.profileError = null;
        },

        signInSuccess(state, action) {

            state.user = action.payload;

            state.status = 'authenticated';

            state.error = null;
        },

        signInFailure(state, action) {

            state.user = null;

            state.status = 'anonymous';

            state.error = action.payload;
        },


        /* ==========================================
           3. Sign out
           ========================================== */

        signOutRequest(state) {

            state.user = null;

            state.status = 'loading';

            state.error = null;

            state.profileStatus = 'idle';

            state.profileError = null;
        },

        signOutSuccess(state) {

            state.user = null;

            state.status = 'anonymous';

            state.error = null;
        },

        signOutFailure(state, action) {

            state.user = null;

            state.status = 'anonymous';

            state.error = action.payload;
        },


        /* ==========================================
           4. Demo users
           ========================================== */

        loadDemoUsersRequest(state) {

            state.usersStatus = 'loading';

            state.usersError = null;
        },

        loadDemoUsersSuccess(state, action) {

            state.demoUsers = action.payload;

            state.usersStatus = 'success';
        },

        loadDemoUsersFailure(state, action) {

            state.usersStatus = 'error';

            state.usersError = action.payload;
        },


        /* ==========================================
           5. Profile management
           ========================================== */

        updateProfileRequest(state) {

            state.profileStatus = 'loading';

            state.profileError = null;
        },

        updateProfileSuccess(state, action) {

            const updatedUser = action.payload;

            if (state.user?.id !== updatedUser.id) {
                return;
            }

            state.user = updatedUser;

            state.profileStatus = 'success';

            state.profileError = null;

            state.demoUsers = state.demoUsers.map(

                user => user.id === updatedUser.id

                    ? updatedUser

                    : user
            );
        },

        updateProfileFailure(state, action) {

            state.profileStatus = 'error';

            state.profileError = action.payload;
        },


        /* ==========================================
           6. Demo reset
           ========================================== */

        resetDemoRequest(state) {

            state.user = null;

            state.status = 'loading';

            state.error = null;

            state.profileStatus = 'idle';

            state.profileError = null;

            state.demoUsers = [];

            state.usersStatus = 'idle';

            state.usersError = null;
        },

        resetDemoSuccess() {

            return {

                ...initialState,

                status: 'anonymous'
            };
        },

        resetDemoFailure(state, action) {

            state.status = 'anonymous';

            state.error = action.payload;
        },


        /* ==========================================
           7. Error management
           ========================================== */

        clearAuthError(state) {

            state.error = null;
        },

        clearProfileStatus(state) {

            state.profileStatus = 'idle';

            state.profileError = null;
        }
    }
});


/* ==========================================
   8. Action exports
   ========================================== */

export const {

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
    resetDemoFailure,

    clearAuthError,
    clearProfileStatus

} = authSlice.actions;


/* ==========================================
   9. Selectors
   ========================================== */

export const selectCurrentUser = state =>
    state.auth.user;

export const selectAuthStatus = state =>
    state.auth.status;

export const selectAuthError = state =>
    state.auth.error;

export const selectIsAuthenticated = state =>
    state.auth.status === 'authenticated'
        && state.auth.user !== null;

export const selectCurrentRole = state =>
    state.auth.user?.role ?? null;

export const selectDemoUsers = state =>
    state.auth.demoUsers;

export const selectDemoUsersStatus = state =>
    state.auth.usersStatus;

export const selectDemoUsersError = state =>
    state.auth.usersError;

export const selectProfileStatus = state =>
    state.auth.profileStatus;

export const selectProfileError = state =>
    state.auth.profileError;


export default authSlice.reducer;