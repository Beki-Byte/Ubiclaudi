# Setzt ein Reel zusammen: schnitt.sh <id> <J>
id=$1; J=$2; cd "$(git rev-parse --show-toplevel)"; mkdir -p "$J/fertig"
python3 video/januar/ton.py $J/plan.json $id $J/$id.wav || exit 1
ffmpeg -y -loglevel error -framerate 25 -i $J/v/$id/%05d.jpg -i $J/$id.wav -filter_complex "[1:a]loudnorm=I=-15.5:TP=-1.5:LRA=11,aresample=48000,alimiter=limit=0.8:level=false[a]" -map 0:v -map "[a]" -r 25 -c:v libx264 -preset medium -threads 2 -crf 21 -maxrate 9M -bufsize 18M -pix_fmt yuv420p -color_range tv -c:a aac -b:a 160k -ar 48000 -shortest -movflags +faststart $J/fertig/$id.mp4
