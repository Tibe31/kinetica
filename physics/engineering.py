"""Reproduce the R1 engineering labs. Only local simulation, no robot connection."""
import json
import xml.etree.ElementTree as ET
import numpy as np
import mujoco as mj
from .engine import Engine, ROOT


def heading(yaw, method):
    """Estimate heading from synthetic rate and a noisy 2D reference direction."""
    rng = np.random.default_rng(16)
    state = np.array([yaw[0], 0.])
    P = np.diag([0., np.deg2rad(20)**2])
    F = np.array([[1., -.02], [0., 1.]])
    out = []
    for k, angle in enumerate(yaw):
        if k:
            rate = (angle-yaw[k-1])/.02 + np.deg2rad(15 + rng.normal())
            state = F @ state + [.02*rate, 0.]
            P = F @ P @ F.T + np.diag([np.deg2rad(.02)**2, 0.])
            if k % 10 == 0:
                z = np.array([np.cos(angle), np.sin(angle)]) + rng.normal(0, .02, 2)
                c, s = np.cos(state[0]), np.sin(state[0])
                if method == "complementary":
                    # Wrapped error between two directions.
                    state[0] += .5*np.arctan2(c*z[1]-s*z[0], c*z[0]+s*z[1])
                elif method == "ekf":
                    H = np.array([[-s, 0.], [c, 0.]])
                    R = np.eye(2)*.02**2
                    K = np.linalg.solve(H @ P @ H.T + R, H @ P).T
                    state += K @ (z - [c, s])
                    A = np.eye(2) - K @ H
                    P = A @ P @ A.T + K @ R @ K.T
        out.append([angle, state[0], state[1]])
    return np.rad2deg(out)


def elbow_model():
    """Lock the rest of the chain at zero by removing its degrees of freedom."""
    xml = ET.parse(ROOT / "physics/r1.xml").getroot()
    xml.find("compiler").set("meshdir", (ROOT / "public/assets").as_posix())
    xml.remove(xml.find("sensor"))
    for parent in xml.find("worldbody").iter():
        for joint in parent.findall("joint"):
            if joint.get("name") != "left_elbow_joint":
                parent.remove(joint)
    motors = xml.find("actuator")
    for motor in list(motors):
        if motor.get("joint") != "left_elbow_joint":
            motors.remove(motor)
    m = mj.MjModel.from_xml_string(ET.tostring(xml, encoding="unicode"))
    m.opt.timestep = .005
    m.opt.disableflags |= mj.mjtDisableBit.mjDSBL_CONTACT
    m.dof_frictionloss[:] = 0
    assert m.nv == m.nu == 1
    return m


def controller(m, mode):
    # Semi-implicit integration, 4 physics steps per command. Compensate gravity.
    d = mj.MjData(m)
    d.qpos[0] = .35
    mj.mj_forward(m, d)
    mass = np.empty((1, 1))
    mj.mj_fullM(m, d, mass)
    inertia = mass[0, 0]
    dt = m.opt.timestep
    damp = 1 - dt*m.dof_damping[0]/inertia
    a = np.array([[1., dt*damp], [0., damp]])
    b = np.array([dt**2, dt])/inertia
    A = np.linalg.matrix_power(a, 4)
    B = sum(np.linalg.matrix_power(a, k) @ b for k in range(4))
    Q, R = np.diag([20., .05]), .1
    P = Q.copy()
    for _ in range(300):
        K = (B @ P @ A)/(R + B @ P @ B)
        P = Q + A.T @ P @ (A - np.outer(B, K))
    # Stack the next 15 predicted states as X = S x + T U.
    N = 15
    S = np.vstack([np.linalg.matrix_power(A, i+1) for i in range(N)])
    T = np.zeros((2*N, N))
    for i in range(N):
        T[2*i:, i] = (S[:2*(N-i)] @ np.linalg.solve(A, B))
    W = np.kron(np.eye(N), Q)
    H = T.T @ W @ T + R*np.eye(N)
    step = 1/np.linalg.eigvalsh(H)[-1]
    u = np.zeros(N)
    limit = .7
    target = lambda k: .35 if k < 40 else 1.15
    rows = []
    for k in range(101):
        x = np.array([d.qpos[0], d.qvel[0]])
        if mode == "lqr":
            action = np.clip(-K @ (x - [target(k), 0.]), -limit, limit)
        else:
            ref = np.array([[target(k+i+1) if mode == "preview" else target(k), 0.]
                            for i in range(N)]).ravel()
            g = T.T @ W @ (S @ x - ref)
            u = np.r_[u[1:], u[-1]]
            for _ in range(150):
                u = np.clip(u - step*(H @ u + g), -limit, limit)
            action = u[0]
        rows.append([target(k), *x, action])
        for _ in range(4):
            mj.mj_forward(m, d)
            d.ctrl[0] = action + d.qfrc_bias[0]
            mj.mj_step(m, d)
    return dict(rows=np.round(rows, 7).tolist(), inertia=float(inertia), gain=K.tolist())


