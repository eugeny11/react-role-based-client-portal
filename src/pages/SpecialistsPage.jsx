import {
    useEffect,
    useState
} from 'react';

import {
    useDispatch,
    useSelector
} from 'react-redux';

import {
    loadSpecialistsRequest,
    selectSpecialists,
    selectSpecialistsStatus,
    selectSpecialistsError,
    selectSpecialistsSummary
} from '../store/specialistsSlice';


export default function SpecialistsPage() {

    const dispatch = useDispatch();

    const specialists = useSelector(
        selectSpecialists
    );

    const status = useSelector(
        selectSpecialistsStatus
    );

    const error = useSelector(
        selectSpecialistsError
    );

    const summary = useSelector(
        selectSpecialistsSummary
    );


    const [search, setSearch] = useState('');

    const [availability, setAvailability] =
        useState('all');


    useEffect(() => {

        dispatch(loadSpecialistsRequest());

    }, [dispatch]);


    /* ==========================================
       1. Filtering
       ========================================== */

    const normalizedSearch =
        search.trim().toLowerCase();


    const filteredSpecialists = specialists.filter(
        specialist => {

            const matchesSearch = [

                `${specialist.firstName} ${specialist.lastName}`,

                specialist.specialization,

                specialist.description

            ].some(value =>

                String(value ?? '')

                    .toLowerCase()

                    .includes(normalizedSearch)
            );


            const matchesAvailability =

                availability === 'all'

                || (
                    availability === 'available'
                    && specialist.available === true
                )

                || (
                    availability === 'unavailable'
                    && specialist.available !== true
                );


            return matchesSearch
                && matchesAvailability;
        }
    );


    const statistics = [

        {
            label: 'Total specialists',
            value: summary.total
        },

        {
            label: 'Available',
            value: summary.available
        },

        {
            label: 'Unavailable',
            value: summary.unavailable
        }
    ];


    /* ==========================================
       2. Page interface
       ========================================== */

    return (

        <section className="portal-page portal-specialists">

            <header className="portal-page-header">

                <div>

                    <span className="portal-page-kicker">

                        SPECIALIST DIRECTORY

                    </span>

                    <h1>Specialists</h1>

                    <p>

                        Explore available specialists,
                        their experience and areas of expertise.

                    </p>

                </div>

            </header>


            {/* Loading state */}

            {(status === 'idle' || status === 'loading') && (

                <div
                    className="portal-loading"
                    role="status"
                >

                    <div className="portal-spinner" />

                    <p>Loading specialists...</p>

                </div>
            )}


            {/* Error state */}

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

                            dispatch(loadSpecialistsRequest())
                        }

                    >

                        Try again

                    </button>

                </div>
            )}


            {status === 'success' && (

                <>

                    {/* Statistics */}

                    <div className="portal-statistics">

                        {statistics.map(item => (

                            <article

                                key={item.label}

                                className="portal-stat-card"

                            >

                                <span>{item.label}</span>

                                <strong>{item.value}</strong>

                            </article>
                        ))}

                    </div>


                    {/* Filters */}

                    <section className="portal-panel">

                        <div className="portal-filters">

                            <label className="portal-field">

                                <span>Search specialists</span>

                                <input

                                    type="search"

                                    value={search}

                                    placeholder="Search by name or specialization..."

                                    onChange={event =>

                                        setSearch(event.target.value)
                                    }

                                />

                            </label>


                            <label className="portal-field">

                                <span>Availability</span>

                                <select

                                    value={availability}

                                    onChange={event =>

                                        setAvailability(
                                            event.target.value
                                        )
                                    }

                                >

                                    <option value="all">

                                        All specialists

                                    </option>

                                    <option value="available">

                                        Available

                                    </option>

                                    <option value="unavailable">

                                        Unavailable

                                    </option>

                                </select>

                            </label>

                        </div>


                        <div className="portal-filter-options">

                            <span

                                className="portal-results-summary"

                                aria-live="polite"

                            >

                                Showing {filteredSpecialists.length}
                                {' '}of {specialists.length} specialists

                            </span>


                            <button

                                type="button"

                                className="portal-button portal-button-secondary"

                                onClick={() => {

                                    setSearch('');

                                    setAvailability('all');
                                }}

                            >

                                Reset filters

                            </button>

                        </div>

                    </section>


                    {/* Empty state */}

                    {filteredSpecialists.length === 0 && (

                        <div className="portal-panel portal-empty">

                            <h3>No specialists found</h3>

                            <p>

                                Try changing your search or availability filter.

                            </p>

                        </div>
                    )}


                    {/* Specialist cards */}

                    <div className="portal-specialists-grid">

                        {filteredSpecialists.map(specialist => (

                            <article

                                key={specialist.id}

                                className="portal-panel portal-specialist-card"

                            >

                                <header className="portal-specialist-header">

                                    <span className="portal-specialist-avatar">

                                        {specialist.initials}

                                    </span>


                                    <div>

                                        <h2>

                                            {specialist.firstName}
                                            {' '}
                                            {specialist.lastName}

                                        </h2>

                                        <p>

                                            {specialist.specialization}

                                        </p>

                                    </div>

                                </header>


                                <span

                                    className={

                                        specialist.available

                                            ? 'portal-status portal-status--available'

                                            : 'portal-status portal-status--unavailable'
                                    }

                                >

                                    {specialist.available

                                        ? 'Available'

                                        : 'Unavailable'}

                                </span>


                                <p className="portal-specialist-description">

                                    {specialist.description}

                                </p>


                                <footer className="portal-specialist-footer">

                                    <span>Professional experience</span>

                                    <strong>

                                        {specialist.experience} years

                                    </strong>

                                </footer>

                            </article>
                        ))}

                    </div>

                </>
            )}

        </section>
    );
}