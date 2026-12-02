Some general comments:

Too many words! Very common in early drafts. I recommend looking at each slide, and writing down a 1-2 sentence idea for that slide, and then remove any words on the slide that do not clearly and immediately contribute to that idea
Please remove any AI-written text and redraft in your own voice. This is very valuable both in terms of explainability, and in clarity to the audience. 


Specific Feedback:

Slide 0 / 1: We should not use the term practice. Technical precision here is fine. E.g., “How should we domain randomize for robust control?”
Slide 1: Lower-left plot is unclear this early. Let’s replace with a literal image of CartPole, to match the lower RHS figure. 
Slide 1: Emphasize context as counterfactual: e.g., “standard method is uniform or Gaussian sampling;” can we do better?
Slide 1: Lower RHS box — title can be simpler: “Intuition”
Slide 1 into Slide 2 — Important to emphasize two ideas here (in words): 
Better robustness with less data
Monotonic improvement (don’t forget some conditions to improve on others)

Slide 2: Too much text and too technical. You already have a good visual for the base domain randomization problem on Slide 1, so no need for all of the notation in the top LHS of Slide 2. As examples:
the p_z comment is interesting (lower LHS), but posed in a confusing way. We should motivate the weighting as a curriculum (which is there, in parts), targeting the imperfect but doable tasks at ~75-90% success. To emphasize: explaining theoretically why a common RL practice is effective is a super interesting thing to note!
Theorem is nice, but busy, with a lot of colors. 
Example is confusing things, because the systems are not both stabilized. Let’s choose systems less far apart, so that we can stablize them both while still showing the gradient divergence on Slide 3

Slide 3:
“Tipping” isn’t technical. Let’s be precise about this. We are upweighting conditions closer to the current frontier
The two comments at the bottom (left and right) are not clear. Rewrite and remove text where possible. Can use these boxes as cues rather than sentences. E.g., (Lower Left) “Why is reweighting sufficient?” and (Lower Right) “Connection to PPO?” or something similar

Slide 4: 
Unclear what the figure for (1) means. 
Median of what? 
What is the y-axis? 
What does “winning” mean?

Regarding (2), less is more — what is the idea?
What is “ordering”?
What do numbers mean? 
etc 

Regarding (3), keep the story super simple! 
We don’t have theory yet, but
We empirically observe improved robustness with less forgetting! 


Slide 5 
Takeaway (3) is not really a takeaway for the audience. 
Re: Next Steps
Don’t mention AI agents unless Nik has explicitly advocated trying them out in the class. Otherwise, say that you have been looking into / brainstorming / etc. Further, don’t say that it’s hard for X, Y, and Z reasons. Emphasize instead things which pass through or insights which might extend. The audience already understands that there will be additional challenges (otherwise you would have included it in this talk! :slightly_smiling_face:)
Second next step — Multistep Lyapunov gives additional flexibility for understanding these systems — is a nice idea, but kind of in between a next step and a takeaway. what is the next step?