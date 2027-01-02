"""Behaviour tests for the engine mechanisms changed in the physics pass.

Each test builds the smallest scenario that shows the behaviour and drives the
real engine classes, so a regression fails here instead of only showing up as a
golden diff. These tests pin properties, not physics-model constants.
"""
import math
import sys

import pytest

import _harness

sys.path.insert(0, str(_harness.API / "minisim_pkg"))

from minisim import space as space_mod            # noqa: E402
from minisim import scenario as scenario_mod      # noqa: E402
from minisim.sim import LOITER, Platform, Simulation, Track, Weapon  # noqa: E402


def _sim(**kwargs):
    kwargs.setdefault("width", 100)
    kwargs.setdefault("height", 100)
    kwargs.setdefault("dt", 2.0)
    kwargs.setdefault("end_time", 600)
    kwargs.setdefault("seed", 7)
    return Simulation(**kwargs)


def _platform(sim, name, side, pos=(0.0, 0.0), weapons=(), **kwargs):
    p = sim.add(Platform(name, side, pos=pos, **kwargs))
    p.weapons.extend(weapons)
    return p


def _track(name, side="red", pos=(0.0, 0.0, 0.0), domain="air"):
    return Track(name, side, "fighter", domain, pos, 0.0)


def test_demo_mobile_units_move_and_turn_toward_each_other_at_start():
    demos = _harness.ROOT / "public" / "demos"
    cases = (
        ("black_sky_jam.json", "Escort-1", "Interceptor-North", "Coast-North"),
        ("iron_corridor.json", "Spear-1", "Guard-1", "North-Search"),
    )
    for filename, blue_name, red_name, static_name in cases:
        sim = scenario_mod.load(str(demos / filename), outputs=False)
        blue, red, static = (sim.platforms[name] for name in (blue_name, red_name, static_name))
        blue_start, red_start, static_start = blue.pos, red.pos, static.pos

        sim.step()

        assert blue.pos[0] > blue_start[0]
        assert abs(blue.heading) < 15
        assert red.pos[0] < red_start[0]
        assert red.heading > 165
        assert static.pos == static_start


# --- F1: a winner is only declared when a fight was possible -----------------

def test_a_one_sided_scenario_does_not_end_at_t_zero():
    sim = _sim()
    _platform(sim, "Armed", "blue", (10, 10), weapons=[Weapon()], max_speed=0.1, hp=1)
    _platform(sim, "Unarmed", "red", (20, 20), hp=1)
    assert sim.winner() is None, "no fight has happened yet"


def test_a_scenario_with_no_armed_units_draws_only_when_time_runs_out():
    sim = _sim(end_time=10)
    _platform(sim, "Blue", "blue", (10, 10))
    _platform(sim, "Red", "red", (20, 20))
    assert sim.winner() is None
    sim.time = sim.end_time
    assert sim.winner() == "draw"


def test_destroying_the_only_armed_opponent_wins_before_the_clock_runs_out():
    sim = _sim()
    _platform(sim, "Hunter", "blue", (10, 10), weapons=[Weapon()])
    prey = _platform(sim, "Prey", "red", (20, 20), weapons=[Weapon()])
    prey.alive = False
    assert sim.winner() == "blue"
    sim.platforms["Hunter"].alive = False
    assert sim.winner() == "draw"


# --- F4/F5: fuel is charged for distance actually flown ----------------------

def _fuel_after_one_step(platform, sim):
    before = platform.fuel
    sim.step()
    return before - platform.fuel


def test_a_unit_pinned_on_the_map_edge_burns_loiter_fuel_not_cruise_fuel():
    sim = _sim()
    p = _platform(sim, "Edge", "blue", (100, 50), max_speed=0.1, hp=1,
                  fuel=1000.0, burn_per_km=1.0)
    p.dest = (200.0, 50.0)          # outside the world: the clamp cancels it
    burned = _fuel_after_one_step(p, sim)
    assert p.pos[0] == pytest.approx(100.0)
    cruise = p.max_speed * sim.dt
    assert burned == pytest.approx(LOITER * cruise, rel=0.05)


def test_reaching_a_waypoint_early_bills_the_rest_of_the_step_as_loiter():
    sim = _sim()
    p = _platform(sim, "Short", "blue", (0, 50), max_speed=0.1, hp=1,
                  fuel=1000.0, burn_per_km=1.0)
    p.dest = (0.1, 50.0)            # 0.1 km of a 0.2 km step
    burned = _fuel_after_one_step(p, sim)
    assert p.pos[0] == pytest.approx(0.1)
    expected = 0.1 + LOITER * (p.max_speed * sim.dt - 0.1)
    assert burned == pytest.approx(expected, rel=0.05)


# --- guided weapons ----------------------------------------------------------

