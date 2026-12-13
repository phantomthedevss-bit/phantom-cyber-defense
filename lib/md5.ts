// MD5 is provided only for legacy file identification. Never use it for security.
export function md5(input: string): string {
  const bytes = Array.from(new TextEncoder().encode(input));
  const bitLen = bytes.length * 8; bytes.push(0x80);
  while (bytes.length % 64 !== 56) bytes.push(0);
  for (let i=0;i<8;i++) bytes.push(Math.floor(bitLen / (2 ** (8*i))) & 255);
  let a0=0x67452301,b0=0xefcdab89,c0=0x98badcfe,d0=0x10325476;
  const shifts=[7,12,17,22,5,9,14,20,4,11,16,23,6,10,15,21];
  const K=Array.from({length:64},(_,i)=>Math.floor(Math.abs(Math.sin(i+1))*2**32)>>>0);
  for(let off=0;off<bytes.length;off+=64){const M=Array.from({length:16},(_,i)=>(bytes[off+i*4]|(bytes[off+i*4+1]<<8)|(bytes[off+i*4+2]<<16)|(bytes[off+i*4+3]<<24))>>>0);let A=a0,B=b0,C=c0,D=d0;
    for(let i=0;i<64;i++){let F,g,sft;if(i<16){F=(B&C)|(~B&D);g=i;sft=shifts[i%4]}else if(i<32){F=(D&B)|(~D&C);g=(5*i+1)%16;sft=shifts[4+i%4]}else if(i<48){F=B^C^D;g=(3*i+5)%16;sft=shifts[8+i%4]}else{F=C^(B|~D);g=(7*i)%16;sft=shifts[12+i%4]}const sum=(A+F+K[i]+M[g])>>>0;const rot=((sum<<sft)|(sum>>>(32-sft)))>>>0;const next=(B+rot)>>>0;A=D;D=C;C=B;B=next;}
    a0=(a0+A)>>>0;b0=(b0+B)>>>0;c0=(c0+C)>>>0;d0=(d0+D)>>>0;
  }
  return [a0,b0,c0,d0].map(n=>[0,8,16,24].map(i=>((n>>>i)&255).toString(16).padStart(2,"0")).join("")).join("");
}
