# Academy Lab · experience quality standard

Apply to new and existing experiences under `/simulators`, on Dev. Reuse the Academy shell, RTL layout, fonts, theme tokens, buttons and cards; adapt the actual learning interaction to the subject. Do not replace or split the Academy UI. Keep existing routes and local progress keys stable. Prefer the existing small JS/SVG stack for improvements to existing pages; introduce heavier libraries only where the learning task needs them and they can integrate with the Academy.

Before marking an experiment reviewed:
1. State the subject, target student/prerequisites and observable goal. Compare the lesson with the existing source and assumptions; mark uncertainty instead of inventing facts.
2. Give the student a concrete problem and a clear first action. Choose an interaction that exposes the scientific reasoning (e.g. trace, measure, classify, compare, assemble or diagnose), not simply a new range slider. Provide meaningful and immediate feedback.
3. Draw or label what changes and why. Verify units and equations, reference cases, boundary values and misconceptions. Distinguish a teaching model from a physical prediction.
4. Include a test of understanding and an explanation after the attempt. Make it possible to retry. Don't reveal an independent assessment's answer early. Practice tasks may have optional support.
5. Use Arabic UI, RTL and isolated 0–9 numerals, variables and units. Verify use by touch and keyboard, readable contrast in both Academy themes, reduced motion, and responsive layout at phone and desktop sizes.
6. Test the actual interaction end-to-end in `/simulators` with no real student data. Record verification and what remains in the Dev commit.

The shared activity flow updates every activity, but does not automatically count each model as custom-reviewed. Track challenge/model IDs, distinct interaction changes, scientific reference tests and remaining gaps in commit summaries. Continue in batches of five where practical; cover existing models and first-party math, chemistry, circuits and architecture tabs. PhET is an external collection: clarify its link labels and offer Academy companion tasks rather than altering the external app.

## First clarity pass

- Hands-on: Pascal, manometer, beam, sieve, optics, leveling, tensile, flow, circuit and chromatography have experiment-specific clarity improvements. Keep their unique interactions and the shared site styling.
- Tailored visual model briefs: `nat-map-scale`, `nat-rock-porosity`, `nat-dew-point`, `nat-parallax`, `nat-tree-canopy`.
- The other catalogue models inherit clearer prediction, measurement and explanation, but still need subject-by-subject review. The legacy tool tabs also remain in scope. Start the next batch with unreviewed models or tools, not a repeat of the first pass.

## Individual review · five model comparisons

`phy-pendulum`, `phy-string-frequency`, `eng-soil-dry-density`, `eng-permeability`, and `chem-mass-percent` have individual context, diagrams, a two-preset guided comparison using the same instruments, and a retryable interpretation with an explanation. The presets do not mark the regular activities complete or save fake readings.

## Individual review · two nature models and three existing tools

`nat-seismic-lag` and `nat-reflective-roof` now have model-specific scenes and guided comparisons. The existing Mathematics, Electricity and Architecture tabs gain individual investigations (slope and intercept; resistor topology at fixed voltage; furniture placement and drawing scale). Their existing tools remain accessible without moving to another tab or site.

## Individual review · three-setting controlled investigations

`phy-door-torque`, `phy-insulation`, `eng-roof-runoff`, `eng-earthwork-section` and `chem-dalton`: reality-based guided investigations with three measured settings to distinguish the effects of two variables, interpret matching results and address common misconceptions.

## Individual review · physical interpretation across four branches

`phy-spring`, `eng-soil-porosity`, `chem-freezing-point`, `nat-plate-drift` and `nat-inverse-square-light` have individual Arabic briefs, dynamic visual measurements and three-setting investigations. New investigations can be kept with their model under `lesson.investigation`; the player also supports the earlier standalone comparisons. The reading log displays case-by-case results without writing to the student's notebook.

## Individual review · interpreting forces, measurements and motion

`phy-buoyancy`, `eng-darcy-head`, `chem-absorbance` and `nat-roof-rain` gain authored scenarios and three measured settings. In the existing PhET tab, the Academy's offline collision warm-up offers signed velocities, an animation with reduced-motion support, and an elastic/inelastic sandbox. It does not replace or modify the external PhET resources.

