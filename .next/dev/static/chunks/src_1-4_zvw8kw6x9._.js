(()=>{"use strict";(globalThis.TURBOPACK||(globalThis.TURBOPACK=[])).push(["object"==typeof document?document.currentScript:void 0,"[project]/src/app/page.tsx [app-client] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "default",
    ()=>Home
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$api$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/api.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$store$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/store.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$scenarioBuilder$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/scenarioBuilder.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$ProjectTree$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/components/ProjectTree.tsx [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$Editor$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/components/Editor.tsx [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$Viewer3D$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/components/Viewer3D.tsx [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$play$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Play$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/play.js [app-client] (ecmascript) <export default as Play>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$loader$2d$circle$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Loader2$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/loader-circle.js [app-client] (ecmascript) <export default as Loader2>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$triangle$2d$alert$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__AlertTriangle$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/triangle-alert.js [app-client] (ecmascript) <export default as AlertTriangle>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$globe$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Globe$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/globe.js [app-client] (ecmascript) <export default as Globe>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$plane$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Plane$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/plane.js [app-client] (ecmascript) <export default as Plane>");
;
var _s = __turbopack_context__.k.signature();
"use client";
;
;
;
;
;
;
;
;
function Home() {
    _s();
    const [scenarios, setScenarios] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])([]);
    const [scenariosLoading, setScenariosLoading] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(true);
    const [bootError, setBootError] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(null);
    // store hooks
    const domain = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$store$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useStore"])({
        "Home.useStore[domain]": (s)=>s.domain
    }["Home.useStore[domain]"]);
    const presets = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$store$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useStore"])({
        "Home.useStore[presets]": (s)=>s.presets
    }["Home.useStore[presets]"]);
    const setPresets = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$store$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useStore"])({
        "Home.useStore[setPresets]": (s)=>s.setPresets
    }["Home.useStore[setPresets]"]);
    const setScenario = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$store$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useStore"])({
        "Home.useStore[setScenario]": (s)=>s.setScenario
    }["Home.useStore[setScenario]"]);
    const scenarioName = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$store$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useStore"])({
        "Home.useStore[scenarioName]": (s)=>s.scenarioName
    }["Home.useStore[scenarioName]"]);
    const airUnits = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$store$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useStore"])({
        "Home.useStore[airUnits]": (s)=>s.airUnits
    }["Home.useStore[airUnits]"]);
    const spaceObjects = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$store$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useStore"])({
        "Home.useStore[spaceObjects]": (s)=>s.spaceObjects
    }["Home.useStore[spaceObjects]"]);
    const spaceStations = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$store$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useStore"])({
        "Home.useStore[spaceStations]": (s)=>s.spaceStations
    }["Home.useStore[spaceStations]"]);
    const setDomain = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$store$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useStore"])({
        "Home.useStore[setDomain]": (s)=>s.setDomain
    }["Home.useStore[setDomain]"]);
    const addAirUnit = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$store$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useStore"])({
        "Home.useStore[addAirUnit]": (s)=>s.addAirUnit
    }["Home.useStore[addAirUnit]"]);
    const addSpaceObject = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$store$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useStore"])({
        "Home.useStore[addSpaceObject]": (s)=>s.addSpaceObject
    }["Home.useStore[addSpaceObject]"]);
    const addSpaceStation = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$store$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useStore"])({
        "Home.useStore[addSpaceStation]": (s)=>s.addSpaceStation
    }["Home.useStore[addSpaceStation]"]);
    const setWorld = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$store$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useStore"])({
        "Home.useStore[setWorld]": (s)=>s.setWorld
    }["Home.useStore[setWorld]"]);
    const isRunning = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$store$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useStore"])({
        "Home.useStore[isRunning]": (s)=>s.isRunning
    }["Home.useStore[isRunning]"]);
    const runError = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$store$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useStore"])({
        "Home.useStore[runError]": (s)=>s.runError
    }["Home.useStore[runError]"]);
    const runResult = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$store$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useStore"])({
        "Home.useStore[runResult]": (s)=>s.runResult
    }["Home.useStore[runResult]"]);
    const setRunning = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$store$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useStore"])({
        "Home.useStore[setRunning]": (s)=>s.setRunning
    }["Home.useStore[setRunning]"]);
    const setRunError = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$store$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useStore"])({
        "Home.useStore[setRunError]": (s)=>s.setRunError
    }["Home.useStore[setRunError]"]);
    const setRunResult = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$store$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useStore"])({
        "Home.useStore[setRunResult]": (s)=>s.setRunResult
    }["Home.useStore[setRunResult]"]);
    // ---- bootstrap: scenarios + presets ----
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "Home.useEffect": ()=>{
            ({
                "Home.useEffect": async ()=>{
                    try {
                        const [sc, pr] = await Promise.all([
                            __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$api$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["api"].listScenarios(),
                            __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$api$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["api"].getPresets()
                        ]);
                        setScenarios(sc);
                        setPresets(pr);
                        // load orbital_watch by default so the UI isn't empty
                        await loadScenario("orbital_watch", sc);
                    } catch (e) {
                        setBootError(e instanceof Error ? e.message : String(e));
                    } finally{
                        setScenariosLoading(false);
                    }
                }
            })["Home.useEffect"]();
        }
    }["Home.useEffect"], []);
    // ---- load a scenario into the editor state ----
    const loadScenario = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "Home.useCallback[loadScenario]": async (name, list)=>{
            try {
                let data;
                if (name === "empty-space") {
                    data = await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$api$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["api"].getEmptySpace();
                } else {
                    data = await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$api$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["api"].getScenario(name);
                }
                const summary = (list ?? scenarios).find({
                    "Home.useCallback[loadScenario].summary": (s)=>s.name === name
                }["Home.useCallback[loadScenario].summary"]);
                const isSpace = data.domain === "space" || summary?.domain === "space";
                setScenario(name, data.name || summary?.title || name);
                setDomain(isSpace ? "space" : "air-ground");
                setWorld({
                    width: data.world?.width ?? 300,
                    height: data.world?.height ?? 200,
                    end_time: data.end_time,
                    dt: data.dt
                });
                if (isSpace) {
                    // Catalogue objects only carry a name in the scenario file; look up
                    // the real entry so the editor shows the object's actual orbit.
                    const rawObjects = data.objects || [];
                    let catalogue = {};
                    if (rawObjects.some({
                        "Home.useCallback[loadScenario]": (o)=>o.from_catalogue
                    }["Home.useCallback[loadScenario]"])) {
                        try {
                            const cat = await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$api$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["api"].getCatalogue();
                            catalogue = Object.fromEntries(cat.objects.map({
                                "Home.useCallback[loadScenario]": (c)=>[
                                        c.name,
                                        c
                                    ]
                            }["Home.useCallback[loadScenario]"]));
                        } catch  {
                        /* fall back to the bare reference */ }
                    }
                    const objects = rawObjects.map({
                        "Home.useCallback[loadScenario].objects": (spec)=>{
                            const o = spec.from_catalogue ? {
                                ...catalogue[spec.from_catalogue] ?? {},
                                ...spec
                            } : spec;
                            return {
                                id: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$store$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["uid"])("obj"),
                                presetKey: "leo-sat",
                                name: o.name || o.from_catalogue || "Object",
                                side: o.side || "none",
                                orbit: o.orbit || {
                                    alt_km: 800,
                                    inc_deg: 53,
                                    raan_deg: 0,
                                    u_deg: 0
                                },
                                dv_kms: o.dv_kms,
                                avoid: o.avoid,
                                payload: o.payload || null,
                                signature: o.signature,
                                sequence: (o.sequence || []).map({
                                    "Home.useCallback[loadScenario].objects": (s)=>({
                                            ...s
                                        })
                                }["Home.useCallback[loadScenario].objects"]),
                                sensors: (o.sensors || []).map({
                                    "Home.useCallback[loadScenario].objects": (s)=>({
                                            ...s
                                        })
                                }["Home.useCallback[loadScenario].objects"]),
                                from_catalogue: o.from_catalogue,
                                kind: o.kind,
                                spec: {
                                    ...spec
                                }
                            };
                        }
                    }["Home.useCallback[loadScenario].objects"]);
                    const stations = (data.stations || []).map({
                        "Home.useCallback[loadScenario].stations": (s)=>({
                                id: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$store$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["uid"])("stn"),
                                presetKey: "ground-radar-site",
                                name: s.name,
                                side: s.side || "blue",
                                lat: s.lat,
                                lon: s.lon,
                                sensors: (s.sensors || []).map({
                                    "Home.useCallback[loadScenario].stations": (x)=>({
                                            ...x
                                        })
                                }["Home.useCallback[loadScenario].stations"]),
                                spec: {
                                    ...s
                                }
                            })
                    }["Home.useCallback[loadScenario].stations"]);
                    __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$store$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useStore"].setState({
                        baseScenario: data,
                        spaceObjects: objects,
                        spaceStations: stations,
                        airUnits: [],
                        selectedId: objects[0]?.id ?? null
                    });
                } else {
                    const templates = data.templates || {};
                    const platforms = data.platforms || [];
                    const units = platforms.map({
                        "Home.useCallback[loadScenario].units": (p)=>{
                            const tplName = p.template;
                            // Fold the platform's own keys (behaviors, fuel, home, ...) into a
                            // private copy of its template: the loader applies platform keys
                            // on top of the template, so this is what the engine would use.
                            const { name, side, pos, template: _t, altitude, heading, waypoints, ...own } = p;
                            void _t;
                            const tpl = {
                                ...templates[tplName] || {},
                                ...own
                            };
                            if (tpl.kind === undefined && tplName) tpl.kind = tplName; // loader's default
                            const presetKey = guessPresetKey(tpl, presets);
                            const xyz = pos || [
                                0,
                                0
                            ];
                            return {
                                id: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$store$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["uid"])("u"),
                                presetKey,
                                name: name,
                                side: side || "blue",
                                pos: [
                                    xyz[0],
                                    xyz[1]
                                ],
                                altitude_km: altitude ?? (xyz.length > 2 ? xyz[2] : undefined),
                                heading_deg: heading ?? 0,
                                speed_kms: tpl.max_speed,
                                waypoints: waypoints,
                                template: tpl
                            };
                        }
                    }["Home.useCallback[loadScenario].units"]);
                    __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$store$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useStore"].setState({
                        baseScenario: data,
                        airUnits: units,
                        spaceObjects: [],
                        spaceStations: [],
                        selectedId: units[0]?.id ?? null
                    });
                }
                // clear run result when switching scenario
                setRunResult(null);
            } catch (e) {
                setBootError(e instanceof Error ? e.message : String(e));
            }
        }
    }["Home.useCallback[loadScenario]"], [
        scenarios,
        setScenario,
        setDomain,
        setWorld,
        setRunResult,
        presets
    ]);
    // ---- add an asset from a preset ----
    const addAsset = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "Home.useCallback[addAsset]": (presetKey)=>{
            if (!presets) return;
            const p = presets[presetKey];
            if (!p) return;
            if (domain === "space") {
                if (p.type === "space") {
                    const t = p.template;
                    const orbit = t.orbit || {
                        alt_km: 800,
                        inc_deg: 53,
                        raan_deg: 0,
                        u_deg: 0
                    };
                    const obj = {
                        id: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$store$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["uid"])("obj"),
                        presetKey,
                        name: `Sat-${spaceObjects.length + 1}`,
                        side: "blue",
                        orbit: {
                            ...orbit
                        },
                        dv_kms: t.dv_kms ?? 0.1,
                        avoid: t.avoid ?? false,
                        payload: t.payload || null,
                        signature: t.signature ?? 1.0,
                        sequence: [],
                        sensors: (t.sensors || []).map({
                            "Home.useCallback[addAsset]": (s)=>({
                                    ...s
                                })
                        }["Home.useCallback[addAsset]"])
                    };
                    addSpaceObject(obj);
                    __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$store$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useStore"].setState({
                        selectedId: obj.id
                    });
                } else if (p.type === "space-ground") {
                    const st = {
                        id: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$store$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["uid"])("stn"),
                        presetKey,
                        name: `Site-${spaceStations.length + 1}`,
                        side: "blue",
                        lat: p.defaults.lat ?? 35,
                        lon: p.defaults.lon ?? -100,
                        sensors: (p.template.sensors || []).map({
                            "Home.useCallback[addAsset]": (s)=>({
                                    ...s
                                })
                        }["Home.useCallback[addAsset]"])
                    };
                    addSpaceStation(st);
                    __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$store$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useStore"].setState({
                        selectedId: st.id
                    });
                }
            } else {
                // air-ground
                const tpl = JSON.parse(JSON.stringify(p.template));
                const u = {
                    id: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$store$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["uid"])("u"),
                    presetKey,
                    name: `${presetKey}-${airUnits.length + 1}`,
                    side: "blue",
                    pos: [
                        50 + Math.random() * 50,
                        30 + Math.random() * 30
                    ],
                    altitude_km: p.defaults.altitude_km,
                    heading_deg: p.defaults.heading_deg ?? 90,
                    speed_kms: p.defaults.speed_kms,
                    template: tpl
                };
                addAirUnit(u);
                __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$store$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useStore"].setState({
                    selectedId: u.id
                });
            }
        }
    }["Home.useCallback[addAsset]"], [
        domain,
        presets,
        spaceObjects.length,
        spaceStations.length,
        airUnits.length,
        addSpaceObject,
        addSpaceStation,
        addAirUnit
    ]);
    // ---- start a brand-new empty scenario from scratch ----
    const newScenario = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "Home.useCallback[newScenario]": (kind)=>{
            setDomain(kind);
            setScenario(kind === "space" ? "new-space-scenario" : "new-battle-scenario", kind === "space" ? "New Space Scenario" : "New Battle Scenario");
            setWorld({
                width: 300,
                height: 200,
                end_time: kind === "space" ? 7200 : 3600,
                dt: kind === "space" ? 10 : 2
            });
            setRunResult(null);
            __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$store$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useStore"].setState({
                baseScenario: null,
                airUnits: [],
                spaceObjects: [],
                spaceStations: [],
                selectedId: null
            });
        }
    }["Home.useCallback[newScenario]"], [
        setDomain,
        setScenario,
        setWorld,
        setRunResult
    ]);
    // ---- run the current scenario ----
    const runScenario = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "Home.useCallback[runScenario]": async ()=>{
            setRunning(true);
            setRunError(null);
            try {
                const scn = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$scenarioBuilder$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["buildCurrentScenario"])();
                const res = await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$api$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["api"].run({
                    scenario: scn,
                    seed: 7
                });
                setRunResult(res);
            } catch (e) {
                setRunError(e instanceof Error ? e.message : String(e));
            } finally{
                setRunning(false);
            }
        }
    }["Home.useCallback[runScenario]"], [
        domain,
        scenarioName,
        spaceObjects,
        spaceStations,
        airUnits,
        setRunning,
        setRunError,
        setRunResult
    ]);
    // ---- Enter key triggers Run (when not focused in an input) ----
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "Home.useEffect": ()=>{
            const onKey = {
                "Home.useEffect.onKey": (e)=>{
                    if (e.key !== "Enter") return;
                    const t = e.target;
                    if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.tagName === "SELECT" || t.isContentEditable)) {
                        return; // let form fields keep their behavior
                    }
                    if (!isRunning) {
                        e.preventDefault();
                        void runScenario();
                    }
                }
            }["Home.useEffect.onKey"];
            window.addEventListener("keydown", onKey);
            return ({
                "Home.useEffect": ()=>window.removeEventListener("keydown", onKey)
            })["Home.useEffect"];
        }
    }["Home.useEffect"], [
        isRunning,
        runScenario
    ]);
    // ---- status line ----
    const status = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMemo"])({
        "Home.useMemo[status]": ()=>{
            if (bootError) return {
                text: `boot error: ${bootError}`,
                color: "text-[#e0524a]"
            };
            if (scenariosLoading) return {
                text: "loading scenarios…",
                color: "text-[#7a8699]"
            };
            if (isRunning) return {
                text: "running simulation…",
                color: "text-[#f5b73d]"
            };
            if (runError) return {
                text: `run error: ${runError}`,
                color: "text-[#e0524a]"
            };
            if (runResult) {
                const r = runResult;
                if (r.domain === "space") {
                    return {
                        text: `${r.name}: ${r.objects.length} objects · ${r.frames.length} frames · ${r.events.length} events`,
                        color: "text-[#1f8a70]"
                    };
                }
                return {
                    text: `${r.replay.name}: winner=${r.replay.winner ?? "—"} · ${r.replay.platforms.length} units · ${r.replay.events.length} events`,
                    color: "text-[#1f8a70]"
                };
            }
            return {
                text: `scenario: ${scenarioName} — press Run (or Enter) to simulate`,
                color: "text-[#7a8699]"
            };
        }
    }["Home.useMemo[status]"], [
        bootError,
        scenariosLoading,
        isRunning,
        runError,
        runResult,
        scenarioName
    ]);
    const domainIcon = domain === "space" ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$globe$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Globe$3e$__["Globe"], {
        className: "w-3.5 h-3.5"
    }, void 0, false, {
        fileName: "[project]/src/app/page.tsx",
        lineNumber: 294,
        columnNumber: 43
    }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$plane$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Plane$3e$__["Plane"], {
        className: "w-3.5 h-3.5"
    }, void 0, false, {
        fileName: "[project]/src/app/page.tsx",
        lineNumber: 294,
        columnNumber: 79
    }, this);
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        className: "h-screen w-screen flex flex-col bg-[#0b0f1a] text-[#d6dde8] overflow-hidden",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("header", {
                className: "h-10 flex items-center px-3 border-b border-[#243049] bg-[#0f1320] shrink-0",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "flex items-center gap-2",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "w-6 h-6 rounded bg-[#f5b73d] text-[#0b0f1a] grid place-items-center font-bold text-sm",
                                children: "W"
                            }, void 0, false, {
                                fileName: "[project]/src/app/page.tsx",
                                lineNumber: 301,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "font-semibold text-sm tracking-tight",
                                children: "Wargaming Simulator"
                            }, void 0, false, {
                                fileName: "[project]/src/app/page.tsx",
                                lineNumber: 302,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                className: "text-[10px] text-[#7a8699] ml-2",
                                children: "mission-level wargame · air / ground / space"
                            }, void 0, false, {
                                fileName: "[project]/src/app/page.tsx",
                                lineNumber: 303,
                                columnNumber: 11
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/app/page.tsx",
                        lineNumber: 300,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "flex-1"
                    }, void 0, false, {
                        fileName: "[project]/src/app/page.tsx",
                        lineNumber: 305,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "flex items-center gap-2 text-[11px]",
                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                            className: `flex items-center gap-1 ${status.color}`,
                            children: [
                                isRunning && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$loader$2d$circle$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Loader2$3e$__["Loader2"], {
                                    className: "w-3 h-3 animate-spin"
                                }, void 0, false, {
                                    fileName: "[project]/src/app/page.tsx",
                                    lineNumber: 308,
                                    columnNumber: 27
                                }, this),
                                runError && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$triangle$2d$alert$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__AlertTriangle$3e$__["AlertTriangle"], {
                                    className: "w-3 h-3"
                                }, void 0, false, {
                                    fileName: "[project]/src/app/page.tsx",
                                    lineNumber: 309,
                                    columnNumber: 26
                                }, this),
                                status.text
                            ]
                        }, void 0, true, {
                            fileName: "[project]/src/app/page.tsx",
                            lineNumber: 307,
                            columnNumber: 11
                        }, this)
                    }, void 0, false, {
                        fileName: "[project]/src/app/page.tsx",
                        lineNumber: 306,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "flex-1"
                    }, void 0, false, {
                        fileName: "[project]/src/app/page.tsx",
                        lineNumber: 313,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                        onClick: ()=>void runScenario(),
                        disabled: isRunning,
                        className: "flex items-center gap-1.5 px-3 py-1 rounded bg-[#1f8a70] text-[#0b0f1a] text-[11px] font-semibold hover:bg-[#1f8a70]/90 disabled:opacity-50",
                        title: "Run the scenario (or press Enter)",
                        children: [
                            isRunning ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$loader$2d$circle$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Loader2$3e$__["Loader2"], {
                                className: "w-3 h-3 animate-spin"
                            }, void 0, false, {
                                fileName: "[project]/src/app/page.tsx",
                                lineNumber: 320,
                                columnNumber: 24
                            }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$play$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Play$3e$__["Play"], {
                                className: "w-3 h-3"
                            }, void 0, false, {
                                fileName: "[project]/src/app/page.tsx",
                                lineNumber: 320,
                                columnNumber: 71
                            }, this),
                            isRunning ? "Running…" : "Run"
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/app/page.tsx",
                        lineNumber: 314,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/src/app/page.tsx",
                lineNumber: 299,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "flex-1 grid grid-cols-[220px_1fr_360px] min-h-0",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("aside", {
                        className: "border-r border-[#243049] bg-[#0f1320] min-h-0",
                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$ProjectTree$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["ProjectTree"], {
                            scenarios: scenarios,
                            onPickScenario: (name)=>void loadScenario(name),
                            onAddAsset: addAsset,
                            onNewScenario: newScenario
                        }, void 0, false, {
                            fileName: "[project]/src/app/page.tsx",
                            lineNumber: 329,
                            columnNumber: 11
                        }, this)
                    }, void 0, false, {
                        fileName: "[project]/src/app/page.tsx",
                        lineNumber: 328,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("main", {
                        className: "relative bg-[#05080f] grid-bg min-h-0",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$Viewer3D$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Viewer3D"], {
                                result: runResult
                            }, void 0, false, {
                                fileName: "[project]/src/app/page.tsx",
                                lineNumber: 339,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "absolute top-2 left-2 flex items-center gap-2 text-[10px] text-[#7a8699] bg-[#0b0f1a]/80 px-2 py-1 rounded border border-[#243049] pointer-events-none",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        className: "text-[#f5b73d]",
                                        children: domainIcon
                                    }, void 0, false, {
                                        fileName: "[project]/src/app/page.tsx",
                                        lineNumber: 342,
                                        columnNumber: 13
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        className: "uppercase tracking-wider",
                                        children: domain
                                    }, void 0, false, {
                                        fileName: "[project]/src/app/page.tsx",
                                        lineNumber: 343,
                                        columnNumber: 13
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        children: "·"
                                    }, void 0, false, {
                                        fileName: "[project]/src/app/page.tsx",
                                        lineNumber: 344,
                                        columnNumber: 13
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        children: scenarioName
                                    }, void 0, false, {
                                        fileName: "[project]/src/app/page.tsx",
                                        lineNumber: 345,
                                        columnNumber: 13
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/src/app/page.tsx",
                                lineNumber: 341,
                                columnNumber: 11
                            }, this),
                            isRunning && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "absolute inset-0 bg-[#0b0f1a]/60 flex items-center justify-center pointer-events-none",
                                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "text-center",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$loader$2d$circle$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Loader2$3e$__["Loader2"], {
                                            className: "w-8 h-8 mx-auto animate-spin text-[#f5b73d]"
                                        }, void 0, false, {
                                            fileName: "[project]/src/app/page.tsx",
                                            lineNumber: 351,
                                            columnNumber: 17
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            className: "text-xs text-[#d6dde8] mt-2",
                                            children: "running simulation…"
                                        }, void 0, false, {
                                            fileName: "[project]/src/app/page.tsx",
                                            lineNumber: 352,
                                            columnNumber: 17
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/src/app/page.tsx",
                                    lineNumber: 350,
                                    columnNumber: 15
                                }, this)
                            }, void 0, false, {
                                fileName: "[project]/src/app/page.tsx",
                                lineNumber: 349,
                                columnNumber: 13
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/app/page.tsx",
                        lineNumber: 338,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("aside", {
                        className: "border-l border-[#243049] bg-[#0f1320] min-h-0",
                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$Editor$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Editor"], {}, void 0, false, {
                            fileName: "[project]/src/app/page.tsx",
                            lineNumber: 360,
                            columnNumber: 11
                        }, this)
                    }, void 0, false, {
                        fileName: "[project]/src/app/page.tsx",
                        lineNumber: 359,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/src/app/page.tsx",
                lineNumber: 326,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/src/app/page.tsx",
        lineNumber: 297,
        columnNumber: 5
    }, this);
}
_s(Home, "DbWJS6ljIHEZmPHbDC3qHwIN1jM=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$store$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useStore"],
        __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$store$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useStore"],
        __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$store$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useStore"],
        __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$store$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useStore"],
        __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$store$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useStore"],
        __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$store$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useStore"],
        __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$store$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useStore"],
        __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$store$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useStore"],
        __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$store$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useStore"],
        __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$store$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useStore"],
        __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$store$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useStore"],
        __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$store$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useStore"],
        __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$store$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useStore"],
        __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$store$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useStore"],
        __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$store$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useStore"],
        __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$store$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useStore"],
        __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$store$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useStore"],
        __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$store$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useStore"],
        __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$store$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useStore"]
    ];
});
_c = Home;
// ---- helpers ----------------------------------------------------------------
function guessPresetKey(tpl, presets) {
    if (!presets) return "mig-29";
    // pick the preset whose template best matches the platform's kind/symbol
    const kind = tpl.kind;
    const symbol = tpl.symbol;
    for (const [k, p] of Object.entries(presets)){
        if (p.template.kind === kind) return k;
    }
    // fallback by symbol
    for (const [k, p] of Object.entries(presets)){
        if (p.template.symbol === symbol) return k;
    }
    return "mig-29";
}
var _c;
__turbopack_context__.k.register(_c, "Home");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),"[project]/src/components/Editor.tsx [app-client] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "Editor",
    ()=>Editor
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$store$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/store.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$api$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/api.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$scenarioBuilder$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/scenarioBuilder.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$circle$2d$check$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__CheckCircle2$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/circle-check.js [app-client] (ecmascript) <export default as CheckCircle2>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$circle$2d$x$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__XCircle$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/circle-x.js [app-client] (ecmascript) <export default as XCircle>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$plus$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Plus$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/plus.js [app-client] (ecmascript) <export default as Plus>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$trash$2d$2$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Trash2$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/trash-2.js [app-client] (ecmascript) <export default as Trash2>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$rocket$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Rocket$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/rocket.js [app-client] (ecmascript) <export default as Rocket>");
;
var _s = __turbopack_context__.k.signature(), _s1 = __turbopack_context__.k.signature(), _s2 = __turbopack_context__.k.signature(), _s3 = __turbopack_context__.k.signature(), _s4 = __turbopack_context__.k.signature(), _s5 = __turbopack_context__.k.signature(), _s6 = __turbopack_context__.k.signature();
"use client";
;
;
;
;
;
function Editor() {
    _s();
    const domain = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$store$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useStore"])({
        "Editor.useStore[domain]": (s)=>s.domain
    }["Editor.useStore[domain]"]);
    return domain === "space" ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(SpaceEditor, {}, void 0, false, {
        fileName: "[project]/src/components/Editor.tsx",
        lineNumber: 11,
        columnNumber: 31
    }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(AirGroundEditor, {}, void 0, false, {
        fileName: "[project]/src/components/Editor.tsx",
        lineNumber: 11,
        columnNumber: 49
    }, this);
}
_s(Editor, "KmZ5Jy8bIPu05FS7zD84p/UPa78=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$store$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useStore"]
    ];
});
_c = Editor;
// ============================================================================
// Space editor
// ============================================================================
function SpaceEditor() {
    _s1();
    const objects = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$store$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useStore"])({
        "SpaceEditor.useStore[objects]": (s)=>s.spaceObjects
    }["SpaceEditor.useStore[objects]"]);
    const stations = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$store$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useStore"])({
        "SpaceEditor.useStore[stations]": (s)=>s.spaceStations
    }["SpaceEditor.useStore[stations]"]);
    const selectedId = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$store$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useStore"])({
        "SpaceEditor.useStore[selectedId]": (s)=>s.selectedId
    }["SpaceEditor.useStore[selectedId]"]);
    const presets = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$store$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useStore"])({
        "SpaceEditor.useStore[presets]": (s)=>s.presets
    }["SpaceEditor.useStore[presets]"]);
    const selectedObj = objects.find((o)=>o.id === selectedId) || null;
    const selectedStation = stations.find((s)=>s.id === selectedId) || null;
    if (selectedObj) return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(SpaceObjectForm, {
        obj: selectedObj,
        preset: presets?.[selectedObj.presetKey]
    }, void 0, false, {
        fileName: "[project]/src/components/Editor.tsx",
        lineNumber: 26,
        columnNumber: 27
    }, this);
    if (selectedStation) return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(StationForm, {
        station: selectedStation,
        preset: presets?.[selectedStation.presetKey]
    }, void 0, false, {
        fileName: "[project]/src/components/Editor.tsx",
        lineNumber: 27,
        columnNumber: 31
    }, this);
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(EmptyHint, {
        text: "Select an object or station from the tree, or add one with 'Add Asset'."
    }, void 0, false, {
        fileName: "[project]/src/components/Editor.tsx",
        lineNumber: 28,
        columnNumber: 10
    }, this);
}
_s1(SpaceEditor, "Lpv6INNBGGlR+MfLWzmoTSnASxY=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$store$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useStore"],
        __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$store$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useStore"],
        __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$store$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useStore"],
        __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$store$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useStore"]
    ];
});
_c1 = SpaceEditor;
function SpaceObjectForm({ obj, preset }) {
    _s2();
    const update = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$store$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useStore"])({
        "SpaceObjectForm.useStore[update]": (s)=>s.updateSpaceObject
    }["SpaceObjectForm.useStore[update]"]);
    const verifyResults = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$store$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useStore"])({
        "SpaceObjectForm.useStore[verifyResults]": (s)=>s.verifyResults
    }["SpaceObjectForm.useStore[verifyResults]"]);
    const setVerifyResult = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$store$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useStore"])({
        "SpaceObjectForm.useStore[setVerifyResult]": (s)=>s.setVerifyResult
    }["SpaceObjectForm.useStore[setVerifyResult]"]);
    const verify = verifyResults[obj.id];
    const [verifying, setVerifying] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(false);
    const [verifyError, setVerifyError] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(null);
    const orbit = obj.orbit;
    async function doVerify() {
        setVerifying(true);
        setVerifyError(null);
        try {
            // Send the whole scenario so Verify runs the same engine steps as Run,
            // with every other object (rendezvous targets included) in place.
            const scenario = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$scenarioBuilder$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["buildCurrentScenario"])();
            if (scenario.domain !== "space") throw new Error("Verify Mission needs a space scenario");
            const res = await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$api$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["api"].verifyMission({
                scenario,
                object: obj.name
            });
            setVerifyResult(obj.id, res);
        } catch (e) {
            setVerifyError(e instanceof Error ? e.message : String(e));
        } finally{
            setVerifying(false);
        }
    }
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        className: "h-full flex flex-col text-xs",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(Header, {
                title: `${obj.name}`,
                subtitle: `${obj.side.toUpperCase()} · ${preset?.label ?? obj.presetKey}`,
                icon: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$rocket$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Rocket$3e$__["Rocket"], {
                    className: "w-3.5 h-3.5"
                }, void 0, false, {
                    fileName: "[project]/src/components/Editor.tsx",
                    lineNumber: 69,
                    columnNumber: 15
                }, this)
            }, void 0, false, {
                fileName: "[project]/src/components/Editor.tsx",
                lineNumber: 66,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "flex-1 overflow-y-auto scroll-thin p-3 space-y-4",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(Group, {
                        label: "Identity",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(Field, {
                                label: "Name",
                                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                    className: "input-dark w-full",
                                    value: obj.name,
                                    onChange: (e)=>update(obj.id, {
                                            name: e.target.value
                                        })
                                }, void 0, false, {
                                    fileName: "[project]/src/components/Editor.tsx",
                                    lineNumber: 76,
                                    columnNumber: 13
                                }, this)
                            }, void 0, false, {
                                fileName: "[project]/src/components/Editor.tsx",
                                lineNumber: 75,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(Field, {
                                label: "Side",
                                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("select", {
                                    className: "input-dark w-full",
                                    value: obj.side,
                                    onChange: (e)=>update(obj.id, {
                                            side: e.target.value
                                        }),
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                            value: "blue",
                                            children: "blue"
                                        }, void 0, false, {
                                            fileName: "[project]/src/components/Editor.tsx",
                                            lineNumber: 88,
                                            columnNumber: 15
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                            value: "red",
                                            children: "red"
                                        }, void 0, false, {
                                            fileName: "[project]/src/components/Editor.tsx",
                                            lineNumber: 89,
                                            columnNumber: 15
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/src/components/Editor.tsx",
                                    lineNumber: 83,
                                    columnNumber: 13
                                }, this)
                            }, void 0, false, {
                                fileName: "[project]/src/components/Editor.tsx",
                                lineNumber: 82,
                                columnNumber: 11
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/components/Editor.tsx",
                        lineNumber: 74,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(Group, {
                        label: "Orbit",
                        children: orbit.alt_km === undefined ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "space-y-1.5 text-[10px] text-[#7a8699]",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    children: [
                                        "Defined in the scenario file as",
                                        " ",
                                        orbit.tle ? "a TLE" : orbit.intercept ? "an intercept of another object" : "orbital elements",
                                        "; it is sent to the engine unchanged."
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/src/components/Editor.tsx",
                                    lineNumber: 98,
                                    columnNumber: 15
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                    className: "px-1.5 py-0.5 rounded border border-[#243049] text-[#d6dde8] hover:border-[#f5b73d]",
                                    onClick: ()=>update(obj.id, {
                                            orbit: {
                                                alt_km: 800,
                                                inc_deg: 53,
                                                raan_deg: 0,
                                                u_deg: 0
                                            }
                                        }),
                                    children: "Replace with a circular orbit"
                                }, void 0, false, {
                                    fileName: "[project]/src/components/Editor.tsx",
                                    lineNumber: 103,
                                    columnNumber: 15
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/src/components/Editor.tsx",
                            lineNumber: 97,
                            columnNumber: 13
                        }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Fragment"], {
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(Field, {
                                    label: "Altitude (km)",
                                    children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                        type: "number",
                                        className: "input-dark w-full",
                                        value: orbit.alt_km ?? 800,
                                        onChange: (e)=>update(obj.id, {
                                                orbit: {
                                                    ...orbit,
                                                    alt_km: parseFloat(e.target.value)
                                                }
                                            })
                                    }, void 0, false, {
                                        fileName: "[project]/src/components/Editor.tsx",
                                        lineNumber: 113,
                                        columnNumber: 13
                                    }, this)
                                }, void 0, false, {
                                    fileName: "[project]/src/components/Editor.tsx",
                                    lineNumber: 112,
                                    columnNumber: 11
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(Field, {
                                    label: "Inclination (deg)",
                                    children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                        type: "number",
                                        className: "input-dark w-full",
                                        value: orbit.inc_deg ?? 0,
                                        onChange: (e)=>update(obj.id, {
                                                orbit: {
                                                    ...orbit,
                                                    inc_deg: parseFloat(e.target.value)
                                                }
                                            })
                                    }, void 0, false, {
                                        fileName: "[project]/src/components/Editor.tsx",
                                        lineNumber: 123,
                                        columnNumber: 13
                                    }, this)
                                }, void 0, false, {
                                    fileName: "[project]/src/components/Editor.tsx",
                                    lineNumber: 122,
                                    columnNumber: 11
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(Field, {
                                    label: "RAAN (deg)",
                                    children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                        type: "number",
                                        className: "input-dark w-full",
                                        value: orbit.raan_deg ?? 0,
                                        onChange: (e)=>update(obj.id, {
                                                orbit: {
                                                    ...orbit,
                                                    raan_deg: parseFloat(e.target.value)
                                                }
                                            })
                                    }, void 0, false, {
                                        fileName: "[project]/src/components/Editor.tsx",
                                        lineNumber: 133,
                                        columnNumber: 13
                                    }, this)
                                }, void 0, false, {
                                    fileName: "[project]/src/components/Editor.tsx",
                                    lineNumber: 132,
                                    columnNumber: 11
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(Field, {
                                    label: "Anomaly u (deg)",
                                    children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                        type: "number",
                                        className: "input-dark w-full",
                                        value: orbit.u_deg ?? 0,
                                        onChange: (e)=>update(obj.id, {
                                                orbit: {
                                                    ...orbit,
                                                    u_deg: parseFloat(e.target.value)
                                                }
                                            })
                                    }, void 0, false, {
                                        fileName: "[project]/src/components/Editor.tsx",
                                        lineNumber: 143,
                                        columnNumber: 13
                                    }, this)
                                }, void 0, false, {
                                    fileName: "[project]/src/components/Editor.tsx",
                                    lineNumber: 142,
                                    columnNumber: 11
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/src/components/Editor.tsx",
                            lineNumber: 111,
                            columnNumber: 11
                        }, this)
                    }, void 0, false, {
                        fileName: "[project]/src/components/Editor.tsx",
                        lineNumber: 95,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(Group, {
                        label: "Capabilities",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(Field, {
                                label: "Δv budget (km/s)",
                                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                    type: "number",
                                    step: "0.01",
                                    className: "input-dark w-full",
                                    value: obj.dv_kms ?? 0,
                                    onChange: (e)=>update(obj.id, {
                                            dv_kms: parseFloat(e.target.value)
                                        })
                                }, void 0, false, {
                                    fileName: "[project]/src/components/Editor.tsx",
                                    lineNumber: 159,
                                    columnNumber: 13
                                }, this)
                            }, void 0, false, {
                                fileName: "[project]/src/components/Editor.tsx",
                                lineNumber: 158,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(Field, {
                                label: "Signature",
                                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                    type: "number",
                                    step: "0.1",
                                    className: "input-dark w-full",
                                    value: obj.signature ?? 1.0,
                                    onChange: (e)=>update(obj.id, {
                                            signature: parseFloat(e.target.value)
                                        })
                                }, void 0, false, {
                                    fileName: "[project]/src/components/Editor.tsx",
                                    lineNumber: 168,
                                    columnNumber: 13
                                }, this)
                            }, void 0, false, {
                                fileName: "[project]/src/components/Editor.tsx",
                                lineNumber: 167,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(Field, {
                                label: "Auto-avoid conjunctions",
                                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                    type: "checkbox",
                                    checked: obj.avoid ?? false,
                                    onChange: (e)=>update(obj.id, {
                                            avoid: e.target.checked
                                        })
                                }, void 0, false, {
                                    fileName: "[project]/src/components/Editor.tsx",
                                    lineNumber: 177,
                                    columnNumber: 13
                                }, this)
                            }, void 0, false, {
                                fileName: "[project]/src/components/Editor.tsx",
                                lineNumber: 176,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(Field, {
                                label: "Payload",
                                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("select", {
                                    className: "input-dark w-full",
                                    value: obj.payload?.type ?? "",
                                    onChange: (e)=>update(obj.id, {
                                            payload: e.target.value ? {
                                                type: e.target.value,
                                                min_elev_deg: 15
                                            } : null
                                        }),
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                            value: "",
                                            children: "(none)"
                                        }, void 0, false, {
                                            fileName: "[project]/src/components/Editor.tsx",
                                            lineNumber: 195,
                                            columnNumber: 15
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                            value: "isr",
                                            children: "ISR imaging"
                                        }, void 0, false, {
                                            fileName: "[project]/src/components/Editor.tsx",
                                            lineNumber: 196,
                                            columnNumber: 15
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                            value: "comms",
                                            children: "Communications"
                                        }, void 0, false, {
                                            fileName: "[project]/src/components/Editor.tsx",
                                            lineNumber: 197,
                                            columnNumber: 15
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/src/components/Editor.tsx",
                                    lineNumber: 184,
                                    columnNumber: 13
                                }, this)
                            }, void 0, false, {
                                fileName: "[project]/src/components/Editor.tsx",
                                lineNumber: 183,
                                columnNumber: 11
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/components/Editor.tsx",
                        lineNumber: 157,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(MissionSequenceEditor, {
                        obj: obj
                    }, void 0, false, {
                        fileName: "[project]/src/components/Editor.tsx",
                        lineNumber: 203,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "rounded border border-[#243049] bg-[#0f1320] p-2 space-y-2",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "flex items-center justify-between",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        className: "panel-header",
                                        children: "Verify Mission"
                                    }, void 0, false, {
                                        fileName: "[project]/src/components/Editor.tsx",
                                        lineNumber: 208,
                                        columnNumber: 13
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                        onClick: doVerify,
                                        disabled: verifying,
                                        className: "px-2 py-1 rounded bg-[#1f8a70] text-[#0b0f1a] text-[11px] font-semibold disabled:opacity-50",
                                        children: verifying ? "Verifying..." : "Verify Mission"
                                    }, void 0, false, {
                                        fileName: "[project]/src/components/Editor.tsx",
                                        lineNumber: 209,
                                        columnNumber: 13
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/src/components/Editor.tsx",
                                lineNumber: 207,
                                columnNumber: 11
                            }, this),
                            verifyError && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "text-[10px] text-[#e0524a]",
                                children: verifyError
                            }, void 0, false, {
                                fileName: "[project]/src/components/Editor.tsx",
                                lineNumber: 217,
                                columnNumber: 27
                            }, this),
                            verify && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(VerifyResultView, {
                                result: verify
                            }, void 0, false, {
                                fileName: "[project]/src/components/Editor.tsx",
                                lineNumber: 218,
                                columnNumber: 22
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/components/Editor.tsx",
                        lineNumber: 206,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/src/components/Editor.tsx",
                lineNumber: 72,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/src/components/Editor.tsx",
        lineNumber: 65,
        columnNumber: 5
    }, this);
}
_s2(SpaceObjectForm, "f4/YUl53FCRYSruJVqbtmvAYZxs=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$store$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useStore"],
        __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$store$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useStore"],
        __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$store$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useStore"]
    ];
});
_c2 = SpaceObjectForm;
function MissionSequenceEditor({ obj }) {
    _s3();
    const update = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$store$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useStore"])({
        "MissionSequenceEditor.useStore[update]": (s)=>s.updateSpaceObject
    }["MissionSequenceEditor.useStore[update]"]);
    const seq = obj.sequence;
    function addStep(kind) {
        const baseStep = {
            do: kind,
            at: (seq[seq.length - 1]?.at ?? 0) + 300
        };
        if (kind === "hohmann") baseStep.alt_km = 850;
        if (kind === "tangent") baseStep.apsis_alt_km = 1200;
        if (kind === "circularize") baseStep.when = "apoapsis";
        if (kind === "change_inclination") {
            baseStep.inc_deg = orbitInc + 5;
            baseStep.when = "ascending_node"; // cheapest place for a plane change
        }
        if (kind === "burn") baseStep.prograde_ms = 50;
        if (kind === "rendezvous") {
            baseStep.target = "";
            baseStep.tof_s = 3000;
            baseStep.standoff_km = 20;
        }
        update(obj.id, {
            sequence: [
                ...seq,
                baseStep
            ]
        });
    }
    const orbitInc = obj.orbit.inc_deg ?? 0;
    function patchStep(i, patch) {
        const next = seq.map((s, j)=>i === j ? {
                ...s,
                ...patch
            } : s);
        update(obj.id, {
            sequence: next
        });
    }
    function removeStep(i) {
        update(obj.id, {
            sequence: seq.filter((_, j)=>j !== i)
        });
    }
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(Group, {
        label: "Mission Sequence",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "space-y-1.5",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "grid grid-cols-[20px_1fr_60px_70px_70px_24px] gap-1 text-[10px] text-[#7a8699] uppercase",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                children: "#"
                            }, void 0, false, {
                                fileName: "[project]/src/components/Editor.tsx",
                                lineNumber: 265,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                children: "Event Type"
                            }, void 0, false, {
                                fileName: "[project]/src/components/Editor.tsx",
                                lineNumber: 266,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                children: "at (s)"
                            }, void 0, false, {
                                fileName: "[project]/src/components/Editor.tsx",
                                lineNumber: 267,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                children: "then wait for"
                            }, void 0, false, {
                                fileName: "[project]/src/components/Editor.tsx",
                                lineNumber: 268,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                children: "Param"
                            }, void 0, false, {
                                fileName: "[project]/src/components/Editor.tsx",
                                lineNumber: 269,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {}, void 0, false, {
                                fileName: "[project]/src/components/Editor.tsx",
                                lineNumber: 270,
                                columnNumber: 11
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/components/Editor.tsx",
                        lineNumber: 264,
                        columnNumber: 9
                    }, this),
                    seq.length === 0 && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "text-[10px] text-[#7a8699] px-1 py-2",
                        children: "No steps. Add one below."
                    }, void 0, false, {
                        fileName: "[project]/src/components/Editor.tsx",
                        lineNumber: 273,
                        columnNumber: 11
                    }, this),
                    seq.map((s, i)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "grid grid-cols-[20px_1fr_60px_70px_70px_24px] gap-1 items-center text-[11px]",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                    className: "text-[#7a8699]",
                                    children: i + 1
                                }, void 0, false, {
                                    fileName: "[project]/src/components/Editor.tsx",
                                    lineNumber: 280,
                                    columnNumber: 13
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("select", {
                                    className: "input-dark",
                                    value: s.do,
                                    onChange: (e)=>patchStep(i, {
                                            do: e.target.value
                                        }),
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                            value: "sequence",
                                            children: "SEQUENCE"
                                        }, void 0, false, {
                                            fileName: "[project]/src/components/Editor.tsx",
                                            lineNumber: 286,
                                            columnNumber: 15
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                            value: "hohmann",
                                            children: "HOHMANN"
                                        }, void 0, false, {
                                            fileName: "[project]/src/components/Editor.tsx",
                                            lineNumber: 287,
                                            columnNumber: 15
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                            value: "tangent",
                                            children: "TANGENT"
                                        }, void 0, false, {
                                            fileName: "[project]/src/components/Editor.tsx",
                                            lineNumber: 288,
                                            columnNumber: 15
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                            value: "circularize",
                                            children: "CIRCULARIZE"
                                        }, void 0, false, {
                                            fileName: "[project]/src/components/Editor.tsx",
                                            lineNumber: 289,
                                            columnNumber: 15
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                            value: "change_inclination",
                                            children: "CHANGE_INCLINATION"
                                        }, void 0, false, {
                                            fileName: "[project]/src/components/Editor.tsx",
                                            lineNumber: 290,
                                            columnNumber: 15
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                            value: "burn",
                                            children: "BURN (prograde)"
                                        }, void 0, false, {
                                            fileName: "[project]/src/components/Editor.tsx",
                                            lineNumber: 291,
                                            columnNumber: 15
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                            value: "rendezvous",
                                            children: "RENDEZVOUS"
                                        }, void 0, false, {
                                            fileName: "[project]/src/components/Editor.tsx",
                                            lineNumber: 292,
                                            columnNumber: 15
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/src/components/Editor.tsx",
                                    lineNumber: 281,
                                    columnNumber: 13
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                    type: "number",
                                    className: "input-dark",
                                    value: s.at,
                                    onChange: (e)=>patchStep(i, {
                                            at: parseFloat(e.target.value)
                                        })
                                }, void 0, false, {
                                    fileName: "[project]/src/components/Editor.tsx",
                                    lineNumber: 294,
                                    columnNumber: 13
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("select", {
                                    className: "input-dark",
                                    title: "After 'at', wait until the satellite reaches this point on its orbit",
                                    value: s.when ?? "now",
                                    onChange: (e)=>patchStep(i, {
                                            when: e.target.value
                                        }),
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                            value: "now",
                                            children: "—"
                                        }, void 0, false, {
                                            fileName: "[project]/src/components/Editor.tsx",
                                            lineNumber: 306,
                                            columnNumber: 15
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                            value: "apoapsis",
                                            children: "apoapsis"
                                        }, void 0, false, {
                                            fileName: "[project]/src/components/Editor.tsx",
                                            lineNumber: 307,
                                            columnNumber: 15
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                            value: "periapsis",
                                            children: "periapsis"
                                        }, void 0, false, {
                                            fileName: "[project]/src/components/Editor.tsx",
                                            lineNumber: 308,
                                            columnNumber: 15
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                            value: "ascending_node",
                                            children: "asc. node"
                                        }, void 0, false, {
                                            fileName: "[project]/src/components/Editor.tsx",
                                            lineNumber: 309,
                                            columnNumber: 15
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                            value: "descending_node",
                                            children: "desc. node"
                                        }, void 0, false, {
                                            fileName: "[project]/src/components/Editor.tsx",
                                            lineNumber: 310,
                                            columnNumber: 15
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/src/components/Editor.tsx",
                                    lineNumber: 300,
                                    columnNumber: 13
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(ParamInput, {
                                    step: s,
                                    onChange: (p)=>patchStep(i, p)
                                }, void 0, false, {
                                    fileName: "[project]/src/components/Editor.tsx",
                                    lineNumber: 312,
                                    columnNumber: 13
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                    onClick: ()=>removeStep(i),
                                    className: "text-[#7a8699] hover:text-[#e0524a]",
                                    children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$trash$2d$2$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Trash2$3e$__["Trash2"], {
                                        className: "w-3 h-3"
                                    }, void 0, false, {
                                        fileName: "[project]/src/components/Editor.tsx",
                                        lineNumber: 317,
                                        columnNumber: 15
                                    }, this)
                                }, void 0, false, {
                                    fileName: "[project]/src/components/Editor.tsx",
                                    lineNumber: 313,
                                    columnNumber: 13
                                }, this)
                            ]
                        }, i, true, {
                            fileName: "[project]/src/components/Editor.tsx",
                            lineNumber: 276,
                            columnNumber: 11
                        }, this))
                ]
            }, void 0, true, {
                fileName: "[project]/src/components/Editor.tsx",
                lineNumber: 262,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "flex flex-wrap gap-1 mt-2",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(StepBtn, {
                        label: "Hohmann",
                        onClick: ()=>addStep("hohmann")
                    }, void 0, false, {
                        fileName: "[project]/src/components/Editor.tsx",
                        lineNumber: 323,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(StepBtn, {
                        label: "Tangent",
                        onClick: ()=>addStep("tangent")
                    }, void 0, false, {
                        fileName: "[project]/src/components/Editor.tsx",
                        lineNumber: 324,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(StepBtn, {
                        label: "Circularize",
                        onClick: ()=>addStep("circularize")
                    }, void 0, false, {
                        fileName: "[project]/src/components/Editor.tsx",
                        lineNumber: 325,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(StepBtn, {
                        label: "Change Inclination",
                        onClick: ()=>addStep("change_inclination")
                    }, void 0, false, {
                        fileName: "[project]/src/components/Editor.tsx",
                        lineNumber: 326,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(StepBtn, {
                        label: "Prograde Burn",
                        onClick: ()=>addStep("burn")
                    }, void 0, false, {
                        fileName: "[project]/src/components/Editor.tsx",
                        lineNumber: 327,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(StepBtn, {
                        label: "Rendezvous",
                        onClick: ()=>addStep("rendezvous")
                    }, void 0, false, {
                        fileName: "[project]/src/components/Editor.tsx",
                        lineNumber: 328,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(StepBtn, {
                        label: "Sequence Marker",
                        onClick: ()=>addStep("sequence")
                    }, void 0, false, {
                        fileName: "[project]/src/components/Editor.tsx",
                        lineNumber: 329,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/src/components/Editor.tsx",
                lineNumber: 322,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/src/components/Editor.tsx",
        lineNumber: 261,
        columnNumber: 5
    }, this);
}
_s3(MissionSequenceEditor, "gsuNiFu7SgAWb0mzOfR5qiOjVek=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$store$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useStore"]
    ];
});
_c3 = MissionSequenceEditor;
function ParamInput({ step, onChange }) {
    const kind = step.do;
    if (kind === "hohmann" || kind === "tangent") {
        return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
            type: "number",
            className: "input-dark",
            placeholder: "alt_km",
            value: step.alt_km ?? step.apsis_alt_km ?? "",
            onChange: (e)=>onChange(kind === "tangent" ? {
                    apsis_alt_km: parseFloat(e.target.value)
                } : {
                    alt_km: parseFloat(e.target.value)
                })
        }, void 0, false, {
            fileName: "[project]/src/components/Editor.tsx",
            lineNumber: 345,
            columnNumber: 7
        }, this);
    }
    if (kind === "change_inclination") {
        return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
            type: "number",
            className: "input-dark",
            placeholder: "inc_deg",
            value: step.inc_deg ?? "",
            onChange: (e)=>onChange({
                    inc_deg: parseFloat(e.target.value)
                })
        }, void 0, false, {
            fileName: "[project]/src/components/Editor.tsx",
            lineNumber: 358,
            columnNumber: 7
        }, this);
    }
    if (kind === "burn") {
        return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
            type: "number",
            className: "input-dark",
            placeholder: "m/s",
            value: step.prograde_ms ?? "",
            onChange: (e)=>onChange({
                    prograde_ms: parseFloat(e.target.value)
                })
        }, void 0, false, {
            fileName: "[project]/src/components/Editor.tsx",
            lineNumber: 369,
            columnNumber: 7
        }, this);
    }
    if (kind === "rendezvous") {
        return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
            type: "text",
            className: "input-dark",
            placeholder: "target",
            value: step.target ?? "",
            onChange: (e)=>onChange({
                    target: e.target.value
                })
        }, void 0, false, {
            fileName: "[project]/src/components/Editor.tsx",
            lineNumber: 380,
            columnNumber: 7
        }, this);
    }
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
        className: "text-[10px] text-[#7a8699]",
        children: "—"
    }, void 0, false, {
        fileName: "[project]/src/components/Editor.tsx",
        lineNumber: 389,
        columnNumber: 10
    }, this);
}
_c4 = ParamInput;
function StepBtn({ label, onClick }) {
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
        onClick: onClick,
        className: "px-1.5 py-0.5 text-[10px] rounded border border-[#243049] text-[#d6dde8] hover:border-[#f5b73d] hover:text-[#f5b73d]",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$plus$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Plus$3e$__["Plus"], {
                className: "inline w-2.5 h-2.5 mr-0.5"
            }, void 0, false, {
                fileName: "[project]/src/components/Editor.tsx",
                lineNumber: 398,
                columnNumber: 7
            }, this),
            label
        ]
    }, void 0, true, {
        fileName: "[project]/src/components/Editor.tsx",
        lineNumber: 394,
        columnNumber: 5
    }, this);
}
_c5 = StepBtn;
function VerifyResultView({ result }) {
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        className: "space-y-1.5",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "flex items-center gap-2 text-[11px]",
                children: [
                    result.ok ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$circle$2d$check$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__CheckCircle2$3e$__["CheckCircle2"], {
                        className: "w-3.5 h-3.5 text-[#1f8a70]"
                    }, void 0, false, {
                        fileName: "[project]/src/components/Editor.tsx",
                        lineNumber: 409,
                        columnNumber: 11
                    }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$circle$2d$x$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__XCircle$3e$__["XCircle"], {
                        className: "w-3.5 h-3.5 text-[#e0524a]"
                    }, void 0, false, {
                        fileName: "[project]/src/components/Editor.tsx",
                        lineNumber: 411,
                        columnNumber: 11
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                        className: result.ok ? "text-[#1f8a70]" : "text-[#e0524a]",
                        children: result.ok ? "PASS" : "FAIL"
                    }, void 0, false, {
                        fileName: "[project]/src/components/Editor.tsx",
                        lineNumber: 413,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                        className: "text-[#7a8699]",
                        children: "·"
                    }, void 0, false, {
                        fileName: "[project]/src/components/Editor.tsx",
                        lineNumber: 416,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                        children: [
                            "Total Δv: ",
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                className: "font-mono text-[#f5b73d]",
                                children: [
                                    result.total_dv_ms.toFixed(1),
                                    " m/s"
                                ]
                            }, void 0, true, {
                                fileName: "[project]/src/components/Editor.tsx",
                                lineNumber: 417,
                                columnNumber: 25
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/components/Editor.tsx",
                        lineNumber: 417,
                        columnNumber: 9
                    }, this),
                    result.budget_kms !== null && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Fragment"], {
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                className: "text-[#7a8699]",
                                children: "·"
                            }, void 0, false, {
                                fileName: "[project]/src/components/Editor.tsx",
                                lineNumber: 420,
                                columnNumber: 13
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                children: [
                                    "Budget: ",
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        className: "font-mono",
                                        children: [
                                            (result.budget_kms * 1000).toFixed(0),
                                            " m/s"
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/src/components/Editor.tsx",
                                        lineNumber: 422,
                                        columnNumber: 23
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/src/components/Editor.tsx",
                                lineNumber: 421,
                                columnNumber: 13
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/components/Editor.tsx",
                        lineNumber: 419,
                        columnNumber: 11
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/src/components/Editor.tsx",
                lineNumber: 407,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "rounded border border-[#243049] bg-[#0b0f1a] divide-y divide-[#1c2333]",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "grid grid-cols-[24px_1fr_70px_70px_1fr] gap-1 px-2 py-1 text-[10px] uppercase text-[#7a8699]",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                children: "#"
                            }, void 0, false, {
                                fileName: "[project]/src/components/Editor.tsx",
                                lineNumber: 429,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                children: "Event"
                            }, void 0, false, {
                                fileName: "[project]/src/components/Editor.tsx",
                                lineNumber: 430,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                children: "at (s)"
                            }, void 0, false, {
                                fileName: "[project]/src/components/Editor.tsx",
                                lineNumber: 431,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                children: "Δv (m/s)"
                            }, void 0, false, {
                                fileName: "[project]/src/components/Editor.tsx",
                                lineNumber: 432,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                children: "Status"
                            }, void 0, false, {
                                fileName: "[project]/src/components/Editor.tsx",
                                lineNumber: 433,
                                columnNumber: 11
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/components/Editor.tsx",
                        lineNumber: 428,
                        columnNumber: 9
                    }, this),
                    result.rows.map((r, i)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "grid grid-cols-[24px_1fr_70px_70px_1fr] gap-1 px-2 py-1 text-[11px] font-mono",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                    className: "text-[#7a8699]",
                                    children: r.step >= 0 ? r.step + 1 : "–"
                                }, void 0, false, {
                                    fileName: "[project]/src/components/Editor.tsx",
                                    lineNumber: 440,
                                    columnNumber: 13
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                    className: "text-[#d6dde8] truncate",
                                    children: r.label
                                }, void 0, false, {
                                    fileName: "[project]/src/components/Editor.tsx",
                                    lineNumber: 441,
                                    columnNumber: 13
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                    className: "text-[#d6dde8]",
                                    children: r.at.toFixed(0)
                                }, void 0, false, {
                                    fileName: "[project]/src/components/Editor.tsx",
                                    lineNumber: 442,
                                    columnNumber: 13
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                    className: "text-[#f5b73d]",
                                    children: r.dv_ms.toFixed(1)
                                }, void 0, false, {
                                    fileName: "[project]/src/components/Editor.tsx",
                                    lineNumber: 443,
                                    columnNumber: 13
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                    className: r.ok ? "text-[#1f8a70]" : "text-[#e0524a]",
                                    children: r.ok ? "OK" : r.why
                                }, void 0, false, {
                                    fileName: "[project]/src/components/Editor.tsx",
                                    lineNumber: 444,
                                    columnNumber: 13
                                }, this)
                            ]
                        }, i, true, {
                            fileName: "[project]/src/components/Editor.tsx",
                            lineNumber: 436,
                            columnNumber: 11
                        }, this))
                ]
            }, void 0, true, {
                fileName: "[project]/src/components/Editor.tsx",
                lineNumber: 427,
                columnNumber: 7
            }, this),
            result.initial_orbit && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "text-[10px] text-[#7a8699] font-mono",
                children: [
                    "Initial: ",
                    result.initial_orbit.perigee_alt_km.toFixed(0),
                    " × ",
                    result.initial_orbit.apogee_alt_km.toFixed(0),
                    " km, i=",
                    result.initial_orbit.inc_deg.toFixed(1),
                    "°, T=",
                    result.initial_orbit.period_s.toFixed(0),
                    "s"
                ]
            }, void 0, true, {
                fileName: "[project]/src/components/Editor.tsx",
                lineNumber: 451,
                columnNumber: 9
            }, this),
            result.final_orbit && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "text-[10px] text-[#7a8699] font-mono",
                children: [
                    "Final: ",
                    result.final_orbit.perigee_alt_km.toFixed(0),
                    " × ",
                    result.final_orbit.apogee_alt_km.toFixed(0),
                    " km, i=",
                    result.final_orbit.inc_deg.toFixed(1),
                    "°, T=",
                    result.final_orbit.period_s.toFixed(0),
                    "s"
                ]
            }, void 0, true, {
                fileName: "[project]/src/components/Editor.tsx",
                lineNumber: 456,
                columnNumber: 9
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/src/components/Editor.tsx",
        lineNumber: 406,
        columnNumber: 5
    }, this);
}
_c6 = VerifyResultView;
// ============================================================================
// Station form (space-ground sites)
// ============================================================================
function StationForm({ station, preset }) {
    _s4();
    const update = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$store$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useStore"])({
        "StationForm.useStore[update]": (s)=>s.updateSpaceStation
    }["StationForm.useStore[update]"]);
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        className: "h-full flex flex-col text-xs",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(Header, {
                title: station.name,
                subtitle: `${station.side.toUpperCase()} · ${preset?.label ?? station.presetKey}`,
                icon: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$rocket$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Rocket$3e$__["Rocket"], {
                    className: "w-3.5 h-3.5"
                }, void 0, false, {
                    fileName: "[project]/src/components/Editor.tsx",
                    lineNumber: 477,
                    columnNumber: 125
                }, this)
            }, void 0, false, {
                fileName: "[project]/src/components/Editor.tsx",
                lineNumber: 477,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "flex-1 overflow-y-auto scroll-thin p-3 space-y-4",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(Group, {
                        label: "Identity",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(Field, {
                                label: "Name",
                                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                    className: "input-dark w-full",
                                    value: station.name,
                                    onChange: (e)=>update(station.id, {
                                            name: e.target.value
                                        })
                                }, void 0, false, {
                                    fileName: "[project]/src/components/Editor.tsx",
                                    lineNumber: 481,
                                    columnNumber: 13
                                }, this)
                            }, void 0, false, {
                                fileName: "[project]/src/components/Editor.tsx",
                                lineNumber: 480,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(Field, {
                                label: "Side",
                                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("select", {
                                    className: "input-dark w-full",
                                    value: station.side,
                                    onChange: (e)=>update(station.id, {
                                            side: e.target.value
                                        }),
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                            value: "blue",
                                            children: "blue"
                                        }, void 0, false, {
                                            fileName: "[project]/src/components/Editor.tsx",
                                            lineNumber: 485,
                                            columnNumber: 15
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                            value: "red",
                                            children: "red"
                                        }, void 0, false, {
                                            fileName: "[project]/src/components/Editor.tsx",
                                            lineNumber: 486,
                                            columnNumber: 15
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/src/components/Editor.tsx",
                                    lineNumber: 484,
                                    columnNumber: 13
                                }, this)
                            }, void 0, false, {
                                fileName: "[project]/src/components/Editor.tsx",
                                lineNumber: 483,
                                columnNumber: 11
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/components/Editor.tsx",
                        lineNumber: 479,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(Group, {
                        label: "Location",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(Field, {
                                label: "Latitude (deg)",
                                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                    type: "number",
                                    className: "input-dark w-full",
                                    value: station.lat,
                                    onChange: (e)=>update(station.id, {
                                            lat: parseFloat(e.target.value)
                                        })
                                }, void 0, false, {
                                    fileName: "[project]/src/components/Editor.tsx",
                                    lineNumber: 492,
                                    columnNumber: 13
                                }, this)
                            }, void 0, false, {
                                fileName: "[project]/src/components/Editor.tsx",
                                lineNumber: 491,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(Field, {
                                label: "Longitude (deg)",
                                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                    type: "number",
                                    className: "input-dark w-full",
                                    value: station.lon,
                                    onChange: (e)=>update(station.id, {
                                            lon: parseFloat(e.target.value)
                                        })
                                }, void 0, false, {
                                    fileName: "[project]/src/components/Editor.tsx",
                                    lineNumber: 495,
                                    columnNumber: 13
                                }, this)
                            }, void 0, false, {
                                fileName: "[project]/src/components/Editor.tsx",
                                lineNumber: 494,
                                columnNumber: 11
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/components/Editor.tsx",
                        lineNumber: 490,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/src/components/Editor.tsx",
                lineNumber: 478,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/src/components/Editor.tsx",
        lineNumber: 476,
        columnNumber: 5
    }, this);
}
_s4(StationForm, "gsuNiFu7SgAWb0mzOfR5qiOjVek=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$store$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useStore"]
    ];
});
_c7 = StationForm;
// ============================================================================
// Air-ground editor
// ============================================================================
function AirGroundEditor() {
    _s5();
    const units = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$store$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useStore"])({
        "AirGroundEditor.useStore[units]": (s)=>s.airUnits
    }["AirGroundEditor.useStore[units]"]);
    const selectedId = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$store$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useStore"])({
        "AirGroundEditor.useStore[selectedId]": (s)=>s.selectedId
    }["AirGroundEditor.useStore[selectedId]"]);
    const presets = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$store$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useStore"])({
        "AirGroundEditor.useStore[presets]": (s)=>s.presets
    }["AirGroundEditor.useStore[presets]"]);
    const unit = units.find((u)=>u.id === selectedId) || null;
    if (unit) return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(AirUnitForm, {
        unit: unit,
        preset: presets?.[unit.presetKey]
    }, void 0, false, {
        fileName: "[project]/src/components/Editor.tsx",
        lineNumber: 511,
        columnNumber: 20
    }, this);
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(EmptyHint, {
        text: "Pick a unit from the tree, or add one with 'Add Asset' (MiG-29, Geran-4, ...)."
    }, void 0, false, {
        fileName: "[project]/src/components/Editor.tsx",
        lineNumber: 512,
        columnNumber: 10
    }, this);
}
_s5(AirGroundEditor, "a4wJML4OxexaF9DavC9BrnS9sGs=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$store$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useStore"],
        __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$store$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useStore"],
        __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$store$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useStore"]
    ];
});
_c8 = AirGroundEditor;
// What each preset type is — helps the user understand what scout/wasp/crow/radar mean
const PRESET_DESCRIPTIONS = {
    "mig-29": "Air superiority fighter. Fast, carries air-to-air and ground missiles.",
    "f-16": "Multirole fighter. Similar to MiG-29 but with more ammo.",
    "geran-4": "Slow one-way attack drone. Flies low, hard to detect, steers to ground targets.",
    "wasp": "Small scout drone. Loiters at low altitude, spots ground units.",
    "scout": "High-altitude reconnaissance aircraft. Wide radar, sees far, no weapons.",
    "crow": "Electronic warfare jammer. Shrinks enemy radar range near it.",
    "radar": "Ground-based search radar. Stationary, detects aircraft at long range.",
    "launcher": "Surface-to-air missile launcher. Fires interceptors at aircraft.",
    "comm-link": "Communications relay. Extends the comms network for nearby units.",
    "leo-sat": "Low Earth Orbit surveillance satellite.",
    "geo-sat": "Geostationary satellite.",
    "ground-radar-site": "Ground radar site for tracking satellites.",
    "ground-optical-site": "Ground optical telescope for tracking satellites."
};
function AirUnitForm({ unit, preset }) {
    _s6();
    const update = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$store$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useStore"])({
        "AirUnitForm.useStore[update]": (s)=>s.updateAirUnit
    }["AirUnitForm.useStore[update]"]);
    const isAir = preset?.type === "air";
    const tpl = unit.template;
    const sensors = tpl.sensors || [];
    const weapons = tpl.weapons || [];
    // Helper: update a field on the template (sensors, weapons, comms_km, etc.)
    const updateTemplate = (path, value)=>{
        const newTpl = {
            ...tpl
        };
        const parts = path.split(".");
        if (parts.length === 1) {
            newTpl[parts[0]] = value;
        } else if (parts.length === 3 && parts[0] === "sensors") {
            const idx = parseInt(parts[1]);
            const newSensors = [
                ...sensors
            ];
            newSensors[idx] = {
                ...newSensors[idx],
                [parts[2]]: value
            };
            newTpl.sensors = newSensors;
        } else if (parts.length === 3 && parts[0] === "weapons") {
            const idx = parseInt(parts[1]);
            const newWeapons = [
                ...weapons
            ];
            newWeapons[idx] = {
                ...newWeapons[idx],
                [parts[2]]: value
            };
            newTpl.weapons = newWeapons;
        }
        update(unit.id, {
            template: newTpl
        });
    };
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        className: "h-full flex flex-col text-xs",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(Header, {
                title: unit.name,
                subtitle: `${unit.side.toUpperCase()} · ${preset?.label ?? unit.presetKey}`,
                icon: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$rocket$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Rocket$3e$__["Rocket"], {
                    className: "w-3.5 h-3.5"
                }, void 0, false, {
                    fileName: "[project]/src/components/Editor.tsx",
                    lineNumber: 570,
                    columnNumber: 15
                }, this)
            }, void 0, false, {
                fileName: "[project]/src/components/Editor.tsx",
                lineNumber: 567,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "flex-1 overflow-y-auto scroll-thin p-3 space-y-4",
                children: [
                    PRESET_DESCRIPTIONS[unit.presetKey] && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "text-[10px] text-[#9aa3b2] bg-[#0f1320] rounded p-2 border border-[#243049]",
                        children: PRESET_DESCRIPTIONS[unit.presetKey]
                    }, void 0, false, {
                        fileName: "[project]/src/components/Editor.tsx",
                        lineNumber: 575,
                        columnNumber: 11
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(Group, {
                        label: "Identity",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(Field, {
                                label: "Callsign",
                                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                    className: "input-dark w-full",
                                    value: unit.name,
                                    onChange: (e)=>update(unit.id, {
                                            name: e.target.value
                                        })
                                }, void 0, false, {
                                    fileName: "[project]/src/components/Editor.tsx",
                                    lineNumber: 582,
                                    columnNumber: 13
                                }, this)
                            }, void 0, false, {
                                fileName: "[project]/src/components/Editor.tsx",
                                lineNumber: 581,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(Field, {
                                label: "Side",
                                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("select", {
                                    className: "input-dark w-full",
                                    value: unit.side,
                                    onChange: (e)=>update(unit.id, {
                                            side: e.target.value
                                        }),
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                            value: "blue",
                                            children: "blue"
                                        }, void 0, false, {
                                            fileName: "[project]/src/components/Editor.tsx",
                                            lineNumber: 586,
                                            columnNumber: 15
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                            value: "red",
                                            children: "red"
                                        }, void 0, false, {
                                            fileName: "[project]/src/components/Editor.tsx",
                                            lineNumber: 587,
                                            columnNumber: 15
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/src/components/Editor.tsx",
                                    lineNumber: 585,
                                    columnNumber: 13
                                }, this)
                            }, void 0, false, {
                                fileName: "[project]/src/components/Editor.tsx",
                                lineNumber: 584,
                                columnNumber: 11
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/components/Editor.tsx",
                        lineNumber: 580,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(Group, {
                        label: "Position & Movement",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(Field, {
                                label: "X (km)",
                                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                    type: "number",
                                    className: "input-dark w-full",
                                    value: unit.pos[0],
                                    onChange: (e)=>update(unit.id, {
                                            pos: [
                                                parseFloat(e.target.value),
                                                unit.pos[1]
                                            ]
                                        })
                                }, void 0, false, {
                                    fileName: "[project]/src/components/Editor.tsx",
                                    lineNumber: 594,
                                    columnNumber: 13
                                }, this)
                            }, void 0, false, {
                                fileName: "[project]/src/components/Editor.tsx",
                                lineNumber: 593,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(Field, {
                                label: "Y (km)",
                                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                    type: "number",
                                    className: "input-dark w-full",
                                    value: unit.pos[1],
                                    onChange: (e)=>update(unit.id, {
                                            pos: [
                                                unit.pos[0],
                                                parseFloat(e.target.value)
                                            ]
                                        })
                                }, void 0, false, {
                                    fileName: "[project]/src/components/Editor.tsx",
                                    lineNumber: 597,
                                    columnNumber: 13
                                }, this)
                            }, void 0, false, {
                                fileName: "[project]/src/components/Editor.tsx",
                                lineNumber: 596,
                                columnNumber: 11
                            }, this),
                            isAir && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(Field, {
                                label: "Altitude (km)",
                                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                    type: "number",
                                    step: "0.1",
                                    className: "input-dark w-full",
                                    value: unit.altitude_km ?? preset?.defaults.altitude_km ?? 0,
                                    onChange: (e)=>update(unit.id, {
                                            altitude_km: parseFloat(e.target.value)
                                        })
                                }, void 0, false, {
                                    fileName: "[project]/src/components/Editor.tsx",
                                    lineNumber: 601,
                                    columnNumber: 15
                                }, this)
                            }, void 0, false, {
                                fileName: "[project]/src/components/Editor.tsx",
                                lineNumber: 600,
                                columnNumber: 13
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(Field, {
                                label: "Heading (deg, 0 = +x, CCW)",
                                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                    type: "number",
                                    className: "input-dark w-full",
                                    value: unit.heading_deg,
                                    onChange: (e)=>update(unit.id, {
                                            heading_deg: parseFloat(e.target.value)
                                        })
                                }, void 0, false, {
                                    fileName: "[project]/src/components/Editor.tsx",
                                    lineNumber: 611,
                                    columnNumber: 13
                                }, this)
                            }, void 0, false, {
                                fileName: "[project]/src/components/Editor.tsx",
                                lineNumber: 610,
                                columnNumber: 11
                            }, this),
                            isAir && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(Field, {
                                label: "Speed (km/s)",
                                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                    type: "number",
                                    step: "0.01",
                                    className: "input-dark w-full",
                                    value: unit.speed_kms ?? preset?.defaults.speed_kms ?? 0,
                                    onChange: (e)=>update(unit.id, {
                                            speed_kms: parseFloat(e.target.value)
                                        })
                                }, void 0, false, {
                                    fileName: "[project]/src/components/Editor.tsx",
                                    lineNumber: 620,
                                    columnNumber: 15
                                }, this)
                            }, void 0, false, {
                                fileName: "[project]/src/components/Editor.tsx",
                                lineNumber: 619,
                                columnNumber: 13
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/components/Editor.tsx",
                        lineNumber: 592,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(Group, {
                        label: "Unit Properties",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(Field, {
                                label: "HP (hit points)",
                                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                    type: "number",
                                    step: "0.5",
                                    className: "input-dark w-full",
                                    value: tpl.hp ?? 1,
                                    onChange: (e)=>updateTemplate("hp", parseFloat(e.target.value))
                                }, void 0, false, {
                                    fileName: "[project]/src/components/Editor.tsx",
                                    lineNumber: 634,
                                    columnNumber: 13
                                }, this)
                            }, void 0, false, {
                                fileName: "[project]/src/components/Editor.tsx",
                                lineNumber: 633,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(Field, {
                                label: "Comms range (km)",
                                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                    type: "number",
                                    className: "input-dark w-full",
                                    value: tpl.comms_km ?? 0,
                                    onChange: (e)=>updateTemplate("comms_km", parseFloat(e.target.value))
                                }, void 0, false, {
                                    fileName: "[project]/src/components/Editor.tsx",
                                    lineNumber: 643,
                                    columnNumber: 13
                                }, this)
                            }, void 0, false, {
                                fileName: "[project]/src/components/Editor.tsx",
                                lineNumber: 642,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(Field, {
                                label: "Signature (lower = harder to detect)",
                                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                    type: "number",
                                    step: "0.1",
                                    className: "input-dark w-full",
                                    value: tpl.signature ?? 1.0,
                                    onChange: (e)=>updateTemplate("signature", parseFloat(e.target.value))
                                }, void 0, false, {
                                    fileName: "[project]/src/components/Editor.tsx",
                                    lineNumber: 651,
                                    columnNumber: 13
                                }, this)
                            }, void 0, false, {
                                fileName: "[project]/src/components/Editor.tsx",
                                lineNumber: 650,
                                columnNumber: 11
                            }, this),
                            isAir && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Fragment"], {
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(Field, {
                                        label: "Fuel (units)",
                                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                            type: "number",
                                            step: "50",
                                            className: "input-dark w-full",
                                            value: tpl.fuel ?? 1000,
                                            onChange: (e)=>updateTemplate("fuel", parseFloat(e.target.value))
                                        }, void 0, false, {
                                            fileName: "[project]/src/components/Editor.tsx",
                                            lineNumber: 662,
                                            columnNumber: 17
                                        }, this)
                                    }, void 0, false, {
                                        fileName: "[project]/src/components/Editor.tsx",
                                        lineNumber: 661,
                                        columnNumber: 15
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(Field, {
                                        label: "Fuel burn per km",
                                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                            type: "number",
                                            step: "0.1",
                                            className: "input-dark w-full",
                                            value: tpl.burn_per_km ?? 1.0,
                                            onChange: (e)=>updateTemplate("burn_per_km", parseFloat(e.target.value))
                                        }, void 0, false, {
                                            fileName: "[project]/src/components/Editor.tsx",
                                            lineNumber: 671,
                                            columnNumber: 17
                                        }, this)
                                    }, void 0, false, {
                                        fileName: "[project]/src/components/Editor.tsx",
                                        lineNumber: 670,
                                        columnNumber: 15
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(Field, {
                                        label: "Climb rate (km/s)",
                                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                            type: "number",
                                            step: "0.01",
                                            className: "input-dark w-full",
                                            value: tpl.climb_rate ?? 0.05,
                                            onChange: (e)=>updateTemplate("climb_rate", parseFloat(e.target.value))
                                        }, void 0, false, {
                                            fileName: "[project]/src/components/Editor.tsx",
                                            lineNumber: 680,
                                            columnNumber: 17
                                        }, this)
                                    }, void 0, false, {
                                        fileName: "[project]/src/components/Editor.tsx",
                                        lineNumber: 679,
                                        columnNumber: 15
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/src/components/Editor.tsx",
                                lineNumber: 660,
                                columnNumber: 13
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/components/Editor.tsx",
                        lineNumber: 632,
                        columnNumber: 9
                    }, this),
                    sensors.length > 0 && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(Group, {
                        label: "Sensors",
                        children: sensors.map((s, i)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "border border-[#243049] rounded p-2 space-y-1.5 bg-[#0f1320]",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "text-[10px] text-[#f5b73d] font-semibold",
                                        children: s.name || `Sensor ${i + 1}`
                                    }, void 0, false, {
                                        fileName: "[project]/src/components/Editor.tsx",
                                        lineNumber: 697,
                                        columnNumber: 17
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(Field, {
                                        label: "Range (km)",
                                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                            type: "number",
                                            className: "input-dark w-full",
                                            value: s.range_km ?? 50,
                                            onChange: (e)=>updateTemplate(`sensors.${i}.range_km`, parseFloat(e.target.value))
                                        }, void 0, false, {
                                            fileName: "[project]/src/components/Editor.tsx",
                                            lineNumber: 699,
                                            columnNumber: 19
                                        }, this)
                                    }, void 0, false, {
                                        fileName: "[project]/src/components/Editor.tsx",
                                        lineNumber: 698,
                                        columnNumber: 17
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(Field, {
                                        label: "Detection probability (0-1)",
                                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                            type: "number",
                                            step: "0.05",
                                            min: "0",
                                            max: "1",
                                            className: "input-dark w-full",
                                            value: s.p_detect ?? 0.9,
                                            onChange: (e)=>updateTemplate(`sensors.${i}.p_detect`, parseFloat(e.target.value))
                                        }, void 0, false, {
                                            fileName: "[project]/src/components/Editor.tsx",
                                            lineNumber: 707,
                                            columnNumber: 19
                                        }, this)
                                    }, void 0, false, {
                                        fileName: "[project]/src/components/Editor.tsx",
                                        lineNumber: 706,
                                        columnNumber: 17
                                    }, this),
                                    s.fov_deg !== undefined && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(Field, {
                                        label: "Field of view (deg)",
                                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                            type: "number",
                                            className: "input-dark w-full",
                                            value: s.fov_deg ?? 360,
                                            onChange: (e)=>updateTemplate(`sensors.${i}.fov_deg`, parseFloat(e.target.value))
                                        }, void 0, false, {
                                            fileName: "[project]/src/components/Editor.tsx",
                                            lineNumber: 719,
                                            columnNumber: 21
                                        }, this)
                                    }, void 0, false, {
                                        fileName: "[project]/src/components/Editor.tsx",
                                        lineNumber: 718,
                                        columnNumber: 19
                                    }, this)
                                ]
                            }, i, true, {
                                fileName: "[project]/src/components/Editor.tsx",
                                lineNumber: 696,
                                columnNumber: 15
                            }, this))
                    }, void 0, false, {
                        fileName: "[project]/src/components/Editor.tsx",
                        lineNumber: 694,
                        columnNumber: 11
                    }, this),
                    weapons.length > 0 && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(Group, {
                        label: "Weapons",
                        children: weapons.map((w, i)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "border border-[#243049] rounded p-2 space-y-1.5 bg-[#0f1320]",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "text-[10px] text-[#f5b73d] font-semibold",
                                        children: w.name || `Weapon ${i + 1}`
                                    }, void 0, false, {
                                        fileName: "[project]/src/components/Editor.tsx",
                                        lineNumber: 737,
                                        columnNumber: 17
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(Field, {
                                        label: "Range (km)",
                                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                            type: "number",
                                            className: "input-dark w-full",
                                            value: w.range_km ?? 20,
                                            onChange: (e)=>updateTemplate(`weapons.${i}.range_km`, parseFloat(e.target.value))
                                        }, void 0, false, {
                                            fileName: "[project]/src/components/Editor.tsx",
                                            lineNumber: 739,
                                            columnNumber: 19
                                        }, this)
                                    }, void 0, false, {
                                        fileName: "[project]/src/components/Editor.tsx",
                                        lineNumber: 738,
                                        columnNumber: 17
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(Field, {
                                        label: "Hit probability (0-1)",
                                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                            type: "number",
                                            step: "0.05",
                                            min: "0",
                                            max: "1",
                                            className: "input-dark w-full",
                                            value: w.pk ?? 0.5,
                                            onChange: (e)=>updateTemplate(`weapons.${i}.pk`, parseFloat(e.target.value))
                                        }, void 0, false, {
                                            fileName: "[project]/src/components/Editor.tsx",
                                            lineNumber: 747,
                                            columnNumber: 19
                                        }, this)
                                    }, void 0, false, {
                                        fileName: "[project]/src/components/Editor.tsx",
                                        lineNumber: 746,
                                        columnNumber: 17
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(Field, {
                                        label: "Ammo",
                                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                            type: "number",
                                            className: "input-dark w-full",
                                            value: w.ammo ?? 4,
                                            onChange: (e)=>updateTemplate(`weapons.${i}.ammo`, parseInt(e.target.value))
                                        }, void 0, false, {
                                            fileName: "[project]/src/components/Editor.tsx",
                                            lineNumber: 758,
                                            columnNumber: 19
                                        }, this)
                                    }, void 0, false, {
                                        fileName: "[project]/src/components/Editor.tsx",
                                        lineNumber: 757,
                                        columnNumber: 17
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(Field, {
                                        label: "Damage",
                                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                            type: "number",
                                            step: "0.5",
                                            className: "input-dark w-full",
                                            value: w.damage ?? 1,
                                            onChange: (e)=>updateTemplate(`weapons.${i}.damage`, parseFloat(e.target.value))
                                        }, void 0, false, {
                                            fileName: "[project]/src/components/Editor.tsx",
                                            lineNumber: 766,
                                            columnNumber: 19
                                        }, this)
                                    }, void 0, false, {
                                        fileName: "[project]/src/components/Editor.tsx",
                                        lineNumber: 765,
                                        columnNumber: 17
                                    }, this)
                                ]
                            }, i, true, {
                                fileName: "[project]/src/components/Editor.tsx",
                                lineNumber: 736,
                                columnNumber: 15
                            }, this))
                    }, void 0, false, {
                        fileName: "[project]/src/components/Editor.tsx",
                        lineNumber: 734,
                        columnNumber: 11
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(Group, {
                        label: "Raw template (advanced)",
                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("pre", {
                            className: "text-[10px] font-mono text-[#9aa3b2] bg-[#0f1320] rounded p-2 max-h-32 overflow-y-auto scroll-thin border border-[#243049]",
                            children: JSON.stringify(unit.template, null, 2)
                        }, void 0, false, {
                            fileName: "[project]/src/components/Editor.tsx",
                            lineNumber: 781,
                            columnNumber: 11
                        }, this)
                    }, void 0, false, {
                        fileName: "[project]/src/components/Editor.tsx",
                        lineNumber: 780,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/src/components/Editor.tsx",
                lineNumber: 572,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/src/components/Editor.tsx",
        lineNumber: 566,
        columnNumber: 5
    }, this);
}
_s6(AirUnitForm, "gsuNiFu7SgAWb0mzOfR5qiOjVek=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$store$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useStore"]
    ];
});
_c9 = AirUnitForm;
// ============================================================================
// Shared small components
// ============================================================================
function Header({ title, subtitle, icon }) {
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        className: "px-3 py-2 border-b border-[#243049] flex items-center gap-2",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                className: "text-[#f5b73d]",
                children: icon
            }, void 0, false, {
                fileName: "[project]/src/components/Editor.tsx",
                lineNumber: 796,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "flex-1 min-w-0",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "text-sm font-semibold truncate",
                        children: title
                    }, void 0, false, {
                        fileName: "[project]/src/components/Editor.tsx",
                        lineNumber: 798,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "text-[10px] text-[#7a8699] truncate",
                        children: subtitle
                    }, void 0, false, {
                        fileName: "[project]/src/components/Editor.tsx",
                        lineNumber: 799,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/src/components/Editor.tsx",
                lineNumber: 797,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/src/components/Editor.tsx",
        lineNumber: 795,
        columnNumber: 5
    }, this);
}
_c10 = Header;
function Group({ label, children }) {
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "panel-header mb-1.5",
                children: label
            }, void 0, false, {
                fileName: "[project]/src/components/Editor.tsx",
                lineNumber: 808,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "space-y-1.5",
                children: children
            }, void 0, false, {
                fileName: "[project]/src/components/Editor.tsx",
                lineNumber: 809,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/src/components/Editor.tsx",
        lineNumber: 807,
        columnNumber: 5
    }, this);
}
_c11 = Group;
function Field({ label, children }) {
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
        className: "block",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "text-[10px] text-[#9aa3b2] mb-0.5",
                children: label
            }, void 0, false, {
                fileName: "[project]/src/components/Editor.tsx",
                lineNumber: 817,
                columnNumber: 7
            }, this),
            children
        ]
    }, void 0, true, {
        fileName: "[project]/src/components/Editor.tsx",
        lineNumber: 816,
        columnNumber: 5
    }, this);
}
_c12 = Field;
function EmptyHint({ text }) {
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        className: "h-full flex items-center justify-center p-6 text-center",
        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
            className: "text-[#7a8699] text-xs",
            children: text
        }, void 0, false, {
            fileName: "[project]/src/components/Editor.tsx",
            lineNumber: 826,
            columnNumber: 7
        }, this)
    }, void 0, false, {
        fileName: "[project]/src/components/Editor.tsx",
        lineNumber: 825,
        columnNumber: 5
    }, this);
}
_c13 = EmptyHint;
var _c, _c1, _c2, _c3, _c4, _c5, _c6, _c7, _c8, _c9, _c10, _c11, _c12, _c13;
__turbopack_context__.k.register(_c, "Editor");
__turbopack_context__.k.register(_c1, "SpaceEditor");
__turbopack_context__.k.register(_c2, "SpaceObjectForm");
__turbopack_context__.k.register(_c3, "MissionSequenceEditor");
__turbopack_context__.k.register(_c4, "ParamInput");
__turbopack_context__.k.register(_c5, "StepBtn");
__turbopack_context__.k.register(_c6, "VerifyResultView");
__turbopack_context__.k.register(_c7, "StationForm");
__turbopack_context__.k.register(_c8, "AirGroundEditor");
__turbopack_context__.k.register(_c9, "AirUnitForm");
__turbopack_context__.k.register(_c10, "Header");
__turbopack_context__.k.register(_c11, "Group");
__turbopack_context__.k.register(_c12, "Field");
__turbopack_context__.k.register(_c13, "EmptyHint");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),"[project]/src/components/ProjectTree.tsx [app-client] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "ProjectTree",
    ()=>ProjectTree
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$store$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/store.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$satellite$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Satellite$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/satellite.js [app-client] (ecmascript) <export default as Satellite>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$plane$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Plane$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/plane.js [app-client] (ecmascript) <export default as Plane>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$radio$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Radio$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/radio.js [app-client] (ecmascript) <export default as Radio>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$trash$2d$2$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Trash2$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/trash-2.js [app-client] (ecmascript) <export default as Trash2>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$plus$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Plus$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/plus.js [app-client] (ecmascript) <export default as Plus>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$folder$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Folder$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/folder.js [app-client] (ecmascript) <export default as Folder>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$folder$2d$open$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__FolderOpen$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/folder-open.js [app-client] (ecmascript) <export default as FolderOpen>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
;
var _s = __turbopack_context__.k.signature();
"use client";
;
;
;
function ProjectTree({ scenarios, onPickScenario, onAddAsset, onNewScenario }) {
    _s();
    const domain = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$store$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useStore"])({
        "ProjectTree.useStore[domain]": (s)=>s.domain
    }["ProjectTree.useStore[domain]"]);
    const setDomain = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$store$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useStore"])({
        "ProjectTree.useStore[setDomain]": (s)=>s.setDomain
    }["ProjectTree.useStore[setDomain]"]);
    const scenarioName = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$store$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useStore"])({
        "ProjectTree.useStore[scenarioName]": (s)=>s.scenarioName
    }["ProjectTree.useStore[scenarioName]"]);
    const airUnits = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$store$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useStore"])({
        "ProjectTree.useStore[airUnits]": (s)=>s.airUnits
    }["ProjectTree.useStore[airUnits]"]);
    const spaceObjects = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$store$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useStore"])({
        "ProjectTree.useStore[spaceObjects]": (s)=>s.spaceObjects
    }["ProjectTree.useStore[spaceObjects]"]);
    const spaceStations = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$store$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useStore"])({
        "ProjectTree.useStore[spaceStations]": (s)=>s.spaceStations
    }["ProjectTree.useStore[spaceStations]"]);
    const presets = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$store$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useStore"])({
        "ProjectTree.useStore[presets]": (s)=>s.presets
    }["ProjectTree.useStore[presets]"]);
    const selectedId = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$store$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useStore"])({
        "ProjectTree.useStore[selectedId]": (s)=>s.selectedId
    }["ProjectTree.useStore[selectedId]"]);
    const setSelected = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$store$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useStore"])({
        "ProjectTree.useStore[setSelected]": (s)=>s.setSelected
    }["ProjectTree.useStore[setSelected]"]);
    const removeAirUnit = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$store$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useStore"])({
        "ProjectTree.useStore[removeAirUnit]": (s)=>s.removeAirUnit
    }["ProjectTree.useStore[removeAirUnit]"]);
    const removeSpaceObject = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$store$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useStore"])({
        "ProjectTree.useStore[removeSpaceObject]": (s)=>s.removeSpaceObject
    }["ProjectTree.useStore[removeSpaceObject]"]);
    const removeSpaceStation = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$store$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useStore"])({
        "ProjectTree.useStore[removeSpaceStation]": (s)=>s.removeSpaceStation
    }["ProjectTree.useStore[removeSpaceStation]"]);
    const [openSections, setOpenSections] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])({
        scenarios: true,
        blue: true,
        red: true,
        stations: true,
        presets: true
    });
    const toggle = (k)=>setOpenSections((s)=>({
                ...s,
                [k]: !s[k]
            }));
    const visibleScenarios = scenarios.filter((s)=>{
        if (domain === "space") return s.domain === "space" || s.name === "catalogue";
        return s.domain === "air-ground";
    });
    const addPresetKeys = presets ? Object.entries(presets).filter(([, p])=>{
        if (domain === "space") return p.type === "space" || p.type === "space-ground";
        return p.type === "air" || p.type === "ground";
    }).map(([k])=>k) : [];
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        className: "h-full flex flex-col text-xs",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "flex border-b border-[#243049]",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                        onClick: ()=>setDomain("space"),
                        className: `flex-1 py-2 text-[11px] font-semibold uppercase tracking-wider transition ${domain === "space" ? "bg-[#1c2333] text-[#f5b73d]" : "text-[#7a8699] hover:text-[#d6dde8]"}`,
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$satellite$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Satellite$3e$__["Satellite"], {
                                className: "inline w-3 h-3 mr-1"
                            }, void 0, false, {
                                fileName: "[project]/src/components/ProjectTree.tsx",
                                lineNumber: 61,
                                columnNumber: 11
                            }, this),
                            " Space"
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/components/ProjectTree.tsx",
                        lineNumber: 55,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                        onClick: ()=>setDomain("air-ground"),
                        className: `flex-1 py-2 text-[11px] font-semibold uppercase tracking-wider transition ${domain === "air-ground" ? "bg-[#1c2333] text-[#f5b73d]" : "text-[#7a8699] hover:text-[#d6dde8]"}`,
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$plane$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Plane$3e$__["Plane"], {
                                className: "inline w-3 h-3 mr-1"
                            }, void 0, false, {
                                fileName: "[project]/src/components/ProjectTree.tsx",
                                lineNumber: 69,
                                columnNumber: 11
                            }, this),
                            " Air / Ground"
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/components/ProjectTree.tsx",
                        lineNumber: 63,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/src/components/ProjectTree.tsx",
                lineNumber: 54,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "flex-1 overflow-y-auto scroll-thin p-2 space-y-3",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(Section, {
                        icon: openSections.scenarios ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$folder$2d$open$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__FolderOpen$3e$__["FolderOpen"], {
                            className: "w-3 h-3"
                        }, void 0, false, {
                            fileName: "[project]/src/components/ProjectTree.tsx",
                            lineNumber: 76,
                            columnNumber: 42
                        }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$folder$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Folder$3e$__["Folder"], {
                            className: "w-3 h-3"
                        }, void 0, false, {
                            fileName: "[project]/src/components/ProjectTree.tsx",
                            lineNumber: 76,
                            columnNumber: 79
                        }, this),
                        label: "Scenarios",
                        open: openSections.scenarios,
                        onToggle: ()=>toggle("scenarios"),
                        children: [
                            visibleScenarios.map((s)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                    onClick: ()=>onPickScenario(s.name),
                                    className: `w-full text-left px-2 py-1 rounded text-[11px] ${scenarioName === s.name ? "bg-[#1c2333] text-[#f5b73d] border-l-2 border-[#f5b73d]" : "text-[#d6dde8] hover:bg-[#1c2333]"}`,
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                            className: "font-mono",
                                            children: s.name
                                        }, void 0, false, {
                                            fileName: "[project]/src/components/ProjectTree.tsx",
                                            lineNumber: 91,
                                            columnNumber: 15
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                            className: "block text-[10px] text-[#7a8699] truncate",
                                            children: s.title
                                        }, void 0, false, {
                                            fileName: "[project]/src/components/ProjectTree.tsx",
                                            lineNumber: 92,
                                            columnNumber: 15
                                        }, this)
                                    ]
                                }, s.name, true, {
                                    fileName: "[project]/src/components/ProjectTree.tsx",
                                    lineNumber: 82,
                                    columnNumber: 13
                                }, this)),
                            domain === "space" && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                onClick: ()=>onPickScenario("empty-space"),
                                className: "w-full text-left px-2 py-1 rounded text-[11px] text-[#d6dde8] hover:bg-[#1c2333]",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$plus$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Plus$3e$__["Plus"], {
                                        className: "inline w-3 h-3 mr-1"
                                    }, void 0, false, {
                                        fileName: "[project]/src/components/ProjectTree.tsx",
                                        lineNumber: 100,
                                        columnNumber: 15
                                    }, this),
                                    " Empty space (from template)"
                                ]
                            }, void 0, true, {
                                fileName: "[project]/src/components/ProjectTree.tsx",
                                lineNumber: 96,
                                columnNumber: 13
                            }, this),
                            onNewScenario && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "pt-1 mt-1 border-t border-[#243049]",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "text-[10px] text-[#7a8699] px-1 mb-1 uppercase tracking-wider",
                                        children: "New blank scenario"
                                    }, void 0, false, {
                                        fileName: "[project]/src/components/ProjectTree.tsx",
                                        lineNumber: 105,
                                        columnNumber: 15
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                        onClick: ()=>onNewScenario("space"),
                                        className: "w-full text-left px-2 py-1 rounded text-[11px] text-[#d6dde8] hover:bg-[#1c2333]",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$plus$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Plus$3e$__["Plus"], {
                                                className: "inline w-3 h-3 mr-1 text-[#1f8a70]"
                                            }, void 0, false, {
                                                fileName: "[project]/src/components/ProjectTree.tsx",
                                                lineNumber: 110,
                                                columnNumber: 17
                                            }, this),
                                            " Space (from scratch)"
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/src/components/ProjectTree.tsx",
                                        lineNumber: 106,
                                        columnNumber: 15
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                        onClick: ()=>onNewScenario("air-ground"),
                                        className: "w-full text-left px-2 py-1 rounded text-[11px] text-[#d6dde8] hover:bg-[#1c2333]",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$plus$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Plus$3e$__["Plus"], {
                                                className: "inline w-3 h-3 mr-1 text-[#1f8a70]"
                                            }, void 0, false, {
                                                fileName: "[project]/src/components/ProjectTree.tsx",
                                                lineNumber: 116,
                                                columnNumber: 17
                                            }, this),
                                            " Air / Ground (from scratch)"
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/src/components/ProjectTree.tsx",
                                        lineNumber: 112,
                                        columnNumber: 15
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/src/components/ProjectTree.tsx",
                                lineNumber: 104,
                                columnNumber: 13
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/components/ProjectTree.tsx",
                        lineNumber: 75,
                        columnNumber: 9
                    }, this),
                    domain === "air-ground" ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Fragment"], {
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(SideSection, {
                                side: "blue",
                                open: openSections.blue,
                                onToggle: ()=>toggle("blue"),
                                entries: airUnits.filter((u)=>u.side === "blue").map((u)=>({
                                        id: u.id,
                                        name: u.name,
                                        kind: u.kind || u.presetKey
                                    })),
                                selectedId: selectedId,
                                onSelect: setSelected,
                                onRemove: removeAirUnit
                            }, void 0, false, {
                                fileName: "[project]/src/components/ProjectTree.tsx",
                                lineNumber: 125,
                                columnNumber: 13
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(SideSection, {
                                side: "red",
                                open: openSections.red,
                                onToggle: ()=>toggle("red"),
                                entries: airUnits.filter((u)=>u.side === "red").map((u)=>({
                                        id: u.id,
                                        name: u.name,
                                        kind: u.kind || u.presetKey
                                    })),
                                selectedId: selectedId,
                                onSelect: setSelected,
                                onRemove: removeAirUnit
                            }, void 0, false, {
                                fileName: "[project]/src/components/ProjectTree.tsx",
                                lineNumber: 134,
                                columnNumber: 13
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/components/ProjectTree.tsx",
                        lineNumber: 124,
                        columnNumber: 11
                    }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Fragment"], {
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(SideSection, {
                                side: "blue",
                                open: openSections.blue,
                                onToggle: ()=>toggle("blue"),
                                entries: spaceObjects.filter((o)=>o.side === "blue").map((o)=>({
                                        id: o.id,
                                        name: o.name,
                                        kind: "satellite"
                                    })),
                                selectedId: selectedId,
                                onSelect: setSelected,
                                onRemove: removeSpaceObject
                            }, void 0, false, {
                                fileName: "[project]/src/components/ProjectTree.tsx",
                                lineNumber: 146,
                                columnNumber: 13
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(SideSection, {
                                side: "red",
                                open: openSections.red,
                                onToggle: ()=>toggle("red"),
                                entries: spaceObjects.filter((o)=>o.side === "red").map((o)=>({
                                        id: o.id,
                                        name: o.name,
                                        kind: "satellite"
                                    })),
                                selectedId: selectedId,
                                onSelect: setSelected,
                                onRemove: removeSpaceObject
                            }, void 0, false, {
                                fileName: "[project]/src/components/ProjectTree.tsx",
                                lineNumber: 155,
                                columnNumber: 13
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(Section, {
                                icon: openSections.stations ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$folder$2d$open$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__FolderOpen$3e$__["FolderOpen"], {
                                    className: "w-3 h-3"
                                }, void 0, false, {
                                    fileName: "[project]/src/components/ProjectTree.tsx",
                                    lineNumber: 165,
                                    columnNumber: 45
                                }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$folder$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Folder$3e$__["Folder"], {
                                    className: "w-3 h-3"
                                }, void 0, false, {
                                    fileName: "[project]/src/components/ProjectTree.tsx",
                                    lineNumber: 165,
                                    columnNumber: 82
                                }, this),
                                label: "Ground Sites",
                                open: openSections.stations,
                                onToggle: ()=>toggle("stations"),
                                children: [
                                    spaceStations.length === 0 && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "px-2 text-[10px] text-[#7a8699]",
                                        children: "none"
                                    }, void 0, false, {
                                        fileName: "[project]/src/components/ProjectTree.tsx",
                                        lineNumber: 170,
                                        columnNumber: 46
                                    }, this),
                                    spaceStations.map((s)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            className: `group flex items-center justify-between px-2 py-1 rounded text-[11px] ${selectedId === s.id ? "bg-[#1c2333] text-[#f5b73d]" : "text-[#d6dde8] hover:bg-[#1c2333]"}`,
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                    onClick: ()=>setSelected(s.id),
                                                    className: "flex-1 text-left",
                                                    children: [
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$radio$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Radio$3e$__["Radio"], {
                                                            className: "inline w-3 h-3 mr-1"
                                                        }, void 0, false, {
                                                            fileName: "[project]/src/components/ProjectTree.tsx",
                                                            lineNumber: 179,
                                                            columnNumber: 21
                                                        }, this),
                                                        " ",
                                                        s.name
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/src/components/ProjectTree.tsx",
                                                    lineNumber: 178,
                                                    columnNumber: 19
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                    onClick: ()=>removeSpaceStation(s.id),
                                                    className: "opacity-0 group-hover:opacity-100 text-[#7a8699] hover:text-[#e0524a]",
                                                    children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$trash$2d$2$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Trash2$3e$__["Trash2"], {
                                                        className: "w-3 h-3"
                                                    }, void 0, false, {
                                                        fileName: "[project]/src/components/ProjectTree.tsx",
                                                        lineNumber: 185,
                                                        columnNumber: 21
                                                    }, this)
                                                }, void 0, false, {
                                                    fileName: "[project]/src/components/ProjectTree.tsx",
                                                    lineNumber: 181,
                                                    columnNumber: 19
                                                }, this)
                                            ]
                                        }, s.id, true, {
                                            fileName: "[project]/src/components/ProjectTree.tsx",
                                            lineNumber: 172,
                                            columnNumber: 17
                                        }, this))
                                ]
                            }, void 0, true, {
                                fileName: "[project]/src/components/ProjectTree.tsx",
                                lineNumber: 164,
                                columnNumber: 13
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/components/ProjectTree.tsx",
                        lineNumber: 145,
                        columnNumber: 11
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(Section, {
                        icon: openSections.presets ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$folder$2d$open$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__FolderOpen$3e$__["FolderOpen"], {
                            className: "w-3 h-3"
                        }, void 0, false, {
                            fileName: "[project]/src/components/ProjectTree.tsx",
                            lineNumber: 195,
                            columnNumber: 40
                        }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$folder$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Folder$3e$__["Folder"], {
                            className: "w-3 h-3"
                        }, void 0, false, {
                            fileName: "[project]/src/components/ProjectTree.tsx",
                            lineNumber: 195,
                            columnNumber: 77
                        }, this),
                        label: "Add Asset",
                        open: openSections.presets,
                        onToggle: ()=>toggle("presets"),
                        children: addPresetKeys.map((k)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                onClick: ()=>onAddAsset(k),
                                className: "w-full flex items-center text-left px-2 py-1 rounded text-[11px] text-[#d6dde8] hover:bg-[#1c2333]",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$plus$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Plus$3e$__["Plus"], {
                                        className: "w-3 h-3 mr-1 text-[#1f8a70]"
                                    }, void 0, false, {
                                        fileName: "[project]/src/components/ProjectTree.tsx",
                                        lineNumber: 206,
                                        columnNumber: 15
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        className: "font-mono",
                                        children: k
                                    }, void 0, false, {
                                        fileName: "[project]/src/components/ProjectTree.tsx",
                                        lineNumber: 207,
                                        columnNumber: 15
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        className: "ml-auto text-[10px] text-[#7a8699] truncate max-w-[100px]",
                                        children: presets?.[k]?.label
                                    }, void 0, false, {
                                        fileName: "[project]/src/components/ProjectTree.tsx",
                                        lineNumber: 208,
                                        columnNumber: 15
                                    }, this)
                                ]
                            }, k, true, {
                                fileName: "[project]/src/components/ProjectTree.tsx",
                                lineNumber: 201,
                                columnNumber: 13
                            }, this))
                    }, void 0, false, {
                        fileName: "[project]/src/components/ProjectTree.tsx",
                        lineNumber: 194,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/src/components/ProjectTree.tsx",
                lineNumber: 73,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/src/components/ProjectTree.tsx",
        lineNumber: 52,
        columnNumber: 5
    }, this);
}
_s(ProjectTree, "IF/DHCazmK9UqZiXLbHS6rtUeA0=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$store$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useStore"],
        __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$store$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useStore"],
        __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$store$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useStore"],
        __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$store$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useStore"],
        __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$store$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useStore"],
        __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$store$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useStore"],
        __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$store$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useStore"],
        __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$store$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useStore"],
        __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$store$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useStore"],
        __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$store$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useStore"],
        __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$store$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useStore"],
        __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$store$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useStore"]
    ];
});
_c = ProjectTree;
function Section({ icon, label, open, onToggle, children }) {
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                onClick: onToggle,
                className: "flex items-center w-full px-1 py-1 panel-header hover:text-[#d6dde8]",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                        className: "mr-1",
                        children: icon
                    }, void 0, false, {
                        fileName: "[project]/src/components/ProjectTree.tsx",
                        lineNumber: 238,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                        children: label
                    }, void 0, false, {
                        fileName: "[project]/src/components/ProjectTree.tsx",
                        lineNumber: 239,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/src/components/ProjectTree.tsx",
                lineNumber: 234,
                columnNumber: 7
            }, this),
            open && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "ml-2 border-l border-[#243049] pl-1 space-y-0.5 mt-0.5",
                children: children
            }, void 0, false, {
                fileName: "[project]/src/components/ProjectTree.tsx",
                lineNumber: 241,
                columnNumber: 16
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/src/components/ProjectTree.tsx",
        lineNumber: 233,
        columnNumber: 5
    }, this);
}
_c1 = Section;
function SideSection({ side, open, onToggle, entries, selectedId, onSelect, onRemove }) {
    const colorClass = side === "blue" ? "text-[#4a90d9]" : "text-[#e0524a]";
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(Section, {
        icon: open ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$folder$2d$open$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__FolderOpen$3e$__["FolderOpen"], {
            className: "w-3 h-3"
        }, void 0, false, {
            fileName: "[project]/src/components/ProjectTree.tsx",
            lineNumber: 266,
            columnNumber: 20
        }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$folder$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Folder$3e$__["Folder"], {
            className: "w-3 h-3"
        }, void 0, false, {
            fileName: "[project]/src/components/ProjectTree.tsx",
            lineNumber: 266,
            columnNumber: 57
        }, this),
        label: `${side.toUpperCase()} (${entries.length})`,
        open: open,
        onToggle: onToggle,
        children: [
            entries.length === 0 && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "px-2 text-[10px] text-[#7a8699]",
                children: "none"
            }, void 0, false, {
                fileName: "[project]/src/components/ProjectTree.tsx",
                lineNumber: 271,
                columnNumber: 32
            }, this),
            entries.map((e)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: `group flex items-center justify-between px-2 py-1 rounded text-[11px] ${selectedId === e.id ? "bg-[#1c2333] text-[#f5b73d]" : "text-[#d6dde8] hover:bg-[#1c2333]"}`,
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                            onClick: ()=>onSelect(e.id),
                            className: "flex-1 text-left flex items-center",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$plane$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Plane$3e$__["Plane"], {
                                    className: "inline w-3 h-3 mr-1"
                                }, void 0, false, {
                                    fileName: "[project]/src/components/ProjectTree.tsx",
                                    lineNumber: 280,
                                    columnNumber: 13
                                }, this),
                                " ",
                                e.name,
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                    className: `ml-2 text-[10px] ${colorClass}`,
                                    children: side[0].toUpperCase()
                                }, void 0, false, {
                                    fileName: "[project]/src/components/ProjectTree.tsx",
                                    lineNumber: 281,
                                    columnNumber: 13
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/src/components/ProjectTree.tsx",
                            lineNumber: 279,
                            columnNumber: 11
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                            onClick: ()=>onRemove(e.id),
                            className: "opacity-0 group-hover:opacity-100 text-[#7a8699] hover:text-[#e0524a]",
                            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$trash$2d$2$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Trash2$3e$__["Trash2"], {
                                className: "w-3 h-3"
                            }, void 0, false, {
                                fileName: "[project]/src/components/ProjectTree.tsx",
                                lineNumber: 287,
                                columnNumber: 13
                            }, this)
                        }, void 0, false, {
                            fileName: "[project]/src/components/ProjectTree.tsx",
                            lineNumber: 283,
                            columnNumber: 11
                        }, this)
                    ]
                }, e.id, true, {
                    fileName: "[project]/src/components/ProjectTree.tsx",
                    lineNumber: 273,
                    columnNumber: 9
                }, this))
        ]
    }, void 0, true, {
        fileName: "[project]/src/components/ProjectTree.tsx",
        lineNumber: 265,
        columnNumber: 5
    }, this);
}
_c2 = SideSection;
var _c, _c1, _c2;
__turbopack_context__.k.register(_c, "ProjectTree");
__turbopack_context__.k.register(_c1, "Section");
__turbopack_context__.k.register(_c2, "SideSection");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),"[project]/src/components/Viewer3D.tsx [app-client] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "Viewer3D",
    ()=>Viewer3D
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
;
var _s = __turbopack_context__.k.signature();
"use client";
;
function Viewer3D({ result, onReady }) {
    _s();
    const iframeRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRef"])(null);
    const resultRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRef"])(result);
    // Push a run result to the iframe.
    const postReplay = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "Viewer3D.useCallback[postReplay]": (r)=>{
            if (!r) return;
            const iframe = iframeRef.current?.contentWindow;
            if (!iframe) return;
            try {
                if (r.domain === "air-ground") {
                    iframe.postMessage({
                        type: "minisim-replay",
                        data: r.replay,
                        source: `Ran ${r.replay.name}`
                    }, "*");
                } else {
                    const synthetic = buildSpaceReplayShell(r);
                    iframe.postMessage({
                        type: "minisim-replay",
                        data: synthetic,
                        source: `Ran ${r.name}`
                    }, "*");
                }
            } catch  {
            // iframe might not be ready yet — the onLoad handler will retry.
            }
        }
    }["Viewer3D.useCallback[postReplay]"], []);
    // Keep the latest result in a ref so the onLoad handler can read it.
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "Viewer3D.useEffect": ()=>{
            resultRef.current = result;
            // If the iframe is already loaded, push the new result immediately.
            postReplay(result);
        }
    }["Viewer3D.useEffect"], [
        result,
        postReplay
    ]);
    // When the iframe finishes loading, push whatever result we have.
    const handleLoad = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "Viewer3D.useCallback[handleLoad]": ()=>{
            onReady?.();
            // Give the viewer's script a tick to register its message listener.
            setTimeout({
                "Viewer3D.useCallback[handleLoad]": ()=>{
                    if (resultRef.current) {
                        postReplay(resultRef.current);
                    }
                }
            }["Viewer3D.useCallback[handleLoad]"], 300);
        }
    }["Viewer3D.useCallback[handleLoad]"], [
        onReady,
        postReplay
    ]);
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("iframe", {
        ref: iframeRef,
        src: "/viewer.html",
        title: "Wargaming Simulator — Replay",
        className: "absolute inset-0 w-full h-full border-0",
        style: {
            background: "#0a1120"
        },
        allow: "fullscreen",
        onLoad: handleLoad
    }, void 0, false, {
        fileName: "[project]/src/components/Viewer3D.tsx",
        lineNumber: 63,
        columnNumber: 5
    }, this);
}
_s(Viewer3D, "F7A7JgwWS9CFxqbwTV5q/wIem1E=");
_c = Viewer3D;
const rad = (d)=>(d ?? 0) * (Math.PI / 180);
function toViewerOrbit(o) {
    return {
        a: o.a_km,
        e: o.e,
        inc: rad(o.inc_deg),
        raan: rad(o.raan_deg),
        argp: rad(o.argp_deg),
        m0: rad(o.m0_deg ?? o.m_deg),
        epoch: o.epoch_s ?? 0
    };
}
function buildSpaceReplayShell(r) {
    const end = r.end_time || 7200;
    // Centre the "battle area" on the scenario's first ground target or station.
    const anchor = r.targets?.[0] ?? r.stations?.[0];
    return {
        format: "minisim-replay-1",
        name: r.name,
        width: 300,
        height: 200,
        end,
        winner: null,
        losses: {},
        sides: Array.from(new Set(r.objects.map((o)=>o.side))),
        terrain: {
            hills: []
        },
        platforms: [],
        frames: [
            {
                t: 0,
                p: [],
                d: [],
                s: []
            }
        ],
        events: r.events.map(([t, kind, text])=>[
                t,
                kind,
                text
            ]),
        shots: [],
        space: {
            origin: anchor ? {
                lat: anchor.lat,
                lon: anchor.lon
            } : {
                lat: 35,
                lon: 45
            },
            satellites: r.objects.filter((o)=>o.orbit).map((o)=>{
                const segs = (o.segments?.length ? o.segments : [
                    o.orbit
                ]).map(toViewerOrbit);
                return {
                    name: o.name,
                    side: o.side,
                    min_elev: o.payload?.min_elev_deg ?? 10,
                    orbit: segs[0],
                    segments: segs,
                    lost_at: o.lost_at ?? null
                };
            })
        }
    };
}
var _c;
__turbopack_context__.k.register(_c, "Viewer3D");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),"[project]/src/lib/api.ts [app-client] (ecmascript)",((__turbopack_context__) => {


// API client for the minisim-api backend.
//
// Two modes:
//   1. Through the sandbox Caddy gateway — every request adds ?XTransformPort=3031
//      so the gateway knows which internal port to proxy to.
//   2. Direct localhost — when running locally without Caddy, set
//      NEXT_PUBLIC_API_BASE=http://localhost:3031 in a .env.local file
//      (or just edit USE_CADDY below to false).
__turbopack_context__.s([
    "api",
    ()=>api
]);
const PORT = 3031;
// Toggle this for local development (no Caddy).
// Set it to `false` when running on your own machine, or set the env var
// NEXT_PUBLIC_API_BASE=http://localhost:3031 in a .env.local file.
const USE_CADDY = ("TURBOPACK compile-time value", "http://localhost:3031") === undefined;
const BASE = ("TURBOPACK compile-time value", "http://localhost:3031") || "";
function apiUrl(path) {
    if ("TURBOPACK compile-time falsy", 0) //TURBOPACK unreachable
    ;
    return `${BASE}${path}`;
}
async function getJson(path) {
    let r;
    try {
        r = await fetch(apiUrl(path), {
            headers: {
                Accept: "application/json"
            }
        });
    } catch (e) {
        throw new Error(("TURBOPACK compile-time falsy", 0) ? "TURBOPACK unreachable" : `Cannot reach backend at ${BASE}. Is the minisim-api service running?`);
    }
    if (!r.ok) {
        // Truncate body — Next.js 404 returns a full HTML page that's useless in a status bar.
        const body = await r.text();
        const snippet = body.slice(0, 120).replace(/\s+/g, " ").trim();
        throw new Error(("TURBOPACK compile-time falsy", 0) ? "TURBOPACK unreachable" : `${r.status} from backend: ${snippet || "(empty response)"}`);
    }
    return r.json();
}
async function postJson(path, body) {
    let r;
    try {
        r = await fetch(apiUrl(path), {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Accept: "application/json"
            },
            body: JSON.stringify(body)
        });
    } catch (e) {
        throw new Error(("TURBOPACK compile-time falsy", 0) ? "TURBOPACK unreachable" : `Cannot reach backend at ${BASE}. Is the minisim-api service running?`);
    }
    if (!r.ok) {
        const txt = await r.text();
        const snippet = txt.slice(0, 200).replace(/\s+/g, " ").trim();
        throw new Error(`${r.status}: ${snippet || "(empty response)"}`);
    }
    return r.json();
}
const api = {
    health: ()=>getJson("/health"),
    listScenarios: ()=>getJson("/scenarios"),
    getScenario: (name)=>getJson(`/scenarios/${name}`),
    getEmptySpace: ()=>getJson("/empty-space"),
    getCatalogue: ()=>getJson("/catalogue"),
    getPresets: ()=>getJson("/presets"),
    verifyMission: (body)=>postJson("/verify-mission", body),
    run: (body)=>postJson("/run", body)
};
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),"[project]/src/lib/scenarioBuilder.ts [app-client] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "buildAirGroundScenario",
    ()=>buildAirGroundScenario,
    "buildCurrentScenario",
    ()=>buildCurrentScenario,
    "buildSpaceScenario",
    ()=>buildSpaceScenario,
    "spaceObjectSpec",
    ()=>spaceObjectSpec
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$store$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/store.ts [app-client] (ecmascript)");
"use client";
;
// Turn the editor state back into a minisim scenario dict for /run and
// /verify-mission.
//
// Rule: start from the scenario file exactly as it was loaded (`base`) and
// overwrite only what the editor manages. Everything the editor doesn't show
// — terrain, plugins, overhead satellites, constellations, targets, settings,
// catalogue links, per-unit behaviors — goes back to the engine untouched.
function clone(v) {
    return v === undefined ? v : JSON.parse(JSON.stringify(v));
}
const DEFAULT_SPACE_SETTINGS = {
    conjunction_km: 10,
    collision_km: 0.1,
    debris_per_object: 8,
    avoid_km: 2,
    avoid_dv_kms: 0.001
};
function buildAirGroundScenario(opts) {
    const { name, width, height, end_time, dt, units } = opts;
    const base = clone(opts.base ?? {});
    delete base.templates;
    delete base.platforms;
    delete base.domain;
    // Each unit gets its OWN template (keyed by unit id) so per-unit edits to
    // sensors, weapons, HP, comms, behaviors etc. all reach the engine.
    const templates = {};
    const platforms = units.map((u)=>{
        const tplKey = `${u.presetKey}__${u.id}`;
        const tpl = clone(u.template);
        if (u.speed_kms !== undefined) tpl.max_speed = u.speed_kms;
        if (u.altitude_km !== undefined) tpl.altitude = u.altitude_km;
        templates[tplKey] = tpl;
        const spec = {
            template: tplKey,
            name: u.name,
            side: u.side,
            pos: [
                u.pos[0],
                u.pos[1]
            ],
            heading: u.heading_deg
        };
        if (u.altitude_km !== undefined) spec.altitude = u.altitude_km;
        if (u.waypoints && u.waypoints.length) spec.waypoints = clone(u.waypoints);
        return spec;
    });
    return {
        ...base,
        name,
        world: {
            ...base.world ?? {},
            width,
            height
        },
        dt,
        end_time,
        templates,
        platforms
    };
}
function spaceObjectSpec(o) {
    const out = clone(o.spec ?? {});
    if (o.from_catalogue) out.from_catalogue = o.from_catalogue;
    out.name = o.name;
    out.side = o.side;
    out.orbit = clone(o.orbit);
    if (o.kind) out.kind = o.kind;
    const set = (key, v)=>{
        if (v === undefined || v === null || Array.isArray(v) && v.length === 0) delete out[key];
        else out[key] = clone(v);
    };
    set("dv_kms", o.dv_kms);
    set("avoid", o.avoid);
    set("signature", o.signature);
    set("payload", o.payload);
    set("sensors", o.sensors);
    set("sequence", o.sequence);
    return out;
}
function buildSpaceScenario(opts) {
    const { name, end_time, dt, objects, stations } = opts;
    const base = clone(opts.base ?? {});
    const out = {
        ...base,
        domain: "space",
        name,
        dt,
        end_time,
        settings: base.settings ?? DEFAULT_SPACE_SETTINGS,
        targets: base.targets ?? [],
        objects: objects.map(spaceObjectSpec),
        stations: stations.map((s)=>({
                ...clone(s.spec ?? {}),
                name: s.name,
                side: s.side,
                lat: s.lat,
                lon: s.lon,
                sensors: clone(s.sensors)
            }))
    };
    if (objects.some((o)=>o.from_catalogue) && !out.catalogue) out.catalogue = "catalogue.json";
    return out;
}
function buildCurrentScenario() {
    const s = __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$store$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useStore"].getState();
    return s.domain === "space" ? buildSpaceScenario({
        name: s.scenarioTitle || s.scenarioName,
        end_time: s.end_time,
        dt: s.dt,
        objects: s.spaceObjects,
        stations: s.spaceStations,
        base: s.baseScenario
    }) : buildAirGroundScenario({
        name: s.scenarioTitle || s.scenarioName,
        width: s.worldWidth,
        height: s.worldHeight,
        end_time: s.end_time,
        dt: s.dt,
        units: s.airUnits,
        base: s.baseScenario
    });
}
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),"[project]/src/lib/store.ts [app-client] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "uid",
    ()=>uid,
    "useStore",
    ()=>useStore
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zustand$2f$esm$2f$react$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/zustand/esm/react.mjs [app-client] (ecmascript)");
"use client";
;
const useStore = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zustand$2f$esm$2f$react$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["create"])((set)=>({
        domain: "space",
        setDomain: (d)=>set({
                domain: d
            }),
        scenarioName: "orbital_watch",
        scenarioTitle: "Orbital Watch",
        setScenario: (name, title)=>set({
                scenarioName: name,
                scenarioTitle: title
            }),
        baseScenario: null,
        worldWidth: 300,
        worldHeight: 200,
        end_time: 7200,
        dt: 10,
        setWorld: (w)=>set((s)=>({
                    worldWidth: w.width ?? s.worldWidth,
                    worldHeight: w.height ?? s.worldHeight,
                    end_time: w.end_time ?? s.end_time,
                    dt: w.dt ?? s.dt
                })),
        airUnits: [],
        addAirUnit: (u)=>set((s)=>({
                    airUnits: [
                        ...s.airUnits,
                        u
                    ]
                })),
        updateAirUnit: (id, patch)=>set((s)=>({
                    airUnits: s.airUnits.map((u)=>u.id === id ? {
                            ...u,
                            ...patch
                        } : u)
                })),
        removeAirUnit: (id)=>set((s)=>({
                    airUnits: s.airUnits.filter((u)=>u.id !== id),
                    selectedId: s.selectedId === id ? null : s.selectedId
                })),
        spaceObjects: [],
        spaceStations: [],
        addSpaceObject: (o)=>set((s)=>({
                    spaceObjects: [
                        ...s.spaceObjects,
                        o
                    ]
                })),
        updateSpaceObject: (id, patch)=>set((s)=>({
                    spaceObjects: s.spaceObjects.map((o)=>o.id === id ? {
                            ...o,
                            ...patch
                        } : o)
                })),
        removeSpaceObject: (id)=>set((s)=>({
                    spaceObjects: s.spaceObjects.filter((o)=>o.id !== id),
                    selectedId: s.selectedId === id ? null : s.selectedId
                })),
        addSpaceStation: (st)=>set((s)=>({
                    spaceStations: [
                        ...s.spaceStations,
                        st
                    ]
                })),
        updateSpaceStation: (id, patch)=>set((s)=>({
                    spaceStations: s.spaceStations.map((st)=>st.id === id ? {
                            ...st,
                            ...patch
                        } : st)
                })),
        removeSpaceStation: (id)=>set((s)=>({
                    spaceStations: s.spaceStations.filter((st)=>st.id !== id),
                    selectedId: s.selectedId === id ? null : s.selectedId
                })),
        selectedId: null,
        setSelected: (id)=>set({
                selectedId: id
            }),
        selectedMissionObjectId: null,
        setSelectedMissionObject: (id)=>set({
                selectedMissionObjectId: id
            }),
        isRunning: false,
        runError: null,
        runResult: null,
        setRunning: (b)=>set({
                isRunning: b
            }),
        setRunError: (e)=>set({
                runError: e
            }),
        setRunResult: (r)=>set({
                runResult: r
            }),
        verifyResults: {},
        setVerifyResult: (objectId, r)=>set((s)=>({
                    verifyResults: {
                        ...s.verifyResults,
                        [objectId]: r
                    }
                })),
        presets: null,
        setPresets: (p)=>set({
                presets: p
            })
    }));
// ---- helpers ----------------------------------------------------------------
let _idCounter = 1;
function uid(prefix = "id") {
    _idCounter += 1;
    return `${prefix}_${Date.now().toString(36)}_${_idCounter}`;
}
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
})]);})()

//# sourceMappingURL=src_1-4_zvw8kw6x9._.js.map