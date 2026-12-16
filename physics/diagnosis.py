"""Regenerate the offline diagnosis exercise with the local policy and MuJoCo."""
import json
from engine import Engine, ROOT, DT, SKIP


def record():
    engine = Engine()
    knee = engine.names.index("left_knee_joint")
    data = {"period": round(DT * SKIP * 1000), "runs": []}
    for delay in range(4):
        frames = engine.rollout(delay=delay, seconds=.4)
        rows = []
        for f in frames:
            requested = engine.home[knee] + f["action"][knee] * engine.scale[knee]
            rows.append([round(float(requested), 4), round(f["target"][knee], 4),
                         round(f["q"][knee], 4)])
        data["runs"].append(rows)
    (ROOT / "diagnosis.json").write_text(json.dumps(data), encoding="utf-8")


if __name__ == "__main__":
    record()
