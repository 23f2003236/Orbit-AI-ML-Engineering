"""Memory arithmetic first. Add --run for an optional local PyTorch experiment."""
import sys
def bytes_needed(weights,bits,layers,kv_heads,width,context,users):
    # Estimate packed weight bytes (rounding bits up to whole bytes) and fp16 K+V cache bytes.
    raw=(weights*bits+7)//8
    kv=2*layers*kv_heads*width*2*context*users
    # Convert both totals from bytes to gibibytes (GiB).
    return round(raw/2**30,2),round(kv/2**30,2)
if __name__=="__main__":
    # Print static GiB footprints for an 8B 4-bit model across 1, 4, and 16 concurrent users.
    for n in [1,4,16]:print(n,bytes_needed(8_000_000_000,4,32,8,128,4096,n))
    if "--run" in sys.argv:
        # Optionally run a small symmetric int8 quantization-error and matmul timing check.
        import torch,time
        device="cuda" if torch.cuda.is_available() else "cpu"
        torch.manual_seed(7)
        x=torch.randn(512,512,device=device)
        # Quantize `x` to [-127, 127] int8 codes and dequantize back to float to measure error.
        scale=x.abs().max()/127
        codes=(x/scale).round().clamp(-127,127).to(torch.int8)
        y=codes.float()*scale
        print("device",device,"max weight error",(x-y).abs().max().item())
        # Warm up and time 20 square matmuls for both original and dequantized tensors.
        for m in (x,y):
            for _ in range(3):m@m
            if device=="cuda":torch.cuda.synchronize()
            start=time.perf_counter()
            for _ in range(20):m@m
            if device=="cuda":torch.cuda.synchronize()
            print("float matmul ms",1000*(time.perf_counter()-start)/20)