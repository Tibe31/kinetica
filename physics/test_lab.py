import unittest
import json
from .engine import Engine, POLICY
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

    def test_imitation(self):
        enc=encoder()
        w,report=train(self.e,enc)
        self.assertEqual(w.shape,(129,24))
        self.assertLess(report["after"],report["before"])
        f=self.e.rollout(mode="student",actor=lambda obs:enc(obs)@w)
        self.assertGreater(f[-1]["root"][0],1)
        self.assertGreater(min(r["root"][2] for r in f),.6)
