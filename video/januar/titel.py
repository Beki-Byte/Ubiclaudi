# Titelbilder: ein Bild je Reel, in dem der Text ganz zu sehen ist
import os
from PIL import Image,ImageDraw
import sys
J=sys.argv[1].rstrip('/')+'/'
Z={'01-01':10.2,'01-02':9.6,'01-04':2.4,'01-05':1.5,'01-06':6.2,'01-08':6.8,'01-09':1.5,'01-10':2.7,'01-11':1.5,'01-12':3,'01-13':10.4,'01-15':11,'01-16':1.5,'01-17':10.9,'01-18':1.5,'01-19':5.5,'01-20':13.2,'01-21':12.3,'01-22':10.8,'01-23':1.5,'01-24':4.2,'01-25':2.5,'01-26':4.6,'01-28':8.4,'01-29':1.5,'01-30':4.4,'01-31':13,'02-01':5}
os.makedirs(J+'titel',exist_ok=True)
S=Image.new('RGB',(10*226,3*404),'white');d=ImageDraw.Draw(S)
for i,(k,t) in enumerate(Z.items()):
    m=Image.open(f'{J}v/{k}/{round(t*25):05d}.jpg').convert('RGB');m.resize((1080,1920),Image.LANCZOS).save(f'{J}titel/{k}.jpg',quality=90)
    S.paste(m.resize((224,398)),((i%10)*226,(i//10)*404));d.text(((i%10)*226+4,(i//10)*404+3),k,fill='red')
S.save(J+'s1.png')
