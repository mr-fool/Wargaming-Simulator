
# MiniSim Software Architecture

## 1. Overview

MiniSim uses a multi-component architecture consisting of a frontend application, backend service, Python simulation engine, visualization interface, and desktop application wrapper.

The architecture separates user interaction, simulation execution, and result presentation.

The primary components are:

1. Frontend application.
2. Backend API.
3. Python simulation engine.
4. Visualization layer.
5. Electron desktop application.

## 2. Technology Stack

| Component | Technology | Responsibility |
|---|---|---|
| Frontend | Next.js | Application interface and routing |
| UI Framework | React | Component rendering and interaction |
| Language | TypeScript | Frontend application development |
| State Management | Zustand | Frontend state management |
| Backend | Node.js | API handling and execution coordination |
| Simulation Engine | Python | Computational simulation execution |
| Visualization | Web technologies | Presentation of simulation results |
| Desktop Wrapper | Electron | Desktop application entry point |

## 3. Component Responsibilities

### 3.1 Frontend

The frontend provides the primary user interface.

Its responsibilities include:

- Displaying application interfaces.
- Collecting scenario configuration.
- Managing frontend application state.
- Submitting simulation requests.
- Displaying simulation results.
- Providing access to visualization and playback functionality.

### 3.2 Backend

The backend acts as the coordination layer between the frontend and simulation engine.

Its general responsibilities include:

- Receiving application requests.
- Processing simulation-related inputs.
- Coordinating simulation execution.
- Handling responses from the simulation process.
- Returning results to the frontend.

Input validation, execution limits, and error handling should be implemented and tested at the backend boundary.

### 3.3 Python Simulation Engine

The Python engine performs the computational work associated with simulation execution.

Its responsibilities depend on the implemented simulation modules.

The engine should remain logically separated from frontend presentation code so that computational models can be tested independently.

### 3.4 Visualization Layer

The visualization layer presents simulation results through graphical interfaces.

It is responsible for displaying returned simulation data and providing playback or inspection functionality where implemented.

Visualization is a presentation mechanism. It does not independently establish the physical accuracy or validity of the underlying simulation.

### 3.5 Electron Desktop Application

Electron provides a desktop application entry point.

It allows the application to be launched in a desktop environment while retaining its web-based interface architecture.

Desktop security settings, renderer isolation, navigation restrictions, and application permissions should be reviewed as part of ongoing development.

## 4. General Execution Lifecycle

A typical simulation workflow follows this general sequence:

1. The user configures a scenario through the frontend.
2. The frontend prepares the corresponding configuration data.
3. The frontend submits a request to the backend.
4. The backend processes the request.
5. The backend coordinates execution of the Python simulation engine.
6. The simulation engine generates computational results.
7. The backend returns the results to the frontend.
8. The visualization layer presents the returned data.

The exact implementation details depend on the current application version and individual simulation modules.

## 5. Data and State Management

The frontend uses Zustand for application state management.

Frontend state and simulation execution state should be treated as separate concerns.

The frontend is responsible for user-interface state, while the backend and simulation engine are responsible for execution-related data.

Simulation inputs and outputs should use documented data structures to reduce inconsistencies between application components.

## 6. Error Handling and Reliability

The application should account for failures across component boundaries.

Recommended practices include:

- Validating incoming configuration data.
- Handling unavailable simulation processes.
- Returning meaningful API error responses.
- Preventing incomplete execution results from being treated as successful.
- Cleaning up temporary execution resources.
- Recording relevant execution errors.
- Avoiding exposure of sensitive internal error information to the frontend.

These are engineering requirements and should not be considered implemented until verified in the source code.

## 7. Testing Strategy

Testing should be separated into several categories.

### Static Checks

Examples include:

- TypeScript type checking.
- Linting.
- Dependency checks.
- Application build verification.

### Unit Testing

Individual application components and computational functions should be tested independently.

### Integration Testing

Integration tests should verify communication between:

- Frontend and backend.
- Backend and simulation engine.
- Simulation engine and result-processing components.

### Regression Testing

Regression tests should identify unintended changes in application behaviour after software updates.

### Model Verification

Computational models should be checked against analytically predictable cases or independently established reference results where appropriate.

Software testing and model validation are separate activities.

## 8. Reproducibility

Reproducibility depends on the complete simulation configuration.

Relevant information includes:

- Application version.
- Source revision.
- Scenario configuration.
- Initial conditions.
- Random seed.
- Simulation settings.
- Dependency versions.
- Execution environment.

A fixed random seed alone does not guarantee reproducibility if other sources of randomness or nondeterministic execution remain.

## 9. Architectural Limitations

MiniSim is an experimental simulation framework.

The architecture provides separation between application presentation, backend coordination, and computational execution.

However, architectural separation does not establish:

- Scientific validity of simulation models.
- Physical accuracy of simulated behaviour.
- Operational reliability.
- Comprehensive test coverage.
- Suitability for safety-critical decision-making.

These properties require independent assessment and supporting evidence.

## 10. Future Development Considerations

Potential general software improvements include:

- Automated unit and integration testing.
- Versioned simulation configuration formats.
- Structured execution logging.
- Improved API input validation.
- Dependency and security auditing.
- Automated reproducibility checks.
- Documentation of implemented features and known limitations.
