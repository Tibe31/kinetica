import unittest
import json
from .engine import Engine, POLICY, ROOT
from .train import encoder,train

@unittest.skipUnless(POLICY.exists(),"Servono i pesi locali lungo1")
class PhysicalTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.e=Engine()

    def test_free_base(self):
        zero=self.e.rollout(mode="free",gravity=0)
        self.assertAlmostEqual(zero[-1]["root"][2],zero[0]["root"][2],places=4)
        free=self.e.rollout(mode="free")
        self.assertLess(free[-1]["root"][2],.4)

    def test_actor(self):
        frames=self.e.rollout()
        self.assertEqual(len(frames),300)
        self.assertEqual(len(frames[0]["obs"]),83)
        self.assertEqual(len(frames[0]["action"]),24)
        self.assertGreater(frames[-1]["root"][0],1)
        self.assertGreater(min(r["root"][2] for r in frames),.6)
        for side in range(2):
            self.assertTrue(any(f["feet"][side]>100 and f["feet"][1-side]<1 for f in frames[100:]))
        json.dumps(frames,allow_nan=False)

    def test_delay(self):
        frames=self.e.rollout(delay=2,seconds=.1)
        j=3
        self.assertAlmostEqual(frames[2]["target"][j],self.e.home[j]+self.e.scale[j]*frames[0]["action"][j],places=4)
        self.assertAlmostEqual(frames[0]["target"][j],self.e.home[j])

    def test_module_traces(self):
        lesson = json.loads((ROOT / "lesson-traces.json").read_text())
        self.assertEqual(lesson["names"], self.e.names)
        self.assertEqual(len(lesson["traces"]), 2)
        for delay, trace in zip((0, 2), lesson["traces"]):
            self.assertEqual(len(trace), 101)
            frames = self.e.rollout(delay=delay)
            for i, sample in enumerate(trace, 150):
                source = frames[i]
                self.assertEqual(sample["t"], source["t"])
                for key in ("q", "target", "action", "torque", "feet"):
                    self.assertEqual(len(sample[key]), len(source[key]))
                    for a, b in zip(sample[key], source[key]):
                        self.assertAlmostEqual(a, b, delta=0.11 if key=="feet" else 0.0002)
                for j, action in enumerate(sample["applied"]):
                    self.assertAlmostEqual(action, frames[i-delay]["action"][j], places=4)
                    self.assertAlmostEqual(sample["target"][j],
                        self.e.home[j]+action*self.e.scale[j], places=4)

    def test_learning(self):
        data = json.loads((ROOT / "learning-traces.json").read_text())
        for key in ("free", "pose", "clock", "teacher", "bc1", "bc3"):
            trace = data[key]
            self.assertEqual(len(trace), 101)
            self.assertEqual(trace[0]["q"], data["teacher"][0]["q"])
            self.assertEqual(trace[0]["base"], data["teacher"][0]["base"])
            self.assertEqual(trace[-1]["base"][2] < .4, key in ("free", "pose", "clock"))
        for key in ("teacher", "bc1", "bc3"):
            base = data[key + "baseline"]
            pushed = data["push" if key == "teacher" else key + "push"]
            self.assertEqual(base[0]["base"], pushed[0]["base"])
            self.assertEqual(base[0]["t"], 3)
            self.assertEqual(pushed[-1]["t"], 5)
            self.assertGreater(pushed[5]["base"][1], base[5]["base"][1])
        self.assertLess(data["reports"]["bc3"]["after"], data["reports"]["bc1"]["after"])

    def test_imitation(self):
        enc=encoder()
        w,report=train(self.e,enc)
        self.assertEqual(w.shape,(129,24))
        self.assertLess(report["after"],report["before"])
        f=self.e.rollout(mode="student",actor=lambda obs:enc(obs)@w)
        self.assertGreater(f[-1]["root"][0],1)
        self.assertGreater(min(r["root"][2] for r in f),.6)
