"""PPO-Clip on a kinematic elbow. CPU only, no hardware or R1 policy required."""
import json
from pathlib import Path
import torch
from torch import nn
from torch.distributions import Categorical

torch.manual_seed(7)
torch.set_num_threads(1)
N, T = 128, 20
moves = torch.tensor([-.04, 0., .04])


def network(outputs):
    return nn.Sequential(nn.Linear(1, 16), nn.Tanh(), nn.Linear(16, outputs))


actor, critic = network(3), network(1)
optimizer = torch.optim.Adam([*actor.parameters(), *critic.parameters()], lr=.008)


@torch.no_grad()
def episode(goal, greedy=False):
    q = torch.full_like(goal, .7)
    history = []
    for _ in range(T):
        obs = (goal - q).unsqueeze(1)
        dist = Categorical(logits=actor(obs))
        action = dist.probs.argmax(1) if greedy else dist.sample()
        q = (q + moves[action]).clamp(0, 1.5)
        reward = -(goal - q).square()
        history.append((obs, action, dist.log_prob(action), reward, q, dist.probs))
    return [torch.stack(items) for items in zip(*history)]


def update():
    obs, action, old_log, reward, _, _ = episode(torch.randint(3, 12, (N,)) / 10.)
    # Full episodic returns, no bootstrap beyond the terminal step.
    returns = torch.zeros_like(reward)
    future = 0.
    for t in reversed(range(T)):
        future = reward[t] + .98 * future
        returns[t] = future
    with torch.no_grad():
        advantage = returns - critic(obs).squeeze(-1)
        advantage = (advantage - advantage.mean()) / (advantage.std() + 1e-8)
    for _ in range(4):
        dist = Categorical(logits=actor(obs))
        ratio = (dist.log_prob(action) - old_log).exp()
        surrogate = torch.minimum(ratio * advantage, ratio.clamp(.8, 1.2) * advantage)
        value_loss = (critic(obs).squeeze(-1) - returns).square().mean()
        loss = -surrogate.mean() + .5 * value_loss - .01 * dist.entropy().mean()
        optimizer.zero_grad()
        loss.backward()
        optimizer.step()


if __name__ == "__main__":
    checkpoints = []
    for step in range(41):
        if step:
            update()
        if step in (0, 2, 8, 20, 40):
            goal = torch.tensor([.3, 1.1])
            _, _, _, reward, q, probs = episode(goal, greedy=True)
            print(step, q[-1].tolist(), reward.sum(0).tolist())
            checkpoints.append(dict(step=step, q=q.T.tolist(), probs=probs.transpose(0, 1).tolist(),
                                    weight=actor[0].weight[0, 0].item()))
    path = Path(__file__).resolve().parents[1] / "ppo-traces.json"
    path.write_text(json.dumps(checkpoints, separators=(",", ":")) + "\n")
