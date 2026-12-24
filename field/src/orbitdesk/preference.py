"""Pairwise preference objective with a frozen reference, using log probabilities."""
from math import exp, log1p

def log_sigmoid_loss(margin):
    return max(0,-margin)+log1p(exp(-abs(margin)))

def loss(policy,reference,beta=.1):
    if beta<=0:raise ValueError("positive beta required")
    chosen,rejected=policy
    base_c,base_r=reference
    return log_sigmoid_loss(beta*((chosen-rejected)-(base_c-base_r)))

def update(delta,beta=.1,lr=1):
    # Derivative with respect to the log-odds improvement parameter only.
    p=exp(-log_sigmoid_loss(-beta*delta))
    return delta+lr*beta*p

if __name__=="__main__":
    ref=(-4.,-6.)
    for candidate in [ref,(-3.,-7.),(-3.,-3.)]:
        print(candidate,round(loss(candidate,ref),5))
    d=0
    for _ in range(5):d=update(d)
    print("relative gap",round(d,5))