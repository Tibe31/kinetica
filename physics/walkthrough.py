"""Un passo del maestro lungo1. Dalla radice esegui python -m physics.walkthrough."""
import numpy as np
import onnx

from .engine import Engine, POLICY


def main():
    # Usiamo l'ingresso originale. Il replay JSON arrotonda a cinque decimali.
    robot = Engine()
    samples = []
    frames = robot.rollout(speed=0.45, collect=samples)
    tick = 185  # 185 intervalli da 20 ms
    frame = frames[tick]
    obs, action = samples[tick]
    knee = robot.names.index("left_knee_joint")
    wrist = robot.names.index("right_wrist_roll_joint")
    assert frame["t"] == 3.70 and (knee, wrist) == (3, 23)
    for j in (knee, wrist):
        print(robot.names[j], "q", frame["q"][j], "dq", obs[35+j])
        print("Scarto", obs[11+j], "azione", action[j])
        print("Bersaglio", frame["target"][j], "misura successiva", frames[tick+1]["q"][j])

    # Nomi degli strati e costanti del modello lungo1 esportato in ONNX.
    graph = onnx.load(POLICY).graph
    params = {p.name: onnx.numpy_helper.to_array(p) for p in graph.initializer}
    mean = params["obs_normalizer._mean"][0]
    scale = params["onnx::Div_24"][0]
    x = (obs - mean) / scale
    print("Ingresso 14", obs[14], "media", mean[14], "divisore", scale[14])
    print("Valore normalizzato", x[14], "peso verso H0", params["mlp.0.weight"][0, 14])

    # Tre strati. Ogni riga della matrice contiene i pesi di un neurone.
    for layer in ("mlp.0", "mlp.2", "mlp.4"):
        z = params[layer + ".weight"] @ x + params[layer + ".bias"]
        x = np.where(z > 0, z, np.expm1(z))  # ELU
        print(len(x), "neuroni. Primo valore prima e dopo ELU", z[0], x[0])

    # Una riga per giunto. Controlliamo tutte le azioni rispetto a ONNX Runtime.
    weights = params["mlp.6.weight"]
    bias = params["mlp.6.bias"]
    reconstructed = weights @ x + bias
    np.testing.assert_allclose(reconstructed, action, atol=1e-5, rtol=1e-5)
    contributions = weights[knee] * x
    print("Neurone 35", x[35], "peso", weights[knee, 35])
    print("Contributo", contributions[35], "somma", contributions.sum(), "bias", bias[knee])
    for fraction in (1, 0):
        proposal = reconstructed[knee] + (fraction - 1) * contributions[35]
        target = robot.home[knee] + robot.scale[knee] * proposal
        print("Peso mantenuto", fraction * 100, "%, bersaglio", target, "rad")


if __name__ == "__main__":
    main()
