# React Role-Based Client Portal

A multi-role client portal demonstrating specialist matching, request lifecycle management, permission-based navigation, and asynchronous state management with React, Redux Toolkit, and Redux Saga.

Built as an independent engineering portfolio project by **Nemeton Web Portals**. Inspired by real-world client portal workflows, the implementation uses fictional users and data rather than production client code or records.

![Client portal dashboard](./dashboard.png)

## Live demo

[Open the application on GitHub Pages](https://eugeny11.github.io/react-role-based-client-portal/)

The link becomes available once GitHub Pages deployment is complete. No registration or password is required.

## Key features

- Three user roles with distinct permissions and shared dashboard layout.
- Role-based navigation and protected routes.
- Object-level access checks for owned and assigned requests.
- Five-stage request lifecycle with controlled transitions and activity history.
- Specialist assignment, acceptance, rejection, and client confirmation.
- Request search, status filters, sorting, and action-required filtering.
- Specialist directory with availability filtering.
- Personal notes and profile management.
- Asynchronous mock API, loading states, error handling, and session-aware operations.
- Browser persistence and demo data reset.
- Responsive interface built with CSS.

## Technology stack

| Technology | Purpose |
| --- | --- |
| React | Component-based user interface |
| Redux Toolkit | State management, slices, reducers, selectors |
| Redux Saga | Asynchronous workflows and concurrency control |
| React Router | Nested routes, route guards, hash-based navigation |
| JavaScript (ES modules) | Domain rules, application logic, mock API |
| CSS | Responsive layouts and interface styling |
| Vite | Development server and production build |
| Vitest | Domain and mock API integration tests |
| localStorage | Demo data and session persistence |

## Demo accounts

Select an account on the login page and use **Switch account** to explore other roles. Changes remain available when switching accounts or reloading the page, provided browser storage is available.

| Role | Name | Account ID |
| --- | --- | --- |
| Client | Emma Wilson | `client-1` |
| Client | Daniel Morgan | `client-2` |
| Specialist | Sarah Mitchell | `specialist-1` |
| Specialist | Michael Reed | `specialist-2` |
| Specialist | Laura Bennett | `specialist-3` |
| Coordinator | Olivia Carter | `coordinator-1` |

Laura Bennett is initially unavailable for assignment, providing a negative validation scenario.

### Permission matrix

| Capability | Client | Specialist | Coordinator |
| --- | :---: | :---: | :---: |
| View dashboard | Yes | Yes | Yes |
| View requests | Own | Assigned | All |
| Create requests | Yes | No | No |
| Review requests | No | No | Yes |
| Assign specialists | No | No | Yes |
| Accept or reject assignments | No | Yes | No |
| Confirm or decline matching | Yes | No | No |
| Browse specialist directory | Yes | No | Yes |
| Manage own notes | Yes | Yes | Yes |
| Edit own profile | Yes | Yes | Yes |

## Request lifecycle

The domain layer models requests as a finite state machine (FSM). A business operation must satisfy both permission checks and valid state-transition rules.

```mermaid
stateDiagram-v2
    [*] --> New
    New --> UnderReview: Coordinator reviews
    UnderReview --> SpecialistProposed: Coordinator assigns
    SpecialistProposed --> AwaitingConfirmation: Specialist accepts
    SpecialistProposed --> UnderReview: Specialist rejects
    AwaitingConfirmation --> Matched: Client confirms
    AwaitingConfirmation --> UnderReview: Client declines
    Matched --> [*]
```

A rejection or decline clears the specialist assignment and returns the request to the coordinator. A specialist who rejects an assignment loses access to that request. Successful operations append an activity history entry containing the actor, previous and next status, assignment information, and timestamp.

### Try the complete workflow

1. Sign in as Emma Wilson and create a request.
2. Switch to Olivia Carter, start the review, and assign Sarah Mitchell.
3. Switch to Sarah Mitchell and accept the assignment.
4. Return to Emma Wilson and confirm matching.
5. Verify the final `Matched` status and four recorded business actions.

Alternatively, reject or decline an assignment to explore the return-to-review workflow. Use **Reset demo data** to restore the initial dataset.

## Architecture

```mermaid
flowchart TD
    UI[React pages and components] -->|Dispatch actions| Store[Redux Toolkit store]
    Store -->|Actions| Saga[Redux Saga]
    Saga -->|Async calls| API[Mock API]
    API --> Rules[Domain rules: RBAC and FSM]
    API --> Data[Demo data and localStorage]
    Saga -->|Success or failure actions| Store
    Store -->|Selectors| UI
```

The UI dispatches actions and renders state without directly managing persistence or executing request transitions. Redux slices handle state updates, Sagas coordinate asynchronous operations, and the mock API applies domain rules before saving changes.

### Project structure

```text
src/
├── api/
│   └── mockApi.js
├── data/
│   ├── users.js
│   └── requests.js
├── domain/
│   ├── roles.js
│   ├── permissions.js
│   ├── requestStatuses.js
│   └── requestRules.js
├── layouts/
│   └── DashboardLayout.jsx
├── pages/
│   ├── LoginPage.jsx
│   ├── DashboardPage.jsx
│   ├── RequestsPage.jsx
│   ├── RequestDetailsPage.jsx
│   ├── CreateRequestPage.jsx
│   ├── SpecialistsPage.jsx
│   ├── NotesPage.jsx
│   └── ProfilePage.jsx
├── router/
│   └── ProtectedRoute.jsx
├── store/
│   ├── sagas/
│   │   ├── authSaga.js
│   │   ├── requestsSaga.js
│   │   ├── notesSaga.js
│   │   ├── specialistsSaga.js
│   │   └── rootSaga.js
│   ├── authSlice.js
│   ├── requestsSlice.js
│   ├── notesSlice.js
│   ├── specialistsSlice.js
│   └── store.js
├── App.jsx
├── main.jsx
├── index.css
└── portal.test.js
```

### Selected implementation details

| Module | Engineering focus |
| --- | --- |
| [`permissions.js`](src/domain/permissions.js) | Centralized role-to-permission matrix |
| [`requestStatuses.js`](src/domain/requestStatuses.js) | Valid states and transition graph |
| [`requestRules.js`](src/domain/requestRules.js) | Object ownership, authorization, immutable updates, activity history |
| [`mockApi.js`](src/api/mockApi.js) | Input validation, simulated latency, session revision checks, persistence |
| [`requestsSaga.js`](src/store/sagas/requestsSaga.js) | Session-aware effects and access re-evaluation after mutations |
| [`authSaga.js`](src/store/sagas/authSaga.js) | Coordinated session lifecycle and profile operations |
| [`specialistsSlice.js`](src/store/specialistsSlice.js) | Memoized selectors and derived availability statistics |
| [`ProtectedRoute.jsx`](src/router/ProtectedRoute.jsx) | Authentication and permission-based route guards |
| [`DashboardLayout.jsx`](src/layouts/DashboardLayout.jsx) | Permission-driven navigation and shared layout |

### Asynchronous workflows

- `takeLatest` prioritizes the latest read request and session lifecycle action.
- `takeLeading` avoids overlapping executions of the same mutation worker.
- `race` stops waiting for an operation when a relevant session change occurs.
- Session revision checks in the mock API reject pending session-bound operations when their session becomes outdated.
- Redux slices clear session-specific data on session lifecycle actions.
- After a request mutation, access is re-evaluated before updating the Redux collection.

Saga cancellation does not automatically cancel the underlying JavaScript promise. The mock API's session checks complement the Saga-level cancellation logic.

## Run locally

Use a Node.js version compatible with the installed Vite release and npm.

```bash
git clone https://github.com/eugeny11/react-role-based-client-portal.git
cd react-role-based-client-portal
npm ci
npm run dev
```

Open the local URL printed by Vite.

### Run tests

```bash
npx vitest run
```

The test suite contains 16 scenarios covering the permission matrix, request lifecycle, object-level access, persistence, validation, personal note isolation, session changes, and profile updates.

| Test group | Scenarios |
| --- | ---: |
| Role-based permissions | 3 |
| Request workflow | 6 |
| Mock API integration | 7 |
| **Total** | **16** |

All 16 tests passed in the local development run. The suite uses mocked browser storage and fake timers to exercise the domain and simulated API without waiting for artificial network delays. It does not include React component tests, Saga integration tests, or browser end-to-end coverage.

### Production build

```bash
npm run build
npm run preview
```

The Vite base path is configured for the GitHub Pages repository subdirectory. Hash-based routing avoids server-side route fallback requirements for this static deployment.

## Scope and limitations

This project is a frontend engineering demonstration, not a production healthcare platform. All accounts and records are fictional. Do not enter real personal or medical information.

- Authentication, authorization and persistence are simulated in the browser. Client-side guards are not a real security boundary.
- There is no backend, database server, password authentication, or multi-user synchronization.
- The data is stored locally in the browser, with an in-memory fallback when storage is unavailable.
- A production implementation would require server-side authorization, secure authentication, transactional persistence, concurrency control, and additional automated tests.

## Author

**Eugeny Iakovlev — Nemeton Web Portals**

- [GitHub](https://github.com/eugeny11)
- [Portfolio](https://nemeton-webportals.co.rs/portfolio)

Engineering portfolio project · React / JavaScript / Application Architecture
