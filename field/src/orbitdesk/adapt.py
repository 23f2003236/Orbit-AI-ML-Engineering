"""Small CPU experiment. Fit a tiny encoder from scratch, freeze it and adapt its output."""
import torch
from torch import nn
from torch.nn.functional import cross_entropy
from pathlib import Path
from tempfile import TemporaryDirectory

torch.manual_seed(19)
torch.set_num_threads(1)
base=[("return item",0),("return parcel",0),("send back",0),("ship item",1),
      ("ship parcel",1),("deliver box",1),("change password",2),("reset password",2),("recover login",2)]
train=[("send back",0),("return box",0),("change password",2),("recover login",2),
       ("ship box",1),("deliver parcel",1),("reset parcel",1),("reset item",1)]
held=[("reset box",1),("reset parcel now",1),("return item now",0),
      ("change login",2),("recover password",2),("deliver item",1)]
vocab={w:i+1 for i,w in enumerate(sorted({w for x,y in base+train for w in x.split()}))}
def batch(data):
    ids=[[vocab.get(w,0) for w in text.split()] for text,_ in data]
    return torch.tensor([row+[0]*(3-len(row)) for row in ids]),torch.tensor([y for x,y in data])

class Small(nn.Module):
    def __init__(self):
        super().__init__()
        self.emb=nn.Embedding(len(vocab)+1,16,padding_idx=0)
        self.block=nn.TransformerEncoderLayer(16,2,32,dropout=0,batch_first=True)
        self.head=nn.Linear(16,3)
    def encode(self,x):
        mask=x.eq(0)
        hidden=self.block(self.emb(x),src_key_padding_mask=mask)
        return (hidden*(~mask).unsqueeze(-1)).sum(1)/(~mask).sum(1,keepdim=True)
    def forward(self,x):return self.head(self.encode(x))

def fit(net,x,y,steps):
    opt=torch.optim.AdamW(net.parameters(),lr=.02)
    for _ in range(steps):
        opt.zero_grad()
        loss=cross_entropy(net(x),y)
        loss.backward()
        opt.step()
    return round(loss.item(),4)
model=Small()
print("pretrain loss",fit(model,*batch(base),80))
model.eval().requires_grad_(False)
# Learn a rank-two update to an existing weight matrix. Keep the base unchanged.
class Adapter(nn.Module):
    def __init__(self):
        super().__init__()
        self.down=nn.Linear(16,2,bias=False)
        self.up=nn.Linear(2,3,bias=False)
        nn.init.zeros_(self.up.weight)
    def forward(self,h):
        return model.head(h)+self.up(self.down(h))
x,y=batch(train)
delta=Adapter()
print("adapter loss",fit(delta,model.encode(x),y,60))
with TemporaryDirectory() as tmp:
    path=Path(tmp)/"head.pt"
    torch.save(delta.state_dict(),path)
    restored=Adapter()
    restored.load_state_dict(torch.load(path,weights_only=True))
    test,gold=batch(held)
    h=model.encode(test)
    assert torch.allclose(delta(h),restored(h))
    template=[(t.replace("reset","ship"),y) for t,y in held]
    neighbors=model.encode(x)
    normalize=nn.functional.normalize
    nearest=y[(normalize(h)@normalize(neighbors).T).argmax(1)]
    for name,output in [("frozen",model.head(h).argmax(1)),
                        ("explicit rewrite",model(batch(template)[0]).argmax(1)),
                        ("example retrieval",nearest),("rank two",restored(h).argmax(1))]:
        print(name,output.tolist(),int((output==gold).sum()),"/",len(gold))
    print("sentinel for forgetting",model(batch([("reset password",2)])[0]).argmax(1).item(),
          restored(model.encode(batch([("reset password",2)])[0])).argmax(1).item())