"""Local deterministic reproduction of Tibe31/unitree-r1-experiments
1961a1e, demos/stand_wave_mujoco. No DDS, wall clock or hardware.
Run python -m physics.wave to regenerate the bundled observations.
"""
import json
from collections import deque

import numpy as np

from .engine import Engine, ROOT, DT, SKIP, mj


def gesture(t, home):
    # arm_wave.py, in the order pitch, roll, yaw, elbow, wrist.
    x = np.clip(min(t, 4.6-t)/.8, 0., 1.)
    a = x*x*(3-2*x)
    pose = home + a*(np.array([-2.2, -1.2, 0., .9, 0.])-home)
    if .8 <= t < 3.8:
        pose[3:] += np.array([.45, .5])*np.sin(3*np.pi*(t-.8))
    return pose


def simulate(case="D", cmd=0, state=0, load=0, mass=1, kp=1, kd=1, friction=1):
    e = Engine()  # independent model, including inertias and contact parameters
    m = e.m
    arm = [e.names.index("right_"+key+"_joint") for key in
           ("shoulder_pitch", "shoulder_roll", "shoulder_yaw", "elbow", "wrist_roll")]
    m.body_mass[1:] *= mass
    m.body_inertia[1:] *= mass
    m.body("right_wrist_roll_link").mass[0] += load  # point mass at local COM
    m.geom_friction[:, 0] = friction
    d = mj.MjData(m)
    mj.mj_setConst(m, d)
    d.qpos[e.q] = e.home
    mj.mj_forward(m, d)
    spheres = [g for g in range(m.ngeom) if m.geom_bodyid[g] in e.feet
               and m.geom_type[g] == mj.mjtGeom.mjGEOM_SPHERE]
    d.qpos[2] += .002-min(d.geom_xpos[g, 2]-m.geom_size[g, 0] for g in spheres)
    last = np.zeros(24)
    states, targets = deque(maxlen=state+1), deque(maxlen=cmd+1)
    speed = .3 if case in ('C','E') else 0
    frames = []
    peak = saturated = steps = 0
    fall = None
    limits = m.actuator_ctrlrange[e.u]
    for k in range(551):
        mj.mj_forward(m, d)
        t = round(k*DT*SKIP-5, 2)
        q, dq = d.qpos[e.q], d.qvel[e.v]
        down = -d.xmat[1].reshape(3,3)[2]
        states.append(np.r_[d.qvel[3:6], down, q-e.home, dq])
        s = states[0]
        vx = speed*min(1., d.time/2)
        phase = 2*np.pi*k*DT*SKIP/.6
        clock = [np.sin(phase), np.cos(phase)] if vx >= .1 else [0., 0.]
        obs = np.r_[s[:6], vx, 0., 0., clock, s[6:], last].astype(np.float32)
        if case in ('D','E'):
            obs[np.r_[np.add(arm,11), np.add(arm,35)]] = 0
        action = e.net.run(None, {"obs": obs[None]})[0][0]
        proposal = e.home + action*e.scale
        target = proposal.copy()
        waving = case != 'A' and 0 <= t <= 4.6
        if waving:
            target[arm] = gesture(t, e.home[arm])
        targets.append(target)
        tilt = np.degrees(np.arccos(np.clip(-down[2],-1,1)))
        peak = max(peak, tilt)
        if fall is None and d.qpos[2] < .4:
            fall = t
        if k >= 225:
            d.ctrl[e.u] = kp*e.kp*(targets[0]-q)-kd*e.kd*dq
            mj.mj_forward(m,d)
            loads = np.zeros(2)
            for j, contact in enumerate(d.contact):
                a,b = m.geom_bodyid[contact.geom]
                if 0 in (a,b) and a+b in e.feet:
                    force = np.zeros(6)
                    mj.mj_contactForce(m,d,j,force)
                    loads[e.feet.index(a+b)] += force[0]
            vals = np.r_[d.qpos[:7],q,tilt,loads,d.subtree_com[1]-d.qpos[:3],
                         proposal[arm],target[arm],targets[0][arm],obs[np.add(arm,11)],
                         obs[np.add(arm,35)],last[arm],action[arm],action[:14],
                         d.qvel[0],np.sum(np.abs(d.qfrc_actuator[e.v]*dq))]
            frames.append(vals.round(5).tolist())
        last = action
        for _ in range(SKIP):
            torque = kp*e.kp*(targets[0]-d.qpos[e.q])-kd*e.kd*d.qvel[e.v]
            d.ctrl[e.u] = torque
            saturated += int(np.any((torque<limits[:,0]) | (torque>limits[:,1])))
            steps += 1
            mj.mj_step(m,d)
    return dict(case=case, names=e.names, arm=arm, home=e.home.tolist(), scale=e.scale.tolist(),
                peak=round(peak,2), fall=fall, sat=round(100*saturated/steps,2), frames=frames)


if __name__ == '__main__':
    runs = {}
    for key in 'ABCDE':
        runs[key] = simulate(key)
    for key, args in [('delay',dict(cmd=2)), ('load',dict(load=1)), ('gain',dict(kp=.85,kd=.85)),
                      ('mix',dict(cmd=2,load=1,kp=.85,kd=.85))]:
        runs[key] = simulate(**args)
    for key,r in runs.items():
        print(key,r['fall'],r['peak'],r['sat'])
    (ROOT/'wave-traces.json').write_text(json.dumps(runs,separators=(',',':'),allow_nan=False))
