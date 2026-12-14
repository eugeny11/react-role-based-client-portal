import {
    useEffect,
    useState,
    useRef
} from 'react';

import {
    useDispatch,
    useSelector
} from 'react-redux';

import {
    loadNotesRequest,
    createNoteRequest,
    deleteNoteRequest,

    selectNotes,
    selectNotesStatus,
    selectNotesError,

    selectCreateNoteStatus,
    selectCreateNoteError,

    selectDeleteNoteStatus,
    selectDeleteNoteError,
    selectDeletingNoteId

} from '../store/notesSlice';


export default function NotesPage() {

    const dispatch = useDispatch();

    const formRef = useRef(null);

    const notes = useSelector(selectNotes);

    const status = useSelector(selectNotesStatus);

    const error = useSelector(selectNotesError);

    const createStatus = useSelector(
        selectCreateNoteStatus
    );

    const createError = useSelector(
        selectCreateNoteError
    );

    const deleteStatus = useSelector(
        selectDeleteNoteStatus
    );

    const deleteError = useSelector(
        selectDeleteNoteError
    );

    const deletingNoteId = useSelector(
        selectDeletingNoteId
    );


    const [search, setSearch] = useState('');

    const [validationError, setValidationError] =
        useState(null);

    const [submitted, setSubmitted] =
        useState(false);


    const isCreating = createStatus === 'loading';

    const isDeleting = deleteStatus === 'loading';

    const isBusy = isCreating || isDeleting;


    /* ==========================================
       1. Load notes
       ========================================== */

    useEffect(() => {

        dispatch(loadNotesRequest());

    }, [dispatch]);


    /* ==========================================
       2. Reset form after successful creation
       ========================================== */

    useEffect(() => {

        if (
            submitted
            && createStatus === 'success'
        ) {

            formRef.current?.reset();
        }

    }, [createStatus, submitted]);


    /* ==========================================
       3. Create note
       ========================================== */

    function handleSubmit(event) {

        event.preventDefault();

        if (isBusy) {
            return;
        }

        const formData = new FormData(
            event.currentTarget
        );

        const title = String(
            formData.get('title') ?? ''
        ).trim();

        const content = String(
            formData.get('content') ?? ''
        ).trim();


        if (
            title.length < 2
            || title.length > 100
        ) {

            setValidationError(
                'Title must contain between 2 and 100 characters.'
            );

            return;
        }


        if (
            content.length < 1
            || content.length > 2000
        ) {

            setValidationError(
                'Content must contain between 1 and 2000 characters.'
            );

            return;
        }


        setValidationError(null);

        setSubmitted(true);

        dispatch(

            createNoteRequest({

                title,

                content
            })
        );
    }


    /* ==========================================
       4. Delete note
       ========================================== */

    function handleDelete(noteId) {

        if (isBusy) {
            return;
        }

        const confirmed = window.confirm(

            'Are you sure you want to delete this note?'
        );

        if (!confirmed) {
            return;
        }

        dispatch(
            deleteNoteRequest(noteId)
        );
    }


    /* ==========================================
       5. Search and sorting
       ========================================== */

    const normalizedSearch =
        search.trim().toLowerCase();


    const filteredNotes = notes

        .filter(note =>

            note.title.toLowerCase()
                .includes(normalizedSearch)

            || note.content.toLowerCase()
                .includes(normalizedSearch)
        )

        .sort((a, b) =>

            b.createdAt.localeCompare(a.createdAt)
        );


    const formatDate = value =>

        new Date(value).toLocaleString('en-GB', {

            day: 'numeric',

            month: 'short',

            year: 'numeric',

            hour: '2-digit',

            minute: '2-digit'
        });


    /* ==========================================
       6. Page interface
       ========================================== */

    return (

        <section className="portal-page portal-notes">

            <header className="portal-page-header">

                <div>

                    <span className="portal-page-kicker">

                        PERSONAL WORKSPACE

                    </span>

                    <h1>Personal notes</h1>

                    <p>

                        Keep track of your ideas,
                        tasks and personal activities.

                    </p>

                </div>

            </header>


            {(status === 'idle' || status === 'loading') && (

                <div
                    className="portal-loading"
                    role="status"
                >

                    <div className="portal-spinner" />

                    <p>Loading your notes...</p>

                </div>
            )}


            {status === 'error' && (

                <div
                    className="portal-alert portal-alert-error"
                    role="alert"
                >

                    <p>{error}</p>

                    <button

                        type="button"

                        className="portal-button"

                        onClick={() =>

                            dispatch(loadNotesRequest())
                        }

                    >

                        Try again

                    </button>

                </div>
            )}


            {status === 'success' && (

                <div className="portal-notes-layout">

                    {/* Create note */}

                    <section className="portal-panel">

                        <header className="portal-panel-header">

                            <h2>Create a note</h2>

                        </header>


                        {validationError && (

                            <div
                                className="portal-alert portal-alert-error"
                                role="alert"
                            >

                                {validationError}

                            </div>
                        )}


                        {submitted && createStatus === 'error' && (

                            <div
                                className="portal-alert portal-alert-error"
                                role="alert"
                            >

                                {createError}

                            </div>
                        )}


                        {submitted && createStatus === 'success' && (

                            <div
                                className="portal-alert portal-alert-success"
                                role="status"
                            >

                                Note created successfully.

                            </div>
                        )}


                        <form

                            ref={formRef}

                            className="portal-form"

                            onSubmit={handleSubmit}

                        >

                            <label className="portal-field">

                                <span>Title</span>

                                <input

                                    type="text"

                                    name="title"

                                    placeholder="Note title"

                                    minLength={2}

                                    maxLength={100}

                                    disabled={isBusy}

                                    required

                                />

                            </label>


                            <label className="portal-field">

                                <span>Content</span>

                                <textarea

                                    name="content"

                                    placeholder="Write your personal note..."

                                    rows={7}

                                    maxLength={2000}

                                    disabled={isBusy}

                                    required

                                />

                            </label>


                            <button

                                type="submit"

                                className="portal-button"

                                disabled={isBusy}

                            >

                                {isCreating

                                    ? 'Saving note...'

                                    : 'Create note'}

                            </button>

                        </form>


                        <div className="portal-alert portal-alert-info">

                            Notes are associated with your
                            demonstration account. Please use
                            fictional information only.

                        </div>

                    </section>


                    {/* Notes collection */}

                    <section className="portal-panel">

                        <header className="portal-panel-header">

                            <h2>My notes</h2>

                            <span>

                                {notes.length} total

                            </span>

                        </header>


                        <label className="portal-field">

                            <span>Search notes</span>

                            <input

                                type="search"

                                value={search}

                                placeholder="Search by title or content..."

                                onChange={event =>

                                    setSearch(event.target.value)
                                }

                            />

                        </label>


                        {deleteStatus === 'error' && (

                            <div
                                className="portal-alert portal-alert-error"
                                role="alert"
                            >

                                {deleteError}

                            </div>
                        )}


                        {filteredNotes.length === 0 && (

                            <div className="portal-empty">

                                <h3>No notes found</h3>

                                <p>

                                    {notes.length === 0

                                        ? 'Create your first personal note.'

                                        : 'Try changing your search.'}

                                </p>

                            </div>
                        )}


                        <div className="portal-notes-list">

                            {filteredNotes.map(note => (

                                <article

                                    key={note.id}

                                    className="portal-note-card"

                                >

                                    <header className="portal-note-header">

                                        <h3>{note.title}</h3>


                                        <button

                                            type="button"

                                            className="portal-button portal-button-danger"

                                            disabled={isBusy}

                                            aria-label={`Delete ${note.title}`}

                                            onClick={() =>

                                                handleDelete(note.id)
                                            }

                                        >

                                            {isDeleting
                                                && deletingNoteId === note.id

                                                ? 'Deleting...'

                                                : 'Delete'}

                                        </button>

                                    </header>


                                    <p className="portal-note-content">

                                        {note.content}

                                    </p>


                                    <footer className="portal-note-footer">

                                        {formatDate(note.createdAt)}

                                    </footer>

                                </article>
                            ))}

                        </div>

                    </section>

                </div>
            )}

        </section>
    );
}