## Individual review · finding comparisons and distinguishing quantities

`phy-water-heating`, `eng-road-grade`, `chem-molarity`, `nat-hill-grade` and `nat-sunlight-delay` have authored interactive lessons. The catalogue's “استقصاءات تطبيقية” filter locates models with bespoke comparisons without hiding the other activities from the default catalogue. Topic, branch and search work together with this filter.

## Individual review · constraints, boundary cases, and particles

`phy-newton-cart`, `eng-trapezoid-area`, `chem-solubility` and `nat-wind-material` now have individually authored visuals, controlled settings and interpretation tasks. The Academy chemistry tab has a neutral-atom practice activity alongside the original periodic table. The model comparison can be reset independently without clearing or changing notebook measurements.

## Individual review · choosing what a measurement means

`phy-echo` tests a virtual round-trip sensor, `eng-weighted-estimate` distinguishes observation count from group count, `chem-isotope-average` uses fictional masses to explain weighted averages, `nat-planet-density` illustrates volume scaling, and `nat-sorting-bin` compares percentages with absolute amounts. All five keep the original model IDs and equations.

## Individual review · interpreting hidden quantities

`phy-thin-lens`, `eng-tape-slope`, `chem-fusion`, `nat-transit-depth` and `nat-geothermal-gradient` have individual contexts, interactive diagrams and assessed investigations. Passing an authored comparison now records an optional completion marker in the browser; it neither shares data nor changes the existing activity or challenge progress counters.

## Individual review · light, expansion, phase behavior, orbits and energy

`phy-malus`, `eng-thermal-expansion`, `chem-boiling-altitude`, `nat-kepler-year` and `nat-solar-roof` have model-specific Arabic scenarios, responsive measurements and assessed comparisons. The light/expansion investigations add a numerical transfer check for percentage and unit conversion. Progress is recorded only after both required steps, without modifying notebook readings.

## Individual review · sound, strain, flow, visible light and atmosphere

`phy-beat-frequency`, `eng-reynolds`, `eng-nominal-strain`, `chem-spectral-energy` and `nat-temperature-altitude` have Arabic investigations with dedicated visual feedback. The beats experiment can optionally play a brief low-gain pair of tones only on request. The strain investigation asks students to convert a percent strain into a dimensionless ratio before recording completion.

## Individual review · time, direction, charge and balances

`phy-capacitor-charge`, `eng-azimuth-east`, `chem-ion-electrons`, `nat-motor-energy` and `nat-water-balance` have individually assessed Arabic investigations and dynamic visual readings. All remain inside the Academy layout and preserve the original model calculations and IDs.

## Individual review · precision, transport and scale

`phy-double-slit`, `phy-series-divider`, `eng-continuity-pipe`, `chem-crystal-density` and `nat-angular-size` have individually authored inquiries and dynamic measurements. For a completed inquiry, the player suggests an unfinished one in the same topic when possible, then the same branch. The suggested inquiry does not start automatically.

## Individual review · waves, materials, gas, gravity and emissions

`phy-sound-wave`, `eng-torsion`, `chem-ideal-gas`, `nat-surface-gravity` and `nat-emissions-mileage` have custom diagrams and assessed Arabic scenarios. Nature now has individual visual guidance for all 25 models. The emissions model estimates tailpipe CO₂ only; the shaft, gas and planetary models remain idealized educational illustrations.

## Individual review · compare peaks and thresholds

`phy-hand-generator`, `phy-expansion`, `eng-column-ideal-buckling`, `eng-hydrostatic-wall` and `chem-effusion` include model-specific Arabic briefs, dynamic numeric diagrams, and comparison feedback. The engineering models are classroom idealizations rather than design checks; the gas-rate activity is a theoretical comparison only.

## Follow-up · assessed investigations for all nature models

