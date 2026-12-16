"""R1 simulation only. All arrays follow the ONNX metadata, never DDS slot order."""
from pathlib import Path
import xml.etree.ElementTree as ET
import numpy as np
import mujoco as mj
import onnxruntime as ort

ROOT = Path(__file__).resolve().parents[1]
POLICY = ROOT / ".local/policy.onnx"
DT = .005
SKIP = 4

def model():
    xml = ET.parse(ROOT / "physics/r1.xml").getroot()
    xml.find("compiler").set("meshdir", (ROOT / "public/assets").as_posix())
    world = xml.find("worldbody")
    # Remove placeholder IDL slots, not attached to the floating robot.
    for body in world.findall("body"):
        if body.get("name") != "pelvis":
            world.remove(body)
    xml.remove(xml.find("sensor"))
    motors = xml.find("actuator")
    names = {j.get("name") for j in world.iter("joint")}
    for motor in list(motors):
        if motor.get("joint") not in names:
            motors.remove(motor)
    ET.SubElement(world,"geom",name="floor",type="plane",size="0 0 .05",friction="1 .005 .0001")
    m = mj.MjModel.from_xml_string(ET.tostring(xml,encoding="unicode"))
    m.opt.timestep = DT
    return m

class Engine:
    def __init__(self):
        self.m = m = model()
        opt = ort.SessionOptions()
        opt.intra_op_num_threads = 1
        self.net = ort.InferenceSession(str(POLICY), opt, providers=["CPUExecutionProvider"])
        meta = self.net.get_modelmeta().custom_metadata_map
        self.names = meta["joint_names"].split(",")
        if len(set(self.names)) != m.nu or m.nu != 24 or self.net.get_inputs()[0].shape[-1] != 83:
            raise ValueError("Policy incompatibile con R1 Flat")
        self.q = np.array([m.joint(n).qposadr[0] for n in self.names])
        self.v = np.array([m.joint(n).dofadr[0] for n in self.names])
        self.u = np.array([np.where(m.actuator_trnid[:,0] == m.joint(n).id)[0].item() for n in self.names])
        self.home,self.kp,self.kd,self.scale = (np.fromstring(meta[k],sep=",") for k in
            ("default_joint_pos","joint_stiffness","joint_damping","action_scale"))
        self.feet = [m.body(side+"_ankle_roll_link").id for side in ("left","right")]

    def rollout(self, speed=.45, mode="expert", gravity=9.81, friction=1., push=0., delay=0, seconds=6, collect=None, actor=None, observe=None):
        m = self.m
        m.opt.gravity[2] = -gravity
        m.geom_friction[:,0] = friction
        d = mj.MjData(m)
        d.qpos[self.q] = self.home
        mj.mj_forward(m,d)
        # Start just above the floor, leave the six base velocities unconstrained.
        ids = np.where(np.isin(m.geom_bodyid,self.feet) & (m.geom_type==mj.mjtGeom.mjGEOM_SPHERE))[0]
        d.qpos[2] += .002 - min(d.geom_xpos[g,2]-m.geom_size[g,0] for g in ids)
        last = np.zeros(24)
        queue = [last]*delay
        frames = []
        for k in range(round(seconds/(DT*SKIP))):
            mj.mj_forward(m,d)
            q,dq = d.qpos[self.q],d.qvel[self.v]
            down = -d.xmat[1].reshape(3,3)[2]
            cmd = speed*min(1.,d.time/2)
            phase = 2*np.pi*k*DT*SKIP/.6
            clock = [np.sin(phase),np.cos(phase)] if abs(cmd)>=.1 else [0.,0.]
            obs = np.r_[d.qvel[3:6],down,[cmd,0.,0.],clock,q-self.home,dq,last].astype(np.float32)
            if mode == "expert":
                last = self.net.run(None,{"obs":obs[None]})[0][0]
            elif mode == "student":
                last = actor(obs)
            if collect is not None:
                collect.append((obs,last.copy()))
            queue.append(last)
            applied = queue.pop(0)
            target = self.home + applied*self.scale
            tau = self.kp*(target-q)-self.kd*dq
            if mode == "free":
                tau.fill(0)
            d.ctrl[self.u] = tau
            d.xfrc_applied[1,1] = push if 150<=k<155 else 0
            mj.mj_forward(m,d)
            if observe is not None:
                observe(k, m, d)
            loads = [0.,0.]
            centers = np.zeros((2,3))
            for j,contact in enumerate(d.contact):
                a,b = m.geom_bodyid[contact.geom]
                if 0 not in (a,b) or a+b not in self.feet:
                    continue
                force = np.zeros(6)
                mj.mj_contactForce(m,d,j,force)
                side = self.feet.index(a+b)
                loads[side] += force[0]
                centers[side] += force[0]*contact.pos
            centers /= np.maximum(np.array(loads)[:,None],1.e-9)
            frames.append(dict(t=round(d.time,3),root=d.qpos[:7].round(6).tolist(),q=q.round(5).tolist(),
                centers=centers.round(5).tolist(),vx=round(float(d.qvel[0]),4),feet=np.round(loads,1).tolist(),tilt=round(float(np.degrees(np.arccos(np.clip(-down[2],-1,1)))),2),
                obs=obs.astype(float).round(5).tolist(),action=last.astype(float).round(5).tolist(),target=target.round(5).tolist(),
                torque=d.qfrc_actuator[self.v].round(4).tolist(),com=d.subtree_com[1].round(4).tolist()))
            for _ in range(SKIP):
                d.ctrl[self.u] = 0 if mode=="free" else self.kp*(target-d.qpos[self.q])-self.kd*d.qvel[self.v]
                mj.mj_step(m,d)
        return frames
