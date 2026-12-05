
# MiniSim Parameters and Model Assumptions

## 1. Purpose

This document explains the general principles governing simulation configuration, numerical resolution, randomization, and interpretation of results in MiniSim.

Simulation parameters represent inputs to computational models.

Their presence in the application does not establish that they correspond to validated real-world quantities.

## 2. Parameter Categories

Simulation parameters can generally be classified into the following categories:

| Category | Description |
|---|---|
| Initial Conditions | Values defining the starting state of a simulation |
| Numerical Settings | Parameters controlling computational execution |
| Environmental Assumptions | Simplified conditions used by a model |
| Model Configuration | Inputs controlling implemented mathematical behaviour |
| Randomization | Settings controlling stochastic processes |
| Visualization | Settings controlling graphical presentation |

The availability of individual parameters depends on the implemented simulation module.

## 3. Numerical Resolution

A simulation time step determines how frequently the engine updates its internal state.

A smaller time step increases temporal resolution and may reduce certain numerical integration errors.

However, a smaller time step does not automatically guarantee greater physical accuracy.

The quality of numerical results depends on:

- The mathematical model.
- The numerical integration method.
- Initial conditions.
- Parameter assumptions.
- Model simplifications.
- Implementation correctness.

Time-step selection should therefore be evaluated through appropriate numerical tests rather than assumed to improve accuracy in every situation.

## 4. Randomness and Reproducibility

Some computational simulations use randomization to represent uncertain or variable inputs.

A random seed can be used to initialize a pseudorandom number generator.

Using the same seed and configuration may produce repeatable results when all relevant random processes use the same controlled generator.

Reproducibility may also depend on:

- Software version.
- Dependency versions.
- Execution environment.
- Numerical libraries.
- Parallel processing behaviour.
- Other sources of randomness.

A fixed seed alone should not be treated as proof of deterministic execution.

## 5. Model Assumptions

Simplified simulation models necessarily make assumptions about the systems they represent.

These assumptions should be documented clearly.

A model description should identify:

1. The purpose of the model.
2. Its mathematical assumptions.
3. Its input parameters.
4. Its expected outputs.
5. Its known limitations.
6. The extent of available testing or validation.

Model complexity should not be confused with model accuracy.

## 6. Interpretation of Results

Simulation results are computational outputs generated under defined assumptions.

They should not automatically be interpreted as:

- Empirical measurements.
- Real-world performance predictions.
- Independently validated engineering results.
- Evidence of operational effectiveness.

A visually detailed result does not necessarily represent an accurate physical model.

## 7. Verification and Validation

Verification and validation are distinct activities.

### 7.1 Software Verification

Verification evaluates whether the software implementation behaves according to its intended specification.

Examples include:

- Testing mathematical functions.
- Checking input and output consistency.
- Testing boundary conditions.
- Comparing deterministic outputs.
- Identifying numerical instability.

### 7.2 Model Validation

Validation evaluates whether a model adequately represents the intended real-world phenomenon for a specified purpose.

Depending on the application, this may require:

- Comparison with empirical observations.
- Comparison with independently established reference models.
- Sensitivity analysis.
- Uncertainty quantification.
- Independent review.

Passing software tests does not establish scientific validity.

## 8. Reporting Simulation Experiments

For research and reproducibility, experiments should report:

- Software version and source revision.
- Simulation configuration.
- Initial conditions.
- Parameter values.
- Random seed.
- Number of simulation runs.
- Numerical settings.
- Model assumptions.
- Testing methodology.
- Known limitations.
- Statistical uncertainty where applicable.

Results should be reported with sufficient information to allow other researchers to understand and reproduce the experiment.

## 9. Limitations

MiniSim is an experimental software framework.

Its parameters and computational models may be simplified or illustrative.

Unless independently established, numerical values should not be interpreted as empirically validated measurements or real-world specifications.

The framework should not be used as the sole basis for operational, engineering, safety-critical, or policy decisions.

## 10. Documentation Policy

Documentation should distinguish between the following levels of implementation:

| Classification | Meaning |
|---|---|
| Implemented | Functionality exists in the source code |
| Tested | Functionality has been covered by automated tests |
| Benchmarked | Results have been compared against an independent reference |
| Validated | Evidence supports the model for a defined application |
| Experimental | Functionality is under development or has limited verification |

These classifications should only be assigned when supporting evidence exists.
