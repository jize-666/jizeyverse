#!/bin/bash
# vo_join.sh p1.mp3 p2.mp3 out.mp3 : trim edge silence, join with 1.2 s gap, loudness only (no tempo/pitch change)
T='silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse'
ffmpeg -v error -y -i "$1" -i "$2" -f lavfi -t 0.15 -i anullsrc=r=44100:cl=mono -f lavfi -t 1.2 -i anullsrc=r=44100:cl=mono -f lavfi -t 0.7 -i anullsrc=r=44100:cl=mono \
 -filter_complex "[0]aformat=sample_rates=44100:channel_layouts=mono,$T[a];[1]aformat=sample_rates=44100:channel_layouts=mono,$T[b];[2][a][3][b][4]concat=n=5:v=0:a=1,loudnorm=I=-16:TP=-1.5:LRA=7" -b:a 160k "$3"
