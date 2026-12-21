cd "$(dirname "$0")/.."; mkdir -p out
N=1745; K=5; per=$(( (N+K-1)/K ))
for k in $(seq 0 $((K-1))); do a=$((k*per)); b=$(( (k+1)*per )); [ $b -gt $N ] && b=$N
 node src/render.mjs $a $b c$k > out/log$k.txt 2>&1 &
done; wait; cat out/log*.txt | grep -v Warn