`nat-map-scale`, `nat-rock-porosity`, `nat-dew-point`, `nat-parallax` and `nat-tree-canopy` already had individually authored visuals and now add a concrete three-setting assessment. The nature group has 23 authored investigations embedded with models and 2 standalone comparisons (seismic lag and roof reflection): all 25 are available in the investigation filter.

## Individual review · different angles, stresses and heat responses

`phy-pascal` and `phy-refraction` complement the flagship challenges by focusing on ideal work and the angle reference, not repeating the challenge. `eng-beam-shear`, `eng-tensile-section` and `chem-heat-capacity` address signed shear, original cross-sectional area, and the distinction between heating energy and temperature rise; all are model-specific investigations.

## Individual review · distinguishing ratios, forces and rates of change

`phy-ohm-current`, `eng-midspan-moment`, `eng-beam-section`, `chem-raoult` and `chem-first-order` have bespoke Arabic cases and visual feedback. The activities distinguish matched current from matched power, support force from moment and section properties, and equal fractions from equal amounts in a fictional fading marker.

## Individual review · read the denominator and preserve observations

`eng-sieve-pass`, `eng-leveling-hi`, `chem-buffer`, `chem-osmotic-pressure` and `chem-fluorescence` have Arabic assessments and direct readings linked to each visual. Restarting or changing the ordinary activity no longer deletes the student's in-progress inquiry readings. Clearing inquiry measurements remains an explicit separate action.

## Individual review · thresholds and equilibrium

`phy-parallel-resistors`, `phy-light-distance`, `eng-fluid-gauge`, `chem-gibbs` and `chem-equilibrium` add individual scenes and engineering/science interpretations. They distinguish one branch from the whole circuit, source from detector, pressure difference from absolute pressure, and thermodynamic direction from speed or net change.

## Final coverage · all 100 models

`phy-momentum-cart`, `phy-gas-piston`, `chem-arrhenius`, `chem-enzyme-model` and `chem-diffusion` complete the individual model review. Every catalogue model has a tailored Arabic brief, a dynamic scene, and a three- or two-setting assessed investigation (embedded with the model or in the comparison registry). The original ten guided tasks per model and the ten standalone challenges remain intact. Continue routine scientific/accessibility regression checks when modifying the catalogue; do not count a shared interface change as a new model.

## Interactive applications on Dev

The existing catalogue, scenes, instruments, URLs, activity history and theme belong to the Academy page. The shelf loads only metadata on entry. Selecting a model loads the relevant subject and scene modules. A route revision guards against late responses after another selection. The original instrument runs independently of the React bundle.

- Each of the 100 models has an independent application in lab-ui/cases.ts. Curly and square brackets identify the two measured variables in the displayed expression. The code never evaluates formula text. All readings, plots, matches and numeric checks use the corresponding model’s calculator.
- The file lab-ui/concepts.ts holds 23 scenarios for the ten standalone challenges and the five tool tabs. The PhET scenarios run locally. The simulations linked from PhET remain external.
- The 1,000 existing activities use the settings in getTask. Guide cues show only explicitly requested settings, leaving inverse problems for the learner. A sweep, an applied answer or a saved reading alone cannot mark a mission complete.
- The independent answers use amr-lab-applications-v1 in browser storage. They do not grant course credit or overwrite the original activity keys. The graph accepts touch, pointer and arrow keys. With reduced motion, a sweep advances by one step per press.
- For calculus, the tangent is evaluated from the polynomial derivative. Signed areas use the existing Simpson integrator and are intended for continuous functions. The antiderivative control shifts the integration constant.

### Rebuild and check

With Node 22 or newer, run the following from the repository root.

    cd lab-ui
    npm ci
    npm run build
    cd ..
    node --test tests/*.mjs
    python -m unittest discover -s tests

Rebuild after editing the model metadata, companion content, challenges or UI sources. Commit the resulting shelf.mjs, lesson-kit.mjs, lesson-runtime.mjs and lesson-kit.css in static/academy-lab. Flask serves these local files without a Node build at runtime. Check a direct model link, navigation during a pending load, incorrect responses, retries, keyboard controls, deliberately reversed integration limits, mobile width, the dark theme and reduced motion in a browser.
