import { useState } from 'react';

import {
    useDispatch,
    useSelector
} from 'react-redux';

import {
    selectCurrentUser,
    selectProfileStatus,
    selectProfileError,

    updateProfileRequest,
    clearProfileStatus
} from '../store/authSlice';

import {
    ROLES,
    getRoleLabel
} from '../domain/roles';


export default function ProfilePage() {

    const dispatch = useDispatch();

    const user = useSelector(selectCurrentUser);

    const status = useSelector(selectProfileStatus);

    const error = useSelector(selectProfileError);


    const [firstName, setFirstName] = useState(
        user?.firstName ?? ''
    );

    const [lastName, setLastName] = useState(
        user?.lastName ?? ''
    );

    const [validationError, setValidationError] =
        useState(null);


    const isSaving = status === 'loading';


    if (!user) {
        return null;
    }


    const hasChanges =

        firstName.trim() !== user.firstName

        || lastName.trim() !== user.lastName;


    /* ==========================================
       1. Profile validation and submission
       ========================================== */

    function handleSubmit(event) {

        event.preventDefault();

        if (isSaving || !hasChanges) {
            return;
        }

        const normalizedFirstName = firstName.trim();

        const normalizedLastName = lastName.trim();


        if (

            normalizedFirstName.length < 2

            || normalizedFirstName.length > 50

            || normalizedLastName.length < 2

            || normalizedLastName.length > 50

        ) {

            setValidationError(

                'First name and last name must contain '
                + 'between 2 and 50 characters.'
            );

            return;
        }


        setValidationError(null);

        setFirstName(normalizedFirstName);

        setLastName(normalizedLastName);


        dispatch(

            updateProfileRequest({

                firstName: normalizedFirstName,

                lastName: normalizedLastName
            })
        );
    }


    /* ==========================================
       2. Reset profile form
       ========================================== */

    function handleReset() {

        setFirstName(user.firstName);

        setLastName(user.lastName);

        setValidationError(null);

        dispatch(clearProfileStatus());
    }


    function handleFieldChange(setter, value) {

        setter(value);

        setValidationError(null);

        if (status !== 'idle') {

            dispatch(clearProfileStatus());
        }
    }


    /* ==========================================
       3. Page interface
       ========================================== */

    return (

        <section className="portal-page portal-profile">

            <header className="portal-page-header">

                <div>

                    <span className="portal-page-kicker">

                        ACCOUNT SETTINGS

                    </span>

                    <h1>My profile</h1>

                    <p>

                        View your account information
                        and update your personal details.

                    </p>

                </div>

            </header>


            <div className="portal-details-grid">

                {/* Account information */}

                <section className="portal-panel">

                    <div className="portal-profile-header">

                        <span className="portal-profile-avatar">

                            {user.initials}

                        </span>


                        <div>

                            <h2>

                                {user.firstName} {user.lastName}

                            </h2>

                            <p>

                                {getRoleLabel(user.role)}

                            </p>

                        </div>

                    </div>


                    <dl className="portal-details-list">

                        <div>

                            <dt>Account ID</dt>

                            <dd>{user.id}</dd>

                        </div>


                        <div>

                            <dt>Email address</dt>

                            <dd>{user.email}</dd>

                        </div>


                        <div>

                            <dt>Account role</dt>

                            <dd>{getRoleLabel(user.role)}</dd>

                        </div>


                        {user.role === ROLES.SPECIALIST && (

                            <>

                                <div>

                                    <dt>Specialization</dt>

                                    <dd>{user.specialization}</dd>

                                </div>


                                <div>

                                    <dt>Experience</dt>

                                    <dd>{user.experience} years</dd>

                                </div>


                                <div>

                                    <dt>Availability</dt>

                                    <dd>

                                        <span

                                            className={

                                                user.available

                                                    ? 'portal-status portal-status--available'

                                                    : 'portal-status portal-status--unavailable'
                                            }

                                        >

                                            {user.available

                                                ? 'Available'

                                                : 'Unavailable'}

                                        </span>

                                    </dd>

                                </div>

                            </>
                        )}

                    </dl>


                    <div className="portal-alert portal-alert-info">

                        Account roles and specialist permissions
                        are managed by the application.

                    </div>

                </section>


                {/* Profile form */}

                <section className="portal-panel">

                    <header className="portal-panel-header">

                        <h2>Edit personal information</h2>

                    </header>


                    {validationError && (

                        <div

                            className="portal-alert portal-alert-error"

                            role="alert"

                        >

                            {validationError}

                        </div>
                    )}


                    {status === 'error' && (

                        <div

                            className="portal-alert portal-alert-error"

                            role="alert"

                        >

                            {error}

                        </div>
                    )}


                    {status === 'success' && (

                        <div

                            className="portal-alert portal-alert-success"

                            role="status"

                        >

                            Profile updated successfully.

                        </div>
                    )}


                    <form

                        className="portal-form"

                        onSubmit={handleSubmit}

                    >

                        <label className="portal-field">

                            <span>First name</span>

                            <input

                                type="text"

                                value={firstName}

                                minLength={2}

                                maxLength={50}

                                disabled={isSaving}

                                onChange={event =>

                                    handleFieldChange(

                                        setFirstName,

                                        event.target.value
                                    )
                                }

                                required

                            />

                        </label>


                        <label className="portal-field">

                            <span>Last name</span>

                            <input

                                type="text"

                                value={lastName}

                                minLength={2}

                                maxLength={50}

                                disabled={isSaving}

                                onChange={event =>

                                    handleFieldChange(

                                        setLastName,

                                        event.target.value
                                    )
                                }

                                required

                            />

                        </label>


                        <label className="portal-field">

                            <span>Email address</span>

                            <input

                                type="email"

                                value={user.email}

                                readOnly

                            />

                            <small>

                                Email cannot be changed
                                in demonstration mode.

                            </small>

                        </label>


                        <div className="portal-form-actions">

                            <button

                                type="submit"

                                className="portal-button"

                                disabled={isSaving || !hasChanges}

                            >

                                {isSaving

                                    ? 'Saving changes...'

                                    : 'Save changes'}

                            </button>


                            <button

                                type="button"

                                className="portal-button portal-button-secondary"

                                disabled={isSaving || !hasChanges}

                                onClick={handleReset}

                            >

                                Reset

                            </button>

                        </div>

                    </form>

                </section>

            </div>

        </section>
    );
}