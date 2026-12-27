"""CPU training exercise. Run --smoke before --fashion. Smoke numbers are synthetic."""
import argparse
import copy
import io


def experiment(smoke, seed, final=False):
    import torch
    from torch import nn
    from torch.utils.data import DataLoader, TensorDataset, random_split

    torch.set_num_threads(2)
    torch.manual_seed(seed)
    if smoke:
        print("Synthetic wiring test only")
        dataset = TensorDataset(torch.randn(80,1,28,28),torch.arange(80)%10)
        sizes = [64,16]
    else:
        from torchvision.datasets import FashionMNIST
        from torchvision.transforms import Compose, Normalize, ToTensor
        transform = Compose([ToTensor(), Normalize((.5,),(.5,))])
        dataset = FashionMNIST("data", train=True, transform=transform, download=True)
        sizes = [54000,6000]
    train, valid = random_split(dataset,sizes,generator=torch.Generator().manual_seed(42))

    def evaluate(model, data):
        model.eval()
        matrix = torch.zeros((10,10),dtype=torch.long)
        with torch.inference_mode():
            for x,y in DataLoader(data,batch_size=256):
                pred = model(x).argmax(1)
                matrix += torch.bincount(y*10+pred,minlength=100).reshape(10,10)
        return matrix

    models = {
        "linear":nn.Sequential(nn.Flatten(),nn.Linear(784,10)),
        "cnn":nn.Sequential(nn.Conv2d(1,8,3,padding=1),nn.ReLU(),nn.MaxPool2d(2),
                            nn.Conv2d(8,16,3,padding=1),nn.ReLU(),nn.MaxPool2d(2),
                            nn.Flatten(),nn.Linear(784,10))}
    best = -1
    for name,model in models.items():
        batches = DataLoader(train,batch_size=128,shuffle=True,generator=torch.Generator().manual_seed(seed))
        opt = torch.optim.Adam(model.parameters(),lr=.002)
        for epoch in range(1 if smoke else 3):
            model.train()
            total = 0
            for x,y in batches:
                opt.zero_grad()
                loss = nn.functional.cross_entropy(model(x),y)
                loss.backward()
                opt.step()
                total += float(loss.detach())*len(y)
            matrix = evaluate(model,valid)
            hits = int(matrix.diag().sum())
            print(name,epoch+1,"train loss",round(total/len(train),4),"validation",hits,len(valid))
            if hits > best:
                best, chosen, weights = hits, name, copy.deepcopy(model.state_dict())
    winner = models[chosen].eval()
    winner.load_state_dict(weights)
    sample = valid[0][0].unsqueeze(0)
    buf = io.BytesIO()
    torch.save(weights,buf)
    buf.seek(0)
    clone = copy.deepcopy(winner)
    clone.load_state_dict(torch.load(buf,weights_only=True))
    torch.testing.assert_close(winner(sample),clone(sample))
    print("Reload parity passed", chosen)
    if final:
        test = FashionMNIST("data",train=False,transform=transform,download=True)
        print("Test confusion matrix, true labels by row", evaluate(clone,test))
        with open(f"fashion-{chosen}-{seed}.pt","xb") as out:
            torch.save(dict(model=chosen,weights=weights,seed=seed),out)


if __name__ == "__main__":
    p = argparse.ArgumentParser()
    group = p.add_mutually_exclusive_group(required=True)
    group.add_argument("--smoke",action="store_true")
    group.add_argument("--fashion",action="store_true")
    p.add_argument("--final",action="store_true")
    p.add_argument("--seed",type=int,default=7)
    args = p.parse_args()
    if args.smoke and args.final:
        p.error("--final requires --fashion")
    experiment(args.smoke,args.seed,args.final)
