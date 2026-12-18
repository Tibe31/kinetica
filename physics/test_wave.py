"""Integration checks with the local policy and the same HTTP handler as the app."""
import json
import threading
import unittest
from http.client import HTTPConnection

from . import server
from .engine import POLICY, ROOT


class WaveTests(unittest.TestCase):
    def test_recordings(self):
        runs = json.loads((ROOT / "wave-traces.json").read_text())
        for name, run in runs.items():
            self.assertEqual(len(run["frames"]), 326)
            self.assertEqual(run["fall"] is not None, name in ("B", "C", "mix"))
            for k, frame in enumerate(run["frames"]):
                self.assertEqual(len(frame), 88)
                if k:
                    self.assertEqual(frame[62:67], run["frames"][k-1][67:72])
                if name in ("D", "E"):
                    self.assertEqual(frame[52:62], [0]*10)
                if name in ("delay", "mix") and k >= 2:
                    self.assertEqual(frame[47:52], run["frames"][k-2][42:47])
        for a,b in zip(runs["B"]["frames"][25:256], runs["D"]["frames"][25:256]):
            self.assertEqual(a[42:47], b[42:47])

    @unittest.skipUnless(POLICY.exists(), "Local ONNX required")
    def test_http(self):
        with server.ThreadingHTTPServer(("127.0.0.1", 0), server.Handler) as http:
            thread = threading.Thread(target=http.serve_forever, daemon=True)
            thread.start()
            try:
                def post(args, status):
                    conn = HTTPConnection(*http.server_address, timeout=30)
                    conn.request("POST", "/api/wave", json.dumps(args), {
                        "Host": server.HOST, "Origin": "http://"+server.HOST,
                        "Content-Type": "application/json"})
                    response = conn.getresponse()
                    data = response.read()
                    conn.close()
                    self.assertEqual(response.status, status)
                    return data
                post(dict(load=3), 400)
                run = json.loads(post(dict(case="E", state=1, cmd=2, mass=1.05,
                                           friction=.8, kp=.95, kd=.9, load=.25), 200))
                self.assertEqual(len(run["frames"]), 326)
                self.assertEqual(run["frames"][85][47:52], run["frames"][83][42:47])
            finally:
                http.shutdown()
                thread.join()
