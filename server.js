const http = require("http"), fs = require("fs"), path = require("path");
const { WebSocketServer } = require("ws");
const page = path.join(__dirname, "public", "index.html");

const server = http.createServer((req, res) => {
  res.writeHead(200, {"Content-Type": "text/html; charset=utf-8"});
  fs.createReadStream(page).pipe(res);
});

const rooms = new Map();   // room name -> Map(socket -> player)
function broadcast(room){
  const players = rooms.get(room);
  if (!players) return;
  const msg = JSON.stringify([...players.values()].map(p =>
    ({id: p.id, name: p.name, level: p.level, solved: p.solved.size,
      turns: [...p.solved.values()].reduce((a,b) => a+b, 0)})));
  for (const s of players.keys()) if (s.readyState === 1) s.send(msg);
}

let nextId = 1;
new WebSocketServer({server, maxPayload: 1024}).on("connection", (ws, req) => {
  const q = new URL(req.url, "http://x").searchParams;
  const room = (q.get("room") || "lobby").slice(0, 20);
  const me = {id: nextId++, name: (q.get("name") || "Player").slice(0, 14), level: 1, solved: new Map()};
  if (!rooms.has(room)) rooms.set(room, new Map());
  rooms.get(room).set(ws, me);
  ws.send(JSON.stringify({you: me.id}));
  broadcast(room);

  ws.on("message", data => {
    let m; try { m = JSON.parse(data); } catch { return; }
    if (!m || !Number.isInteger(m.level) || m.level < 1 || m.level > 20) return;
    me.level = m.level;
    if (Number.isInteger(m.turns) && m.turns >= 0){
      const old = me.solved.get(m.level);
      if (old === undefined || m.turns < old) me.solved.set(m.level, m.turns);
    }
    broadcast(room);
  });
  ws.on("error", () => {});
  ws.on("close", () => {
    rooms.get(room)?.delete(ws);
    if (!rooms.get(room)?.size) rooms.delete(room);
    else broadcast(room);
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log(`Skyfold running at http://localhost:${PORT}`));