def _missile_scenario(weapon=None, target_pos=(60.0, 50.0), target_speed=0.0):
    sim = _sim()
    shooter = _platform(sim, "Shooter", "blue", (50, 50), hp=1,
                        weapons=[weapon or Weapon(pk=1.0, damage=1.0,
                                                  range_km=40.0, speed_kms=1.0)])
    target = _platform(sim, "Target", "red", target_pos, max_speed=target_speed,
                       hp=1, weapons=[Weapon()])
    return sim, shooter, target


def test_a_round_in_range_is_launched_and_flies_at_its_speed():
    sim, shooter, target = _missile_scenario()
    shot = sim.fire(shooter, shooter.weapons[0], _track("Target", pos=target.pos))
    assert shot is not None
    assert shooter.weapons[0].ammo == 3
    assert len(sim.missiles) == 1
    start = sim.missiles[0].pos
    sim.step()
    end = sim.missiles[0].pos if sim.missiles else target.pos
    assert math.dist(start, end) == pytest.approx(1.0 * sim.dt, rel=0.05)


def test_a_round_out_of_range_is_not_launched_and_costs_no_ammo():
    sim, shooter, target = _missile_scenario(target_pos=(99.0, 99.0))
    assert sim.fire(shooter, shooter.weapons[0], _track("Target", pos=target.pos)) is None
    assert shooter.weapons[0].ammo == 4
    assert sim.missiles == []


def test_a_round_hits_a_stationary_target_and_kills_it():
    sim, shooter, target = _missile_scenario()
    sim.fire(shooter, shooter.weapons[0], _track("Target", pos=target.pos))
    for _ in range(40):
        sim.step()
        if not target.alive:
            break
    assert not target.alive
    assert sim.shots[-1]["result"] == "kill"


def test_a_round_leads_a_crossing_target_and_still_hits():
    """A target running across the line of fire is not where it was seen. With
    pk = 1 a hit proves the guidance geometry works, not the dice."""
    sim, shooter, target = _missile_scenario(target_pos=(60.0, 50.0), target_speed=0.25)
    target.dest = (60.0, 95.0)          # crosses the shooter's line of fire
    sim.fire(shooter, shooter.weapons[0], _track("Target", pos=target.pos))
    for _ in range(200):
        sim.step()
        if not target.alive:
            break
    assert not target.alive, "the round never caught the crossing target"


def test_a_round_that_runs_out_of_energy_misses():
    sim, shooter, target = _missile_scenario(
        weapon=Weapon(pk=1.0, damage=1.0, range_km=40.0, speed_kms=0.05, ttl_s=1.0),
    )
    sim.fire(shooter, shooter.weapons[0], _track("Target", pos=target.pos))
    for _ in range(10):
        sim.step()
    assert target.alive
    assert sim.missiles == []
    assert sim.shots[-1]["result"] == "miss"
    assert any("runs out of energy" in text
               for _, kind, text, _ in sim.events if kind == "MISS")


def test_a_weapon_with_no_speed_still_flies_instead_of_dividing_by_zero():
    """The API schema refuses speed_kms <= 0, but a plug-in can build a Weapon
    directly, and the time of flight and the guidance both divide by it."""
    sim, shooter, target = _missile_scenario(
        weapon=Weapon(pk=1.0, damage=1.0, range_km=40.0, speed_kms=0.0))
    weapon = shooter.weapons[0]
    assert weapon.speed_kms > 0, "a zero speed must be replaced by a usable one"
    assert weapon.ttl_s > 0
    shot = sim.fire(shooter, weapon, _track("Target", pos=target.pos))
    assert shot is not None
    for _ in range(200):
        sim.step()
        if not target.alive:
            break
    assert not target.alive


def test_a_round_that_uses_its_whole_motor_time_expires_before_the_fuse():
    """At exactly ttl the round has no energy left, even if it arrives in the
    same step: burnout is checked first and is inclusive."""
    # 2 km away, 1 km/s, 2 s steps: the round covers the whole gap in one step.
    sim, shooter, target = _missile_scenario(
        weapon=Weapon(pk=1.0, damage=1.0, range_km=40.0, speed_kms=1.0, ttl_s=2.0),
        target_pos=(52.0, 50.0),
    )
    sim.fire(shooter, shooter.weapons[0], _track("Target", pos=target.pos))
    sim.step()
    assert target.alive, "a round with no motor time left must not detonate"
    assert sim.missiles == []
    assert sim.shots[-1]["result"] == "miss"
    assert any("runs out of energy" in text
               for _, kind, text, _ in sim.events if kind == "MISS")


def test_a_round_with_motor_time_to_spare_still_detonates():
    """The same geometry with a little more motor time is a hit, so the test
    above is about the boundary and not about the round being unable to fly."""
    sim, shooter, target = _missile_scenario(
        weapon=Weapon(pk=1.0, damage=1.0, range_km=40.0, speed_kms=1.0, ttl_s=2.5),
        target_pos=(52.0, 50.0),
    )
    sim.fire(shooter, shooter.weapons[0], _track("Target", pos=target.pos))
    sim.step()
    assert not target.alive
    assert sim.shots[-1]["result"] == "kill"


