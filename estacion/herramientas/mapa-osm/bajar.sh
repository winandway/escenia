for f in agua vias; do
  w=10
  for i in 1 2 3 4 5 6 7 8; do
    for u in https://overpass-api.de/api/interpreter https://overpass.kumi.systems/api/interpreter https://overpass.private.coffee/api/interpreter https://maps.mail.ru/osm/tools/overpass/api/interpreter; do
      curl -s -m 100 -A "osm-map-render/1.0" --data-urlencode data@$f.txt $u -o $f.json
      if python3 -c "import json;json.load(open('$f.json'))" 2>/dev/null; then echo "OK $f $u $(date -u)"; continue 3; fi
    done
    sleep $w; w=$((w*2))
  done
  echo "FALLO $f"
done
