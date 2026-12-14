import { useState } from 'react';

import {
    Link,
    Navigate
} from 'react-router-dom';

import {
    useDispatch,
    useSelector
} from 'react-redux';

import {
    createRequestRequest,
    selectCreateRequestStatus,
    selectCreateRequestError,
    selectCreatedRequestId
} from '../store/requestsSlice';

import {
    REQUEST_CATEGORIES
} from '../data/requests';


const INITIAL_FORM = {

    title: '',

    category: '',

    description: ''
};


export default function CreateRequestPage() {

    const dispatch = useDispatch();

    const status = useSelector(
        selectCreateRequestStatus
    );

    const error = useSelector(
        selectCreateRequestError
    );

    const createdRequestId = useSelector(
        selectCreatedRequestId
    );


    const [form, setForm] = useState(INITIAL_FORM);

    const [validationError, setValidationError] =
        useState(null);

    const [submitted, setSubmitted] =
        useState(false);


    const isSubmitting = status === 'loading';


    /* ==========================================
       1. Form field management
       ========================================== */

    function handleChange(event) {

        const { name, value } = event.target;

        setForm(previous => ({

            ...previous,

            [name]: value
        }));

        setValidationError(null);
    }


    /* ==========================================
       2. Form submission and validation
       ========================================== */

    function handleSubmit(event) {

        event.preventDefault();

        if (isSubmitting) {
            return;
        }

        const title = form.title.trim();

        const description = form.description.trim();

        const category = form.category;


        if (title.length < 5 || title.length > 100) {

            setValidationError(
                'Title must contain between 5 and 100 characters.'
            );

            return;
        }


        if (!REQUEST_CATEGORIES.includes(category)) {

            setValidationError(
                'Please select a valid category.'
            );

            return;
        }


        if (
            description.length < 10
            || description.length > 1000
        ) {

            setValidationError(
                'Description must contain between 10 and 1000 characters.'
            );

            return;
        }


        setValidationError(null);

        setSubmitted(true);


        dispatch(

            createRequestRequest({

                title,

                category,

                description
            })
        );
    }


    /* ==========================================
       3. Redirect after successful creation
       ========================================== */

    if (
        submitted
        && status === 'success'
        && createdRequestId
    ) {

        return (

            <Navigate

                to={`/requests/${createdRequestId}`}

                replace

            />
        );
    }


    /* ==========================================
       4. Page interface
       ========================================== */

    return (

        <section className="portal-page portal-create-request">

            <Link
                to="/requests"
                className="portal-back-link"
            >

                &larr; Back to requests

            </Link>


            <header className="portal-page-header">

                <div>

                    <span className="portal-page-kicker">

                        REQUEST MANAGEMENT

                    </span>

                    <h1>Create a new request</h1>

                    <p>

                        Describe your goals and select
                        a consultation category.

                    </p>

                </div>

            </header>


            <div className="portal-details-grid">

                {/* Request form */}

                <section className="portal-panel">

                    <header className="portal-panel-header">

                        <h2>Request information</h2>

                    </header>


                    {validationError && (

                        <div
                            className="portal-alert portal-alert-error"
                            role="alert"
                        >

                            {validationError}

                        </div>
                    )}


                    {submitted && status === 'error' && (

                        <div
                            className="portal-alert portal-alert-error"
                            role="alert"
                        >

                            {error}

                        </div>
                    )}


                    <form

                        className="portal-form"

                        onSubmit={handleSubmit}

                    >

                        <label className="portal-field">

                            <span>Request title</span>

                            <input

                                type="text"

                                name="title"

                                value={form.title}

                                placeholder="e.g. Personal development consultation"

                                onChange={handleChange}

                                minLength={5}

                                maxLength={100}

                                disabled={isSubmitting}

                                required

                            />

                            <small>

                                {form.title.length} / 100 characters

                            </small>

                        </label>


                        <label className="portal-field">

                            <span>Consultation category</span>

                            <select

                                name="category"

                                value={form.category}

                                onChange={handleChange}

                                disabled={isSubmitting}

                                required

                            >

                                <option value="">

                                    Select a category

                                </option>


                                {REQUEST_CATEGORIES.map(category => (

                                    <option

                                        key={category}

                                        value={category}

                                    >

                                        {category}

                                    </option>
                                ))}

                            </select>

                        </label>


                        <label className="portal-field">

                            <span>Description</span>

                            <textarea

                                name="description"

                                value={form.description}

                                placeholder="Describe your goals and expectations..."

                                onChange={handleChange}

                                rows={7}

                                minLength={10}

                                maxLength={1000}

                                disabled={isSubmitting}

                                required

                            />

                            <small>

                                {form.description.length} / 1000 characters

                            </small>

                        </label>


                        <div className="portal-form-actions">

                            <button

                                type="submit"

                                className="portal-button"

                                disabled={isSubmitting}

                            >

                                {isSubmitting

                                    ? 'Creating request...'

                                    : 'Submit request'}

                            </button>


                            <Link

                                to="/requests"

                                className="portal-button portal-button-secondary"

                            >

                                Cancel

                            </Link>

                        </div>

                    </form>

                </section>


                {/* Workflow information */}

                <aside className="portal-panel">

                    <header className="portal-panel-header">

                        <h2>What happens next?</h2>

                    </header>


                    <ol className="portal-process-list">

                        <li>

                            Submit your consultation request.

                        </li>

                        <li>

                            A coordinator reviews your request.

                        </li>

                        <li>

                            An available specialist is assigned.

                        </li>

                        <li>

                            The specialist accepts the assignment.

                        </li>

                        <li>

                            You confirm the proposed matching.

                        </li>

                    </ol>


                    <div className="portal-alert portal-alert-info">

                        This is a demonstration application.
                        Please use fictional information only.

                    </div>

                </aside>

            </div>

        </section>
    );
}