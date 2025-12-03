#!/bin/bash

declare -a DATA_VALUES = ("12473" "12474" "12475" "12476" "12477" "12478" "12479" "12480" "12481" "12482" "12483" "12484" "12485" "12486" "12487" "12488" "12489" "12490" "12491" "12492" "12493" "12494" "12495" "12496" "12497" "12498" "12499" "12500" "12501" "12502" "12503" "12504" "12505" "12506" "12507" "12508" "12509" "12510" "12511" "12512" "12513" "12514" "12515" "12516" "12517" "12518" "12519" "12520" "12521" "12522" "12523" "12524" "12525")

# Loop through each item in the DATA_VALUES array
for item in "${DATA_VALUES[@]}"; do
  echo "Sending POST request for item: $item"

  # Construct the JSON payload for the POST request
  # Replace 'key' with your actual key name
  JSON_PAYLOAD="{\"key\": \"$item\"}"

  # Execute the curl POST request
  curl -X POST \
    -H 'authority: resultadosgenerales2025-api.cne.hn' \
    -H 'accept: application/json, text/plain, */*' \
    -H 'accept-language: es-US,es-HN;q=0.9,es;q=0.8,en-US;q=0.7,en;q=0.6,es-419;q=0.5,pt;q=0.4' \
    -H 'authorization: Bearer null' \
    -H 'cache-control: no-cache' \
    -H 'content-type: application/json' \
    -H 'origin: https://resultadosgenerales2025.cne.hn' \
    -H 'pragma: no-cache' \
    -H 'referer: https://resultadosgenerales2025.cne.hn/' \
    -H 'sec-ch-ua: "Google Chrome";v="107", "Chromium";v="107", "Not=A?Brand";v="24"' \
    -H 'sec-ch-ua-mobile: ?0' \
    -H 'sec-ch-ua-platform: "Linux"' \
    -H 'sec-fetch-dest: empty' \
    -H 'sec-fetch-mode: cors' \
    -H 'sec-fetch-site: same-site' \
    -H 'user-agent: Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/107.0.0.0 Safari/537.36' \
    --data-raw "{\"codigos\":[],\"tipco\":\"03\",\"depto\":\"08\",\"comuna\":\"00\",\"mcpio\":\"026\",\"zona\":\"02\",\"pesto\":\"001\",\"mesa\": \"$item\"}" \
    --compressed
    -o mesa-$item.json 'https://resultadosgenerales2025-api.cne.hn/esc/v1/presentacion-resultados' \

  echo "" # Add a newline for better readability between requests
done