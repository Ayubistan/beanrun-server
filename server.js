const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');

const app = express();
app.use(cors());
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*', methods: ['GET','POST'] } });

const MAX_PLAYERS = 8, MIN_TO_START = 2, COUNTDOWN = 20, RACE_TIME = 20;

const COLORS = ['#FF6B6B','#4ECDC4','#45B7D1','#96CEB4','#FFEAA7','#DDA0DD','#FF8C42','#98D8C8'];
const SP = [
  {x:-3,y:2,z:4},{x:-1,y:2,z:4},{x:1,y:2,z:4},{x:3,y:2,z:4},
  {x:-2,y:2,z:6},{x:0,y:2,z:6},{x:2,y:2,z:6},{x:4,y:2,z:6}
];

const COURSES = [
  { name:"Sky Bridges", platforms:[
    {id:'p1',x:0,y:0,z:0,w:16,h:1,d:16,type:'static'},
    {id:'p2',x:0,y:0,z:-22,w:5,h:1,d:8,type:'moving',axis:'x',range:6,speed:1.5},
    {id:'p3',x:0,y:0,z:-36,w:5,h:1,d:8,type:'moving',axis:'x',range:6,speed:2,phase:Math.PI},
    {id:'p4',x:0,y:1,z:-50,w:14,h:1,d:10,type:'static'},
    {id:'p5',x:0,y:2,z:-66,w:3,h:1,d:3,type:'moving',axis:'x',range:8,speed:2.2},
    {id:'p6',x:0,y:2,z:-74,w:3,h:1,d:3,type:'moving',axis:'x',range:8,speed:2.5,phase:Math.PI},
    {id:'p7',x:0,y:2,z:-82,w:3,h:1,d:3,type:'moving',axis:'x',range:6,speed:1.8},
    {id:'p8',x:0,y:3,z:-96,w:20,h:1,d:14,type:'static'},
  ], obstacles:[
    {id:'o1',type:'spinner',x:0,y:1.5,z:-50,radius:6,speed:1.5,armWidth:1.2},
    {id:'o2',type:'spinner',x:0,y:4.5,z:-96,radius:8,speed:2,armWidth:1.5},
  ], finishLine:{x:0,y:4,z:-108,w:16,h:5,d:1}, spawnPoints:SP, fallY:-15 },

  { name:"Spinner Gauntlet", platforms:[
    {id:'p1',x:0,y:0,z:0,w:14,h:1,d:14,type:'static'},
    {id:'p2',x:0,y:0,z:-20,w:18,h:1,d:14,type:'static'},
    {id:'p3',x:0,y:0,z:-42,w:18,h:1,d:14,type:'static'},
    {id:'p4',x:0,y:0,z:-64,w:18,h:1,d:14,type:'static'},
    {id:'p5',x:0,y:0,z:-82,w:14,h:1,d:10,type:'static'},
  ], obstacles:[
    {id:'o1',type:'spinner',x:0,y:1.5,z:-20,radius:7,speed:1.8,armWidth:1.5},
    {id:'o2',type:'spinner',x:0,y:1.5,z:-42,radius:7,speed:2.2,armWidth:1.5},
    {id:'o3',type:'spinner',x:-4,y:1.5,z:-64,radius:5,speed:2.5,armWidth:1.2},
    {id:'o4',type:'spinner',x:4,y:1.5,z:-64,radius:5,speed:2.5,armWidth:1.2,phase:Math.PI},
  ], finishLine:{x:0,y:1,z:-90,w:14,h:5,d:1}, spawnPoints:SP, fallY:-15 },

  { name:"Stairway to Heaven", platforms:[
    {id:'p1',x:0,y:0,z:0,w:14,h:1,d:14,type:'static'},
    {id:'p2',x:-5,y:2,z:-14,w:6,h:1,d:6,type:'static'},
    {id:'p3',x:5,y:4,z:-24,w:6,h:1,d:6,type:'static'},
    {id:'p4',x:-5,y:6,z:-34,w:6,h:1,d:6,type:'static'},
    {id:'p5',x:5,y:8,z:-44,w:6,h:1,d:6,type:'static'},
    {id:'p6',x:0,y:10,z:-56,w:10,h:1,d:10,type:'static'},
    {id:'p7',x:0,y:12,z:-72,w:4,h:1,d:4,type:'moving',axis:'x',range:6,speed:2},
    {id:'p8',x:0,y:12,z:-82,w:4,h:1,d:4,type:'moving',axis:'x',range:6,speed:2.5,phase:Math.PI},
    {id:'p9',x:0,y:14,z:-96,w:16,h:1,d:12,type:'static'},
  ], obstacles:[
    {id:'o1',type:'spinner',x:0,y:11.5,z:-56,radius:4,speed:2,armWidth:1.2},
    {id:'o2',type:'pusher',x:-8,y:11.5,z:-56,w:2,h:3,d:10,axis:'x',range:8,speed:2.5},
  ], finishLine:{x:0,y:15,z:-106,w:14,h:5,d:1}, spawnPoints:SP, fallY:-15 },

  { name:"Pusher Panic", platforms:[
    {id:'p1',x:0,y:0,z:0,w:14,h:1,d:14,type:'static'},
    {id:'p2',x:0,y:0,z:-22,w:20,h:1,d:14,type:'static'},
    {id:'p3',x:0,y:1,z:-44,w:20,h:1,d:14,type:'static'},
    {id:'p4',x:0,y:2,z:-66,w:20,h:1,d:14,type:'static'},
    {id:'p5',x:0,y:3,z:-84,w:14,h:1,d:10,type:'static'},
  ], obstacles:[
    {id:'o1',type:'pusher',x:-10,y:1.5,z:-22,w:2,h:3,d:14,axis:'x',range:10,speed:2},
    {id:'o2',type:'pusher',x:10,y:2.5,z:-44,w:2,h:3,d:14,axis:'x',range:10,speed:2.5,phase:Math.PI},
    {id:'o3',type:'pusher',x:-10,y:3.5,z:-66,w:2,h:3,d:14,axis:'x',range:10,speed:3},
    {id:'o4',type:'spinner',x:0,y:4.5,z:-84,radius:5,speed:2,armWidth:1.2},
  ], finishLine:{x:0,y:4,z:-94,w:14,h:5,d:1}, spawnPoints:SP, fallY:-15 },

  { name:"The Gauntlet", platforms:[
    {id:'p1',x:0,y:0,z:0,w:14,h:1,d:14,type:'static'},
    {id:'p2',x:0,y:0,z:-18,w:6,h:1,d:6,type:'static'},
    {id:'p3',x:0,y:1,z:-30,w:20,h:1,d:10,type:'static'},
    {id:'p4',x:0,y:2,z:-46,w:4,h:1,d:4,type:'moving',axis:'x',range:7,speed:2},
    {id:'p5',x:0,y:3,z:-54,w:4,h:1,d:4,type:'moving',axis:'x',range:7,speed:2.5,phase:Math.PI},
    {id:'p6',x:0,y:4,z:-66,w:20,h:1,d:12,type:'static'},
    {id:'p7',x:0,y:5,z:-84,w:8,h:1,d:12,type:'static'},
    {id:'p8',x:0,y:6,z:-100,w:16,h:1,d:10,type:'static'},
  ], obstacles:[
    {id:'o1',type:'spinner',x:0,y:2.5,z:-30,radius:8,speed:2,armWidth:1.5},
    {id:'o2',type:'pusher',x:-10,y:5.5,z:-66,w:2,h:3,d:12,axis:'x',range:10,speed:3},
    {id:'o3',type:'pusher',x:10,y:5.5,z:-66,w:2,h:3,d:12,axis:'x',range:10,speed:3,phase:Math.PI},
    {id:'o4',type:'spinner',x:0,y:6.5,z:-84,radius:3,speed:3,armWidth:1},
    {id:'o5',type:'spinner',x:0,y:7.5,z:-100,radius:6,speed:2.5,armWidth:1.3},
  ], finishLine:{x:0,y:7,z:-110,w:14,h:5,d:1}, spawnPoints:SP, fallY:-15 }
];

