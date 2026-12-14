"""Reproduce the example in lesson 5 in memory, without replacing student.npz."""
from .train import Engine, encoder, train
import numpy as np


def main():
    engine = Engine()
    encode = encoder()
    samples = []
    teacher = engine.rollout(.45, collect=samples)
    index = 185
    knee = engine.names.index("left_knee_joint")
    observation, action = samples[index]
    print("Time", teacher[index]["t"], "s")
    print("Knee now and 20 ms later (degrees)",
          np.degrees([f["q"][knee] for f in teacher[index:index + 2]]))

    def show(label, value, frames):
        angle = engine.home[knee] + engine.scale[knee] * value
        print(label, "action", value, "target degrees", np.degrees(angle),
              "x at last sample", frames[-1]["root"][0])

    show("Teacher", action[knee], teacher)
    for count, penalty in [(1, .001), (3, .001), (3, 10)]:
        weights, _ = train(engine, encode, count, penalty)

        def predict(obs):
            return encode(obs) @ weights

        trial = engine.rollout(.45, mode="student", actor=predict)
        show(f"Student {count} demos, lambda {penalty}", predict(observation)[knee], trial)


if __name__ == "__main__":
    main()