def jacobian(m, d, name):
    J = np.empty((6, m.nv))
    mj.mj_jacBody(m, d, J[:3], J[3:], m.body(name).id)
    return J


def coordinate(e, locked):
    """Whole-body velocity task. Feet constraints are kinematic only."""
    m = e.m
    d = mj.MjData(m)
    d.qpos[e.q] = e.home
    mj.mj_forward(m, d)
    feet = ["left_ankle_roll_link", "right_ankle_roll_link"]
    xyz = lambda name: d.body(name).xpos.copy()
    start = np.array([xyz(n) for n in feet])
    wrist = "left_wrist_roll_link"
    origin = xyz(wrist)
    center = d.subtree_com[1].copy()
    rows = []
    for k in range(101):
        J = jacobian(m, d, wrist)[:3]
        C = np.empty((3, m.nv))
        mj.mj_jacSubtreeCom(m, d, C, 1)
        F = np.vstack([jacobian(m, d, name) for name in feet] + [C[:2]])
        Z = np.eye(m.nv) - np.linalg.pinv(F) @ F if locked else np.eye(m.nv)
        offset = xyz(wrist) - origin
        drift = max(np.linalg.norm(xyz(n)-x) for n, x in zip(feet, start))
        rows.append(dict(base=d.qpos[:7].round(7).tolist(), q=d.qpos[e.q].round(6).tolist(),
                         metrics=[offset[0], drift, np.linalg.norm(d.subtree_com[1,:2]-center[:2])]))
        # Move the wrist forward by 10 cm with a smooth reference.
        goal = .05*(1-np.cos(np.pi*min((k+1)/75, 1.)))
        task = J @ Z
        delta = Z @ task.T @ np.linalg.solve(task @ task.T + .01**2*np.eye(3),
                                              [goal, 0., 0.] - offset)
        mj.mj_integratePos(m, d.qpos, delta, 1.)
        ranges = m.jnt_range[m.dof_jntid[e.v]]
        assert np.all(d.qpos[e.q] >= ranges[:, 0])
        assert np.all(d.qpos[e.q] <= ranges[:, 1])
        mj.mj_forward(m, d)
    return rows


def generate():
    e = Engine()
    rows = []
    def observe(k, m, d):
        if not 150 <= k <= 250:
            return
        J = jacobian(m, d, "left_wrist_roll_link")[:3]
        A, M = np.empty((3, m.nv)), np.empty((m.nv, m.nv))
        mj.mj_angmomMat(m, d, A, 1)
        mj.mj_fullM(m, d, M)
        mj.mj_subtreeVel(m, d)
        np.testing.assert_allclose(A @ d.qvel, d.subtree_angmom[1], atol=1e-8)
        j = e.v[3]
        rotation = d.xmat[1].reshape(3, 3)
        rows.append([np.arctan2(rotation[1,0], rotation[0,0]), *d.body("left_wrist_roll_link").xpos,
                     *(J @ d.qvel), *(J[:, :6] @ d.qvel[:6]), *(A @ d.qvel),
                     M[j, j]*d.qacc[j], M[j] @ d.qacc, d.qfrc_bias[j], M[j, j]])
    e.rollout(seconds=5.02, observe=observe)
    yaw = np.unwrap(np.array(rows)[:, 0])
    arm = elbow_model()
    return dict(walk=np.round(rows, 8).tolist(),
                heading=[heading(yaw, mode).round(6).tolist() for mode in ("rate", "complementary", "ekf")],
                control=[controller(arm, mode) for mode in ("lqr", "mpc", "preview")],
                whole=[coordinate(e, locked) for locked in (False, True)])


if __name__ == "__main__":
    data = generate()
    (ROOT / "engineering-traces.json").write_text(json.dumps(data, allow_nan=False, separators=(",", ":"))+"\n")
    print("Heading", [run[-1] for run in data["heading"]])
    print("Elbow", [run["rows"][40] for run in data["control"]])
    print("Coordination", [run[-1]["metrics"] for run in data["whole"]])