def test_a_round_whose_target_dies_first_is_reported_as_a_miss():
    sim, shooter, target = _missile_scenario()
    sim.fire(shooter, shooter.weapons[0], _track("Target", pos=target.pos))
    target.alive = False
    sim.step()
    assert sim.missiles == []
    assert any("already destroyed" in text
               for _, kind, text, _ in sim.events if kind == "MISS")
    assert (shooter.name, target.name) not in sim.in_flight


def test_two_rounds_in_the_air_resolve_independently():
    sim, shooter, target = _missile_scenario()
    target.weapons[0].range_km = 40.0
    target.weapons[0].pk = 1.0
    sim.fire(shooter, shooter.weapons[0], _track("Target", pos=target.pos))
    sim.fire(target, target.weapons[0], _track("Shooter", "blue", shooter.pos))
    assert len(sim.missiles) == 2
    for _ in range(60):
        sim.step()
    assert not shooter.alive and not target.alive
    assert sim.missiles == []


# --- F7: satellite reports go only to units inside the downlink --------------

def _overhead_with_one_friend(friend_pos, comms_km=100.0):
    from minisim.overhead import Overhead

    sim = _sim(width=300, height=200, dt=10.0, end_time=2000)
    spec = {"origin": {"lat": 0.0, "lon": 0.0},
            "satellites": [{"name": "Eye", "side": "blue",
                            "orbit": {"alt_km": 700, "inc_deg": 45, "pass_at_s": 100},
                            "sensor": {"min_elev_deg": 10, "domains": ["ground"],
                                       "p_detect": 1.0, "scan_s": 10}}]}
    sat = Overhead(spec, sim)
    sim.observers.append(sat)
    friend = _platform(sim, "Friend", "blue", friend_pos, hp=1, comms_km=comms_km)
    enemy = _platform(sim, "Enemy", "red", (150, 100), hp=1, domain="ground")
    return sim, sat, friend, enemy


def test_a_unit_near_the_sub_satellite_point_receives_the_track():
    sim, sat, friend, enemy = _overhead_with_one_friend((150.0, 100.0))
    for _ in range(200):
        sim.step()
        if enemy.name in friend.tracks:
            break
    assert enemy.name in friend.tracks


def test_a_unit_out_of_downlink_range_receives_nothing():
    sim, sat, friend, enemy = _overhead_with_one_friend((150.0, 100.0), comms_km=1.0)
    for _ in range(200):
        sim.step()
    assert friend.tracks == {}
    assert not [d for d in sim.detections if d[0].startswith("sat:")]


# --- F8/F9: space screening and debris ---------------------------------------

def _space_sim(**settings):
    sim = space_mod.SpaceSim(dt=10.0, end_time=600, seed=7)
    for key, value in settings.items():
        setattr(sim, key, value)
    return sim


def _orbiting(name, alt_km, inc_deg, raan_deg, side="blue"):
    return space_mod.SpaceObject(
        name, side, space_mod.Orbit.circular(alt_km, inc_deg, raan_deg, 0.0))


def test_conjunction_screening_catches_a_fast_crossing_pair():
    """A pair closing at 20 km/s covers 200 km in one 10 s step, so the screen
    has to look that far rather than at a fixed 16 km/s window."""
    sim = _space_sim()
    a = _orbiting("A", 700, 0, 0, "blue")
    b = _orbiting("B", 700, 90, 0, "red")
    sim.add(a)
    sim.add(b)
    ra, _ = a.orbit.state(0.0)
    states = {"A": (ra, (0.0, 0.0, 0.0)),
              "B": ((ra[0] + 150.0, ra[1], ra[2]), (-20.0, 0.0, 0.0))}
    sim.collision_km = 1.0
    sim.conjunction_km = 5.0
    sim._conjunctions(states)
    kinds = [kind for _, kind, _ in sim.events]
    assert "COLLISION" in kinds or "CONJUNCTION" in kinds


def test_debris_carries_no_net_momentum():
    sim = _space_sim(debris_per_object=8)
    kicks = sim._ejecta(8, 0.15)
    for axis in range(3):
        assert abs(sum(k[axis] for k in kicks)) < 1e-9
    rms = math.sqrt(sum(sum(c * c for c in k) for k in kicks) / len(kicks))
    assert rms == pytest.approx(0.15, rel=0.05)


# --- F11: the run path does not accumulate position history ------------------

def test_history_recording_can_be_switched_off():
    sim = _sim(record_history=False)
    p = _platform(sim, "Quiet", "blue", (10, 10), max_speed=0.1, hp=1)
    for _ in range(5):
        sim.step()
    assert len(sim.history[p.name]) == 1


def test_history_recording_stays_on_by_default():
    sim = _sim()
    p = _platform(sim, "Loud", "blue", (10, 10), max_speed=0.1, hp=1)
    for _ in range(5):
        sim.step()
    assert len(sim.history[p.name]) == 6
