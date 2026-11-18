# Narrative regression checking

Use these questions twice. For the final report, read the abstract and first page on their own, then check each definition where a reader first needs it. For the slides, pause after the opening and again at the two-plant example. Try answering aloud using only what the audience has seen or heard so far. If an answer depends on a later equation or a backup slide, move the explanation forward. [Professor’s midterm report feedback](2026-11-11-post-midterm-todo.md#midterm-report-feedback)

### 1. After the opening, what would a reader say we are trying to prove?

Can they describe **one update** to a shared controller for a finite family of known linear plants? Start with a gain and a verified quadratic Lyapunov certificate. The step-size condition preserves a positive decrease margin on the specified plants. A nonzero step accepted by the line search also lowers the current weighted training cost. The training weights are held fixed during that comparison and can change next round. This explains the scope if someone asks about convergence of gradient descent.

Can they also identify the coverage question? We want to predict when the evaluation mass that moves below or onto the cost threshold exceeds the mass that moves above it. Label the result according to its status at submission. A lower bound on the change in coverage can be negative even when measured coverage grows. [Proposal, stages 2 and 3](../Evaluation_Guided_Domain_Randomization/proposal.tex) · [Coverage bound and open question](2026-11-11-t2-t3-coverage-bound-and-targeting.md)

### 2. Why do we need a uniform bound, and over which certificates?

Before showing the proof, explain that we use the same trajectories to choose a matrix $P$ and measure its loss. A guarantee that holds for every candidate therefore covers the one we pick. For the experiment’s fixed grid of 874 matrices, apply Hoeffding’s inequality to the bounded loss on independent trajectories and take a union bound over the grid. If claiming the result for the full continuous matrix class, explain the extra step in one sentence: a finite $\varepsilon$-net gives each matrix a nearby representative, and Lipschitz continuity bounds the change in loss between them.

Can a reader say what this buys? It bounds violation risk on fresh trajectories of the frozen controller under the certificate-sampling distribution. The all-state stability guarantee comes from a separate matrix check on each known plant. [Midterm, solution approach](../Evaluation_Guided_Domain_Randomization/midterm_report.tex)

### 3. What exactly gets retained?

At first use, name the plants whose stability the update must preserve. For example, “We require both plants to remain stable after the update.” The general notation $\Theta_{\rm ret}$ denotes this nonempty subset of plants, chosen before evaluation. The starting certificate must verify on every plant in it. Can a listener explain how a retained plant can still incur excessive cost from a particular initial state?

### 4. Where is the “acceptance boundary,” and what crosses it?

Introduce one condition $z=(\theta,x_0)$ and its finite-horizon cost $J_{H,K}(z)$. The condition meets the performance requirement when $J_{H,K}(z)\le h$. On a grid, describe the training rule directly: give extra weight to conditions within $w$ of the threshold on either side. A grid point need never land exactly on $h$. Reserve “the line search accepts a step” for the decision about the controller update.

**Test the explanation with two plants.** Initially both conditions cost 1.25, exactly the threshold. After a step with hand-set training weights, the costs are about 1.496 and 1.094. Ask which plants remain stable (both), which conditions still meet the threshold (one of two), and what happened to the weighted training cost (it fell). Equal evaluation weights give a coverage drop from 1 to ½. If using this example on a slide, label the weights: boundary targeting itself gives a zero step here because the two gradients cancel. [Worked example with costs, weights, and stability margins](2026-11-04-safe-descent-coverage-example.md)
