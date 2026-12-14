"""Behavioral cloning with the frozen feature extractor of lungo1."""
import numpy as np
import onnx
import onnxruntime as ort
from .engine import POLICY, Engine

def encoder():
    graph = onnx.load(POLICY)
    last = graph.graph.node.pop()
    assert last.op_type == "Gemm" and last.output[0] == "actions"
    output = graph.graph.output[0]
    output.name = last.input[0]
    output.type.tensor_type.shape.dim[1].dim_value = 128
    for tensor in list(graph.graph.initializer):
        if tensor.name in last.input[1:]:
            graph.graph.initializer.remove(tensor)
    opt = ort.SessionOptions()
    opt.intra_op_num_threads = 1
    net = ort.InferenceSession(graph.SerializeToString(), opt, providers=["CPUExecutionProvider"])
    def encode(obs):
        return np.append(net.run(None,{"obs":obs[None]})[0][0],1.)
    return encode

def train(engine,encode,count=3,regularizer=.001):
    demos = []
    for speed in [.25,.65,.0,.85,.35][:count]:
        engine.rollout(speed,collect=demos,seconds=4)
    X = np.stack([encode(o) for o,a in demos])
    Y = np.stack([a for o,a in demos])
    # Start with no output layer. Solve ridge regression on (features, expert actions).
    weights = np.linalg.solve(X.T@X + regularizer*np.eye(X.shape[1]), X.T@Y)
    test = []
    engine.rollout(.45,collect=test,seconds=4)
    truth = np.stack([a for o,a in test])
    pred = np.stack([encode(o)@weights for o,a in test])
    return weights, dict(samples=len(X),before=float(np.mean(truth**2)),after=float(np.mean((pred-truth)**2)),
                         train=float(np.mean((X@weights-Y)**2)))

if __name__ == "__main__":
    e = Engine()
    enc = encoder()
    w,report = train(e,enc)
    print(report)
    for mode in ("free","pose","expert","student"):
        f=e.rollout(mode=mode,actor=lambda obs:enc(obs)@w)
        print(mode, f[-1]["root"][:3],max(r["tilt"] for r in f))
