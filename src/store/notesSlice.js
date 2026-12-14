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

    createStatus: 'idle',

    createError: null,

    deleteStatus: 'idle',

    deleteError: null,

    deletingNoteId: null
};


const notesSlice = createSlice({

    name: 'notes',

    initialState,

    reducers: {

        /* ==========================================
           1. Load notes
           ========================================== */

        loadNotesRequest(state) {

            state.listStatus = 'loading';

            state.listError = null;
        },

        loadNotesSuccess(state, action) {

            state.items = action.payload;

            state.listStatus = 'success';

            state.listError = null;
        },

        loadNotesFailure(state, action) {

            state.listStatus = 'error';

            state.listError = action.payload;
        },


        /* ==========================================
           2. Create note
           ========================================== */

        createNoteRequest(state) {

            state.createStatus = 'loading';

            state.createError = null;
        },

        createNoteSuccess(state, action) {

            const note = action.payload;

            const exists = state.items.some(

                item => item.id === note.id
            );

            if (!exists) {

                state.items.unshift(note);
            }

            state.createStatus = 'success';

            state.createError = null;
        },

        createNoteFailure(state, action) {

            state.createStatus = 'error';

            state.createError = action.payload;
        },

        clearCreateNoteStatus(state) {

            state.createStatus = 'idle';

            state.createError = null;
        },


        /* ==========================================
           3. Delete note
           ========================================== */

        deleteNoteRequest(state, action) {

            state.deleteStatus = 'loading';

            state.deleteError = null;

            state.deletingNoteId = action.payload;
        },

        deleteNoteSuccess(state, action) {

            const noteId = action.payload;

            state.items = state.items.filter(

                note => note.id !== noteId
            );

            state.deleteStatus = 'success';

            state.deleteError = null;

            state.deletingNoteId = null;
        },

        deleteNoteFailure(state, action) {

            state.deleteStatus = 'error';

            state.deleteError = action.payload;

            state.deletingNoteId = null;
        },

        clearDeleteNoteStatus(state) {

            state.deleteStatus = 'idle';

            state.deleteError = null;

            state.deletingNoteId = null;
        }
    },


    /* ==========================================
       4. Session lifecycle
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
   5. Action exports
   ========================================== */

export const {

    loadNotesRequest,
    loadNotesSuccess,
    loadNotesFailure,

    createNoteRequest,
    createNoteSuccess,
    createNoteFailure,
    clearCreateNoteStatus,

    deleteNoteRequest,
    deleteNoteSuccess,
    deleteNoteFailure,
    clearDeleteNoteStatus

} = notesSlice.actions;


/* ==========================================
   6. Selectors
   ========================================== */

export const selectNotes = state =>
    state.notes.items;

export const selectNotesStatus = state =>
    state.notes.listStatus;

export const selectNotesError = state =>
    state.notes.listError;

export const selectCreateNoteStatus = state =>
    state.notes.createStatus;

export const selectCreateNoteError = state =>
    state.notes.createError;

export const selectDeleteNoteStatus = state =>
    state.notes.deleteStatus;

export const selectDeleteNoteError = state =>
    state.notes.deleteError;

export const selectDeletingNoteId = state =>
    state.notes.deletingNoteId;


export default notesSlice.reducer;