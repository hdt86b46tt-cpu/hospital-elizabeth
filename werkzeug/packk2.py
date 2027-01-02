# k2/tx, k2/snd und k2/clips.* in eine Datei: das Artefakt darf hoechstens 512 Dateien haben. Nach jeder Aenderung dort neu laufen lassen.
import glob,json,struct,os
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'));F=sorted(glob.glob('k2/tx/*')+glob.glob('k2/snd/*')+glob.glob('k2/clips.*'));I={};o=0;B=[]
for f in F:b=open(f,'rb').read();I[f]=[o,len(b)];o+=len(b);B.append(b)
j=json.dumps(I,separators=(',',':')).encode();open('k2/klein.bin','wb').write(struct.pack('<I',len(j))+j+b''.join(B));print(len(F),o)
