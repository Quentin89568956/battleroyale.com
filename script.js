const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const scoreEl = document.getElementById("score");

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

// Joueur
const player = {
    x: canvas.width/2,
    y: canvas.height/2,
    w: 40,
    h: 40,
    speed: 5,
    bullets: [],
    color: "cyan"
};

// Obstacles pour se cacher
const obstacles = [
    {x:200,y:200,w:100,h:100},
    {x:600,y:300,w:120,h:80},
    {x:400,y:500,w:80,h:120}
];

// Ennemis IA
let enemies = [];
function spawnEnemy() {
    const size = 40;
    const x = Math.random() * (canvas.width - size);
    const y = Math.random() * (canvas.height - size);
    enemies.push({x, y, w:size, h:size, color:"magenta", speed:1.5, bullets:[]});
}
setInterval(spawnEnemy, 3000);

// Score
let score = 0;

// Contrôles flèches
const keys = {};
document.addEventListener("keydown", e => keys[e.key.toLowerCase()] = true);
document.addEventListener("keyup", e => keys[e.key.toLowerCase()] = false);

// Tir direction souris
let mouse = {x:0,y:0};
canvas.addEventListener("mousemove", e=>{
    mouse.x = e.clientX;
    mouse.y = e.clientY;
});
canvas.addEventListener("click", shootPlayer);
document.addEventListener("keydown", e=>{
    if(e.code === "Space") shootPlayer();
});

function shootPlayer(){
    const dx = mouse.x - (player.x + player.w/2);
    const dy = mouse.y - (player.y + player.h/2);
    const mag = Math.sqrt(dx*dx+dy*dy);
    player.bullets.push({
        x: player.x+player.w/2,
        y: player.y+player.h/2,
        w:8,h:8,
        dx: dx/mag*10,
        dy: dy/mag*10
    });
}

// Particules
let particles = [];

// Fonction déplacement joueur avec flèches
function movePlayer(){
    if(keys["arrowup"]) player.y -= player.speed;       // avancer
    if(keys["arrowdown"]) player.y += player.speed;     // reculer
    if(keys["arrowleft"]) player.x -= player.speed;     // gauche
    if(keys["arrowright"]) player.x += player.speed;    // droite

    player.x = Math.max(0, Math.min(canvas.width-player.w, player.x));
    player.y = Math.max(0, Math.min(canvas.height-player.h, player.y));
}

// Update
function update(){
    movePlayer();

    // Déplacement bullets joueur
    player.bullets.forEach((b,i)=>{
        b.x += b.dx;
        b.y += b.dy;
        if(b.x<0 || b.x>canvas.width || b.y<0 || b.y>canvas.height) player.bullets.splice(i,1);
    });

    // IA ennemis
    enemies.forEach(e=>{
        const dx = player.x - e.x;
        const dy = player.y - e.y;
        const dist = Math.sqrt(dx*dx+dy*dy);
        if(dist>0){
            e.x += dx/dist*e.speed;
            e.y += dy/dist*e.speed;
        }

        // IA tir automatique
        if(Math.random()<0.01){
            const dirX = player.x+player.w/2 - (e.x+e.w/2);
            const dirY = player.y+player.h/2 - (e.y+e.h/2);
            const mag = Math.sqrt(dirX*dirX+dirY*dirY);
            e.bullets.push({
                x:e.x+e.w/2, y:e.y+e.h/2,
                dx: dirX/mag*6,
                dy: dirY/mag*6,
                w:6,h:6
            });
        }

        // Bullets IA
        e.bullets.forEach((b,i)=>{
            b.x += b.dx;
            b.y += b.dy;
            if(b.x<0 || b.x>canvas.width || b.y<0 || b.y>canvas.height) e.bullets.splice(i,1);
            if(b.x < player.x+player.w && b.x+b.w > player.x &&
               b.y < player.y+player.h && b.y+b.h > player.y){
                alert("Game Over ! Score : "+score);
                window.location.reload();
            }
        });
    });

    // Collisions bullets joueur / ennemis
    player.bullets.forEach((b,i)=>{
        enemies.forEach((e,j)=>{
            if(b.x < e.x+e.w && b.x+b.w > e.x && b.y < e.y+e.h && b.y+b.h > e.y){
                // Particules
                for(let k=0;k<10;k++){
                    particles.push({
                        x:e.x+e.w/2,
                        y:e.y+e.h/2,
                        dx:(Math.random()-0.5)*4,
                        dy:(Math.random()-0.5)*4,
                        life:20,
                        color:"magenta"
                    });
                }
                enemies.splice(j,1);
                player.bullets.splice(i,1);
                score += 10;
                scoreEl.textContent = "Score : "+score;
            }
        });
    });

    // Particules
    particles.forEach((p,i)=>{
        p.x += p.dx;
        p.y += p.dy;
        p.life--;
        if(p.life<=0) particles.splice(i,1);
    });
}

// Draw
function draw(){
    ctx.clearRect(0,0,canvas.width,canvas.height);

    // Obstacles
    obstacles.forEach(o=>{
        ctx.fillStyle = "#333";
        ctx.fillRect(o.x,o.y,o.w,o.h);
    });

    // Joueur glow
    ctx.fillStyle = player.color;
    ctx.shadowColor = player.color;
    ctx.shadowBlur = 20;
    ctx.fillRect(player.x, player.y, player.w, player.h);
    ctx.shadowBlur = 0;

    // Bullets joueur
    ctx.fillStyle = "yellow";
    player.bullets.forEach(b => ctx.fillRect(b.x,b.y,b.w,b.h));

    // Ennemis
    enemies.forEach(e=>{
        ctx.fillStyle = e.color;
        ctx.shadowColor = e.color;
        ctx.shadowBlur = 15;
        ctx.fillRect(e.x,e.y,e.w,e.h);
        ctx.shadowBlur = 0;

        // Bullets IA
        ctx.fillStyle = "orange";
        e.bullets.forEach(b=>ctx.fillRect(b.x,b.y,b.w,b.h));
    });

    // Particules
    particles.forEach(p=>{
        ctx.fillStyle = p.color;
        ctx.fillRect(p.x,p.y,5,5);
    });
}

// Loop
function loop(){
    update();
    draw();
    requestAnimationFrame(loop);
}
loop();

// Resize
window.addEventListener("resize", ()=>{
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
});
