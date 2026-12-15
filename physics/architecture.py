"""Genera i quattro confronti offline con python -m physics.architecture."""
import json
import numpy as np
from .engine import Engine, ROOT

TICK = 185  # 3,70 s
COMMANDS = [[.45, 0, 0], [-.45, 0, 0], [0, .25, 0], [0, 0, .5]]


def run(robot, command):
    history = []

    def actor(obs):
        # La storia è identica fino alla decisione che vogliamo studiare.
        x = obs.copy()
        if len(history) == TICK:
            x[6:9] = command
        history.append(x)
        return robot.net.run(None, {"obs": x[None]})[0][0]

    # Il ramo student di Engine accetta un attore esterno.
    # Qui l'attore esegue sempre il maestro ONNX.
    frames = robot.rollout(mode="student", actor=actor, seconds=3.74)
    before, after = frames[TICK:TICK + 2]
    return history[TICK], dict(cmd=command, action=before["action"],
                               target=before["target"], torque=before["torque"],
                               next=after["q"])


def main():
    robot = Engine()
    base = robot.rollout(seconds=3.74)
    f = base[TICK]
    trials = [run(robot, cmd) for cmd in COMMANDS]
    for x, trial in trials:
        np.testing.assert_array_equal(x[:6], trials[0][0][:6])
        np.testing.assert_array_equal(x[9:], trials[0][0][9:])
        np.testing.assert_allclose(x[6:9], trial["cmd"])
    assert trials[0][1]["next"] == base[TICK+1]["q"]
    data = dict(names=robot.names, q=f["q"], dq=f["obs"][35:59],
                home=robot.home.tolist(), scale=robot.scale.tolist(),
                phase=f["obs"][9:11], trials=[trial for _, trial in trials])
    (ROOT / "architecture.json").write_text(json.dumps(data, indent=2)+"\n", encoding="utf-8")


if __name__ == "__main__":
    main()
