SLIDE 1

We want to train a policy that is robust, that keeps the cost low across many **conditions**, which is a plant together with a random start. For example in CartPole we want a policy that works for different pole lengths and start angles. We call a condition accepted when its cost ends below a threshold, and coverage is the share of conditions accepted. Here it is the "area" of the pink region.

We know that training lowers the average cost of sampled conditions, and the standard choice is uniform sampling, where every condition is equally likely. Can we do better? Our intuition is to sample conditions near the acceptance boundary, the frontier, which are neither too easy nor too difficult. Is that intuition right?

SLIDE 2

Our main result is about the gradient of **coverage**, which is our real measure of robustness.

It turns out that by reweighting conditions, we can construct a perfect sampling that gives the exact gradient of coverage. The thing is that we are not reweighting indivudal conditions, instead we reweight the plant-direction pairs, which contains multiple conditions, showed in this graph as black rays. The rationale is, the cost of all starts in the same direction with different radius, are just a scalar multiple of each other, so their gradient directions are the same, and what we care ultimately is how we can reweight these gradient directions to construct the gradient of the coverage.

Here we reweight each plant-direction pair, the ray, using a funtion of its "acceptance rate", which is, in this direction, under the gaussian sampling, how much of the condition's cost meet the threshold. The function is showed here, and you can see the weight for different directions on this black pattern. It has a maximum at 86% acceptance rate, and it assigns less weight to those almost always accepted or almost never. Essentially, by targetting those directions with more conditions nearby the acceptance boundary, we can have a better, exact gradient for increasing coverage.

Furthermore, We also have an explicit step size bound. This reweighted targeted sampling beats uniform sampling under this step size.

SLIDE 3

How do we get there? Three steps. First, look at one ray. Only the start radius changes along it, so the ray's acceptance rate is the Rayleigh CDF at the boundary, and coverage is the average of these rates.

Second, differentiate. The derivative of the CDF is the density of starts at the boundary, and it gives the weight. So the coverage gradient sums the same cost gradients as training, with new weights. With equal weights the largest costs steer, and here coverage drops.

Third, each cost is exactly quadratic in the step, so Taylor's theorem bounds the error and gives the guaranteed step size.

SLIDE 4

In the above one-step model we prove that the targeted step gains more coverage than the uniform step below a guaranteed step size, although that bound is rather conservative. With a multi-step cost we cannot guarantee this at the step size we use, but in simulation targeted training has a statistical advantage. In the families we tried, targeted gains more frequently. We also tested CartPole with PPO using a boundary targeting curriculum. We have no theory yet, but empirically it improved robustness and forgot less. Uniform sampling also grew coverage but forget more.

SLIDE 5

Finally for takeaways, first, as coverage moves only at the acceptance boundary. Reweighting plant and direction pairs by their acceptance rate gives the exact coverage gradient under our Gaussian assumption. 

Second, uniform sampling is not neutral: the largest costs steer its step, and it can lower coverage even when every plant is improved. 

Next we will expand the theory to multi-step costs and continuous plant families.

We would also connect our earlier Lyapunov certificates, which bound how far a step may go, with the targeted-step guarantee. Also in deep RL, we would compare different learners and tweak the curriculum details.