const rooms = new Map();

function createRoom(id) {
  const ci = Math.floor(Math.random() * COURSES.length);
  return { id, players: new Map(), state:'waiting', countdown:COUNTDOWN,
    cdInt:null, raceTimer:RACE_TIME, raceInt:null, startTime:null,
    finishOrder:[], courseIndex:ci, course:COURSES[ci] };
}

function findRoom() {
  for (const [,r] of rooms)
    if ((r.state==='waiting'||r.state==='countdown'||r.state==='playing') && r.players.size < MAX_PLAYERS) return r;
  const r = createRoom('r_'+Date.now());
  rooms.set(r.id, r);
  return r;
}

function broadcast(room) {
  const pl = [];
  room.players.forEach((p,sid) => pl.push({
    id:sid, name:p.name, color:p.color, position:p.position,
    rotation:p.rotation, velocity:p.velocity, animation:p.animation,
    finished:p.finished, finishTime:p.finishTime, customization:p.customization
  }));
  io.to(room.id).emit('room_state', {
    roomId:room.id, state:room.state, countdown:room.countdown,
    raceTimer:room.raceTimer, players:pl, finishOrder:room.finishOrder,
    courseName:room.course.name, courseIndex:room.courseIndex
  });
}

function startCountdown(room) {
  if (room.state !== 'waiting') return;
  room.state = 'countdown'; room.countdown = COUNTDOWN;
  room.cdInt = setInterval(() => {
    room.countdown--;
    io.to(room.id).emit('countdown', room.countdown);
    if (room.countdown <= 0) { clearInterval(room.cdInt); startRace(room); }
  }, 1000);
}

function startRace(room) {
  room.state = 'playing'; room.startTime = Date.now(); room.raceTimer = RACE_TIME;
  io.to(room.id).emit('game_start', { course:room.course, courseName:room.course.name });
  room.raceInt = setInterval(() => {
    room.raceTimer--;
    io.to(room.id).emit('race_timer', room.raceTimer);
    if (room.raceTimer <= 0) { clearInterval(room.raceInt); endGame(room); }
  }, 1000);
}

