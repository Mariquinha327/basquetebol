let kit = '#2563eb', floor = 'floor-classic';

let team = [], foes = [];
let controlled;
let ball = document.getElementById("ball");

let ballOwner = null;

let scoreP = 0;
let scoreE = 0;

let timeLeft = 80;

const keys = {};
const speed = 4;


// CONFIG MENU
function cfg(type,value,btn){
    if(type === "k") kit = value;
    if(type === "f") floor = value;

    btn.parentElement.querySelectorAll(".btn").forEach(b=>{
        b.classList.remove("selected");
    });
    btn.classList.add("selected");
}


// INICIAR JOGO
function start(){
    document.getElementById("menu").style.display="none";
    document.getElementById("game-container").style.display="flex";

    document.getElementById("field").classList.add(floor);

    const p1=document.getElementById("player1");
    const p2=document.getElementById("player2");
    const p3=document.getElementById("player3");

    p1.style.background=kit;
    p2.style.background=kit;
    p3.style.background=kit;

    team=[p1,p2,p3];

    foes=[
        document.getElementById("enemy1"),
        document.getElementById("enemy2"),
        document.getElementById("enemy3")
    ];

    // posições iniciais
    p1.x=200; p1.y=200;
    p2.x=200; p2.y=300;
    p3.x=250; p3.y=250;

    foes[0].x=850; foes[0].y=200;
    foes[1].x=850; foes[1].y=300;
    foes[2].x=800; foes[2].y=250;

    controlled=p1;
    controlled.classList.add("controlled");

    ballOwner=controlled;

    window.addEventListener("keydown",e=>keys[e.key.toLowerCase()]=true);
    window.addEventListener("keyup",e=>keys[e.key.toLowerCase()]=false);

    setInterval(updateTimer,1000);

    requestAnimationFrame(loop);
}


// CRONOMETRO
function updateTimer(){
    if(timeLeft<=0){
        endGame();
        return;
    }
    timeLeft--;
    let m=Math.floor(timeLeft/60);
    let s=timeLeft%60;
    document.getElementById("timer").innerText=
        `${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;
}


// LOOP PRINCIPAL
function loop(){
    movePlayer();
    moveAI();
    stealBall();          // roubo de bola automático pelos inimigos
    updateBall();
    render();
    requestAnimationFrame(loop);
}


// MOVIMENTO DO JOGADOR
function movePlayer(){

    if(keys["w"]) controlled.y-=speed;
    if(keys["s"]) controlled.y+=speed;
    if(keys["a"]) controlled.x-=speed;
    if(keys["d"]) controlled.x+=speed;

    if(keys[" "]){
        shoot(controlled);
        keys[" "]=false;
    }

    if(keys["p"]){
        pass();
        keys["p"]=false;
    }

    if(keys["e"]){
        stealFromEnemy();  // NOVO: roubo pelo jogador
        keys["e"]=false;
    }

}


// IA DOS ADVERSÁRIOS
function moveAI(){
    foes.forEach(f=>{
        // se o inimigo tem a bola
        if(ballOwner === f){
            let hoopX = 100;
            let hoopY = 275;

            let dx = hoopX - f.x;
            let dy = hoopY - f.y;

            let dist = Math.sqrt(dx*dx + dy*dy);

            f.x += dx/dist * 2;
            f.y += dy/dist * 2;

            if(dist < 80){
                shoot(f);
            }

        } else {
            // defesa
            let dx = controlled.x - f.x;
            let dy = controlled.y - f.y;

            let dist = Math.sqrt(dx*dx + dy*dy);

            if(dist < 300){
                f.x += dx/dist * 1.5;
                f.y += dy/dist * 1.5;
            }
        }
    });

    // companheiros se movimentam levemente
    team.forEach(p=>{
        if(p !== controlled){
            p.x += (Math.random()-0.5)*2;
            p.y += (Math.random()-0.5)*2;
        }
    });
}


// PASSE
function pass(){
    if(ballOwner !== controlled) return;

    let teammates = team.filter(p => p !== controlled);
    let newPlayer = teammates[Math.floor(Math.random()*teammates.length)];

    controlled.classList.remove("controlled");
    controlled = newPlayer;
    controlled.classList.add("controlled");

    ballOwner = controlled;
}


// ARREMESSO
function shoot(player){
    if(ballOwner !== player) return;

    let success=Math.random();

    // jogador
    if(team.includes(player)){
        if(player.x>900){
            if(success>0.4){
                scoreP+=2;
                updateHUD();
                resetPos("player");
            }
        }
    }

    // inimigo
    if(foes.includes(player)){
        if(player.x<150){
            if(success>0.4){
                scoreE+=2;
                updateHUD();
                resetPos("enemy");
            }
        }
    }
}


// ROUBO AUTOMÁTICO PELOS ADVERSÁRIOS
function stealBall(){
    if(!ballOwner) return;

    foes.forEach(f=>{
        let dx = ballOwner.x - f.x;
        let dy = ballOwner.y - f.y;
        let dist = Math.sqrt(dx*dx + dy*dy);
        if(dist < 30){
            ballOwner = f;
        }
    });
}


// NOVO: ROUBO PELO JOGADOR
function stealFromEnemy(){
    if(!ballOwner) return;

    // só pode roubar se a bola estiver com inimigo
    if(!foes.includes(ballOwner)) return;

    let dx = ballOwner.x - controlled.x;
    let dy = ballOwner.y - controlled.y;
    let dist = Math.sqrt(dx*dx + dy*dy);

    if(dist < 35){
        ballOwner = controlled;
    }
}


// RESET POSIÇÕES
function resetPos(who){
    team.forEach(p=>{
        p.x=200+Math.random()*100;
        p.y=200+Math.random()*100;
    });

    foes.forEach(f=>{
        f.x=750+Math.random()*100;
        f.y=200+Math.random()*100;
    });

    if(who==="player"){
        ballOwner=team[0];
        controlled=team[0];
    } else {
        ballOwner=foes[0];
    }
}


// BOLA SEGUE O DONO
function updateBall(){
    if(ballOwner){
        ball.style.left=(ballOwner.x+10)+"px";
        ball.style.top=(ballOwner.y+15)+"px";
    }
}


// RENDERIZA POSIÇÕES
function render(){
    team.forEach(p=>{
        p.style.left=p.x+"px";
        p.style.top=p.y+"px";
    });

    foes.forEach(f=>{
        f.style.left=f.x+"px";
        f.style.top=f.y+"px";
    });
}


// PLACAR
function updateHUD(){
    document.getElementById("sP").innerText=scoreP;
    document.getElementById("sE").innerText=scoreE;
}


// FIM DO JOGO
function endGame(){
    const screen=document.getElementById("final-screen");
    screen.style.display="flex";
    if(scoreP>scoreE){
        document.getElementById("result-text").innerText="VITÓRIA!";
    } else {
        document.getElementById("result-text").innerText="DERROTA!";
    }
}