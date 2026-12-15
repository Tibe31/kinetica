"""Regenerate the two embedded MuJoCo segments. No training or hardware."""
import json
from .engine import Engine, ROOT

def main():
    e = Engine()
    traces = []
    for delay in (0, 2):
        frames = e.rollout(speed=.45, delay=delay)
        segment = []
        for i in range(150, 251):
            f = frames[i]
            segment.append(dict(t=f["t"], base=f["root"], q=f["q"],
                                feet=f["feet"], vx=f["vx"], centers=f["centers"],
                                dq=f["obs"][35:59], action=f["action"], target=f["target"],
                                torque=f["torque"], applied=frames[i-delay]["action"]))
        traces.append(segment)
        print(delay, segment[35]["q"][3], segment[35]["target"][3], segment[35]["feet"])
    data = dict(names=e.names, kp=e.kp.tolist(), kd=e.kd.tolist(), traces=traces)
    (ROOT / "lesson-traces.json").write_text(json.dumps(data, separators=(",",":"))+"\n")

if __name__ == "__main__":
    main()
