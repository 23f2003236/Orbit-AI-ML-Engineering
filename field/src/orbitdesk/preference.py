"""Pairwise preference objective with a frozen reference, using log probabilities."""
from math import exp, log1p

def log_sigmoid_loss(margin):
    # Numerically stable computation of -log(sigmoid(margin)) = softplus(-margin).
    return max(0,-margin)+log1p(exp(-abs(margin)))

def loss(policy,reference,beta=.1):
    # Validate inverse temperature beta before scaling the log-odds preference gap.
    if beta<=0:raise ValueError("positive beta required")
    chosen,rejected=policy
    base_c,base_r=reference
    # Compute DPO loss from how much the policy widens the chosen-vs-rejected gap over reference.
    return log_sigmoid_loss(beta*((chosen-rejected)-(base_c-base_r)))

def update(delta,beta=.1,lr=1):
    # Derivative with respect to the log-odds improvement parameter only.
    # Weight the gradient step by sigmoid(-beta * delta), which shrinks as the gap grows.
    p=exp(-log_sigmoid_loss(-beta*delta))
    return delta+lr*beta*p

if __name__=="__main__":
    # Compare losses for reference, improved gap, and collapsed gap candidates.
    ref=(-4.,-6.)
    for candidate in [ref,(-3.,-7.),(-3.,-3.)]:
        print(candidate,round(loss(candidate,ref),5))
    # Simulate five gradient ascent steps on the relative log-odds gap starting from zero.
    d=0
    for _ in range(5):d=update(d)
    print("relative gap",round(d,5))