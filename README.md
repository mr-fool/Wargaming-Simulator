
# MiniSim

**An Experimental Simulation and Visualization Framework**

MiniSim is a Python-based simulation application with a web and desktop interface. It provides an environment for constructing simplified scenarios, executing simulations, and visualizing their results through an interactive 3D interface.

The project combines a web-based scenario editor, a Node.js backend, a Python simulation engine, and a 3D visualization interface.

## Project Overview

MiniSim is designed as a lightweight and extensible environment for simulation experimentation and visualization.

The application is intended to support:

- Configurable simulation scenarios.
- Programmatic scenario execution.
- Visualization of simulated entities and events.
- Review and playback of simulation results.
- Experimentation with simplified mathematical models.

MiniSim is an experimental software project. Its simulation outputs should be interpreted as computational results generated under defined assumptions, not as validated predictions of real-world events.

## Technology Stack

| Component | Technology |
|---|---|
| Frontend | Next.js, React, TypeScript |
| State Management | Zustand |
| Backend | Node.js |
| Simulation Engine | Python |
| Visualization | Web-based 3D rendering |
| Desktop Application | Electron |

## Project Structure

The application is organized into several components:

- **Frontend:** Provides the user interface for scenario configuration and visualization.
- **Backend:** Coordinates application requests and simulation execution.
- **Simulation Engine:** Executes the underlying computational models.
- **Visualization:** Displays simulation results through an interactive interface.
- **Desktop Application:** Provides a desktop entry point using Electron.

For additional details, see [ARCHITECTURE.md](ARCHITECTURE.md).

For configuration and model assumptions, see [PARAMETERS.md](PARAMETERS.md).

## Installation

### Requirements

- Node.js 20 or later.
- Python 3.9 or later.
- npm.

### Install Dependencies

From the repository root:

```bash
npm install
```

Install the API dependencies:

```bash
cd mini-services/minisim-api
npm install
cd ../..
```

Ensure that the required Python dependencies are installed according to the simulation engine's dependency configuration.

## Running MiniSim

### Desktop Application

```bash
npm run desktop
```

### Web Application

Start the backend:

```bash
cd mini-services/minisim-api
npm run dev
```

In another terminal, start the frontend:

```bash
npm run dev
```

Open:

http://localhost:3000

The availability of individual features depends on the installed dependencies and the current application configuration.

## Development Commands

The root project provides the following development commands:

```bash
npm run lint
npm run typecheck
npm run build
```

These commands perform static checks and application build verification. They do not constitute comprehensive functional testing or scientific validation of the simulation models.

## Model Assumptions and Limitations

MiniSim uses simplified computational models and configurable assumptions.

Important limitations include:

- Numerical parameters may be illustrative rather than empirically derived.
- Visual realism does not establish physical accuracy.
- Results depend on model assumptions, initial conditions, and implementation details.
- Numerical outputs should not be interpreted as independently validated real-world measurements.
- Reproducibility depends on consistent inputs, randomization settings, software versions, and execution conditions.

See [PARAMETERS.md](PARAMETERS.md) for further discussion.

## Development Status

MiniSim is an experimental project under active development.

Features, interfaces, model implementations, and configuration options may change between releases.

Not all components have undergone comprehensive automated testing or independent validation.

## License

See the repository's LICENSE file for applicable licensing terms.