function endGame(room) {
  room.state = 'finished';
  if (room.raceInt) clearInterval(room.raceInt);
  if (room.cdInt) clearInterval(room.cdInt);
  room.players.forEach((p,sid) => {
    if (!p.finished) room.finishOrder.push({id:sid,name:p.name,time:-1,place:room.finishOrder.length+1,dnf:true});
  });
  io.to(room.id).emit('game_over', { finishOrder:room.finishOrder });
  setTimeout(() => {
    const ci = Math.floor(Math.random() * COURSES.length);
    room.courseIndex = ci; room.course = COURSES[ci];
    room.state = 'waiting'; room.finishOrder = [];
    room.raceTimer = RACE_TIME; room.countdown = COUNTDOWN;
    let i = 0;
    room.players.forEach(p => {
      p.finished = false; p.finishTime = null;
      p.position = {...room.course.spawnPoints[i % room.course.spawnPoints.length]}; i++;
    });
    io.to(room.id).emit('new_round', { course:room.course, courseName:room.course.name, courseIndex:room.courseIndex });
    broadcast(room);
    if (room.players.size >= MIN_TO_START) startCountdown(room);
  }, 12000);
}

app.get('/health', (_,r) => r.json({status:'ok'}));
app.get('/', (_,r) => r.json({name:'BeanRun',rooms:rooms.size}));

io.on('connection', (socket) => {
  let room = null;

  socket.on('join_game', (data) => {
    const name = data.name || 'Bean_'+socket.id.slice(0,4);
    room = findRoom();
    const ci = room.players.size % COLORS.length;
    const sp = room.course.spawnPoints[room.players.size % room.course.spawnPoints.length];
    const color = data.customization?.bodyColor || COLORS[ci];
    room.players.set(socket.id, {
      name, color, position:{...sp}, rotation:{y:0},
      velocity:{x:0,y:0,z:0}, animation:'idle',
      finished:false, finishTime:null,
      customization: data.customization || {bodyColor:COLORS[ci],hat:'none',pattern:'solid'}
    });
    socket.join(room.id);
    socket.emit('joined', {
      roomId:room.id, playerId:socket.id, color,
      spawnPoint:sp, course:room.course, courseName:room.course.name,
      courseIndex:room.courseIndex, gameState:room.state,
      raceTimer:room.raceTimer, countdown:room.countdown
    });
    broadcast(room);
    if (room.players.size >= MIN_TO_START && room.state === 'waiting') startCountdown(room);
  });

  socket.on('player_update', (d) => {
    if (!room) return;
    const p = room.players.get(socket.id);
    if (!p) return;
    if (d.position) p.position = d.position;
    if (d.rotation) p.rotation = d.rotation;
    if (d.velocity) p.velocity = d.velocity;
    if (d.animation) p.animation = d.animation;
    socket.to(room.id).volatile.emit('player_moved', {
      id:socket.id, position:p.position, rotation:p.rotation,
      velocity:p.velocity, animation:p.animation
    });
  });

  socket.on('player_finished', () => {
    if (!room || room.state !== 'playing') return;
    const p = room.players.get(socket.id);
    if (!p || p.finished) return;
    p.finished = true; p.finishTime = (Date.now()-room.startTime)/1000;
    room.finishOrder.push({id:socket.id,name:p.name,time:p.finishTime,place:room.finishOrder.length+1});
    io.to(room.id).emit('player_finish',{id:socket.id,name:p.name,place:room.finishOrder.length,time:p.finishTime});
    let all = true;
    room.players.forEach(pp => { if (!pp.finished) all = false; });
    if (all) endGame(room);
  });

  socket.on('player_fell', () => {
    if (!room) return;
    const p = room.players.get(socket.id);
    if (!p) return;
    const sp = room.course.spawnPoints[0];
    p.position = {...sp};
    socket.emit('respawn', {position:sp});
  });

  socket.on('chat_message', (d) => {
    if (!room) return;
    const p = room.players.get(socket.id);
    if (!p) return;
    io.to(room.id).emit('chat_message',{id:socket.id,name:p.name,message:d.message});
  });

  socket.on('voice_state', (d) => {
    if (!room) return;
    socket.to(room.id).emit('voice_state',{id:socket.id,active:d.active});
  });

  socket.on('disconnect', () => {
    if (room) {
      room.players.delete(socket.id);
      if (room.players.size === 0) {
        if (room.cdInt) clearInterval(room.cdInt);
        if (room.raceInt) clearInterval(room.raceInt);
        rooms.delete(room.id);
      } else {
        if (room.state==='countdown' && room.players.size < MIN_TO_START) {
          clearInterval(room.cdInt); room.state='waiting'; room.countdown=COUNTDOWN;
        }
        broadcast(room);
      }
    }
  });
});

const PORT = process.env.PORT || 10000;
server.listen(PORT, '0.0.0.0', () => console.log('BeanRun on port '+PORT));
