import json
import unittest
import numpy as np
from .engine import ROOT, POLICY
from .engineering import generate, controller, elbow_model, heading


class EngineeringTests(unittest.TestCase):
    def test_heading_wrap(self):
        yaw = np.deg2rad(np.linspace(170, 190, 101))
        rate, comp, ekf = [heading(yaw, method) for method in ('rate', 'complementary', 'ekf')]
        self.assertAlmostEqual(rate[-1, 1] - 190, 30, delta=1)
        self.assertLess(abs(comp[-1, 1] - 190), 5)
        self.assertAlmostEqual(ekf[-1, 2], 15, delta=2)
        self.assertLess(np.abs(np.diff(ekf[:, 1])).max(), 5)

    def test_preview(self):
        arm = elbow_model()
        lqr, mpc, preview = [np.array(controller(arm, mode)['rows'])
                             for mode in ('lqr', 'mpc', 'preview')]
        for run in (lqr, mpc, preview):
            self.assertLessEqual(np.abs(run[:, 3]).max(), .7)
            self.assertAlmostEqual(run[-1, 1], 1.15, places=4)
        self.assertLess(mpc[:, 1].max(), lqr[:, 1].max())
        self.assertAlmostEqual(mpc[40, 1], .35)
        self.assertGreater(preview[40, 1], .7)

    @unittest.skipUnless(POLICY.exists(), 'Requires local lungo1')
    def test_reference(self):
        saved = json.loads((ROOT / 'engineering-traces.json').read_text())
        actual = generate()
        for key in ('heading', 'walk'):
            np.testing.assert_allclose(actual[key], saved[key], atol=1e-4)
        for key in ('control', 'whole'):
            for ref, run in zip(saved[key], actual[key], strict=True):
                if key == 'control':
                    np.testing.assert_allclose(ref['rows'], run['rows'], atol=1e-5)
                else:
                    for p, q in zip(ref, run, strict=True):
                        for field in p:
                            np.testing.assert_allclose(p[field], q[field], atol=1e-6)
        walk = np.array(actual['walk'])
        self.assertAlmostEqual(walk[35, 4], (walk[36, 1]-walk[34, 1])/.04, delta=.01)
        self.assertLess(walk[35, 13], 0)
        self.assertGreater(walk[35, 14], 0)
        free, locked = actual['whole']
        self.assertGreater(free[-1]['metrics'][1], .08)
        self.assertLess(locked[-1]['metrics'][1], .0001)
        self.assertAlmostEqual(locked[-1]['metrics'][0], .1, places=5)
