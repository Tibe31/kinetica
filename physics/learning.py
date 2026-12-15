"""Reproduce the course comparisons with the local ONNX model, without saving weights."""
import json
import numpy as np
from .engine import Engine, ROOT
from .train import encoder, train


def sequence(engine):
    ticks = iter(range(101))

    def action(_obs):
        k = next(ticks)
        wave = np.sin(2*np.pi*k/35)*min(k/15, 1)
        offsets = np.zeros(24)
        for side, sign in (("left", 1), ("right", -1)):
            offsets[engine.names.index(side+"_hip_pitch_joint")] = sign*.18*wave
            offsets[engine.names.index(side+"_knee_joint")] = max(0, -sign*.32*wave)
        return offsets/engine.scale
    return action


def main():
    e = Engine()
    encode = encoder()
    data = dict(names=[n.removesuffix("_joint") for n in e.names], reports={})

    def record(key, mode, actor=None, push=0):
        frames = e.rollout(mode=mode, actor=actor, seconds=5.02 if push or key.endswith("baseline") else 2.02, push=push)
        data[key] = [dict(t=f["t"], base=f["root"], q=f["q"], torque=f["torque"][3],
                          feet=f["feet"], centers=f["centers"], target=f["target"][3])
                     for f in frames[-101:]]
        print(key, data[key][-1]["base"][:3])

    record("free", "free")
    record("pose", "pose")
    record("clock", "student", sequence(e))
    record("teacher", "expert")
    record("teacherbaseline", "expert")
    record("push", "expert", push=65)
    for count in (1, 3):
        w, report = train(e, encode, count=count)
        key = f"bc{count}"
        data["reports"][key] = report
        record(key, "student", lambda obs: encode(obs) @ w)
        record(key+"baseline", "student", lambda obs: encode(obs) @ w)
        record(key+"push", "student", lambda obs: encode(obs) @ w, push=65)
    (ROOT / "learning-traces.json").write_text(json.dumps(data, separators=(",", ":"), allow_nan=False)+"\n")


if __name__ == "__main__":
    main()
