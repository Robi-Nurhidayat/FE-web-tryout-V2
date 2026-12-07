trap 'kill 0' EXIT
ngrok http 9000 --log=stdout > /dev/null &
cloudflared tunnel --url http://localhost:3000