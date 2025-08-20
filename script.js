// ======= DATA DEFINITIONS =======

// 1) Skin list & exact weights (sum = 100)
const skins = [
  { name: "MP40 mãng xà (LV ngẫu nhiên 1–7)", weight: 5, note: "" , lv: true },
  { name: "Elsu 3S Penaldo hụt pen", weight: 20, note: "" },
  { name: "Pepsi con FIFA 2S", weight: 10, note: "" },
  { name: "Florentino donaltrump 3S", weight: 2, note: "" },
  { name: "SCAR Ả Rập xanh", weight: 20, note: "" },
  { name: "Tanjiro vũ khúc thần kinh 3S", weight: 3, note: "" },
  { name: "Omen cosplay Ben lão già dâm 3S", weight: 1, note: "" },
  { name: "Dôn Lỳ soái ca sĩ gái 4S + hiệu ứng buff thể lực & máu khi có gái", weight: 0.25, note: "" },
  { name: "Nôn Lình tình ái 3S+", weight: 0.75, note: "" },
  { name: "Nôn Bò xăm trổ 3S", weight: 2, note: "" },
  { name: "Ken bắt cá (LV ngẫu nhiên 1–7) + hiệu ứng mỗi LV có 1 em gái buff", weight: 2, note: "", lv: true },
  { name: "Dũng thông soái điện ảnh Chương Bát Giới 4S + tỏ tình lãng mạn, chết cực ngầu", weight: 0.25, note: "" },
  { name: "Thắng phake thần lốc phút 4S + hơi thở khói sương, phổi bạch tạng", weight: 0.25, note: "" },
  { name: "Ben sữa ông thọ 4S + đổi map rừng rậm & núi lửa phun", weight: 0.25, note: "" },
  { name: "Bu sad boy suy tình 4S + che miệng, ánh mắt sắc lạnh, đi qua nữ buff trầm tính", weight: 0.25, note: "" },
  { name: "Đăng cú sút sấm sét 2S", weight: 25, note: "" },
  { name: "Xị lực điền 2S", weight: 5, note: "" },
  { name: "Ben mèo Simmy 4S (sale)", weight: 3, note: "" },
];

// 5 account pairs (random one when buying)
const accountPairs = [
  { user: "hsgkothikchs", pass: "hellokitty1212" },
  { user: "boychoido", pass: "boychoido123122" },
  { user: "linhbaka", pass: "linhyeungoctimtim" },
  { user: "donlyxedo", pass: "donlydanyc:)" },
  { user: "sscamlamcho1", pass: "lamanchanchinh" },
];

// 2) Robux wheel items + probabilities (10000 robux has 1%, others share 99% equally)
const robuxItems = [5, 10, 50, 120, 240, 560, 1200, 3000, 10000];
const robuxWeights = robuxItems.map(v => v === 10000 ? 1 : (99 / (robuxItems.length - 1))); // equals across rest

// 3) KC wheel items + probabilities (20000 KC has 1%, others share 99% equally)
const kcItems = [10,30,40,90,120,240,560,1200,4000,8000,20000];
const kcWeights = kcItems.map(v => v === 20000 ? 1 : (99 / (kcItems.length - 1)));

// ======= UTILS =======

// weighted random -> returns index
function weightedIndex(weights) {
  const total = weights.reduce((a,b)=>a+b,0);
  let r = Math.random() * total;
  for (let i=0;i<weights.length;i++){
    if (r < weights[i]) return i;
    r -= weights[i];
  }
  return weights.length-1;
}

// pick skin with exact probability
function pickSkin() {
  const weights = skins.map(s=>s.weight);
  const idx = weightedIndex(weights);
  const skin = {...skins[idx]};
  if (skin.lv) {
    const lv = Math.floor(Math.random()*7)+1;
    skin.name = skin.name.replace(/LV ngẫu nhiên 1–7/, "LV " + lv);
  }
  return skin;
}

// ======= UI INIT =======

// Fill skin info list
const skinInfoList = document.getElementById("skinInfoList");
skins.forEach(s => {
  const li = document.createElement("li");
  li.textContent = `${s.name} — ${s.weight}%`;
  skinInfoList.appendChild(li);
});

// Create 10 blind bags
const bagsEl = document.getElementById("bags");
const confirmState = {}; // per bag id
for (let id=1; id<=10; id++){
  const card = document.createElement("div");
  card.className = "bag";
  card.innerHTML = `<div class="id">Túi mù #${id}</div>
    <button class="primary" data-id="${id}">Mua</button>
    <div class="mini" id="bagmsg-${id}"></div>`;
  bagsEl.appendChild(card);
}
const accResult = document.getElementById("accResult");

bagsEl.addEventListener("click", (e)=>{
  const btn = e.target.closest("button.primary");
  if(!btn) return;
  const id = +btn.dataset.id;
  const msg = document.getElementById(`bagmsg-${id}`);
  if(!confirmState[id]) {
    msg.textContent = "Bạn có chắc chắn mua không? Nhấn Mua lần nữa để xác nhận.";
    confirmState[id] = true;
    return;
  }
  // confirmed
  confirmState[id] = false;
  msg.textContent = "";
  const acc = accountPairs[Math.floor(Math.random()*accountPairs.length)];
  const skin = pickSkin();
  accResult.innerHTML = `✅ Giao dịch thành công!<br>
  <b>Tài khoản:</b> ${acc.user} — <b>Mật khẩu:</b> ${acc.pass}<br>
  <b>Skin nhận được:</b> ${skin.name}`;
});

// ======= WHEEL DRAWING (Canvas) =======
function makeWheel(canvasId, items, weights, onWin) {
  const canvas = document.getElementById(canvasId);
  const ctx = canvas.getContext("2d");
  const size = canvas.width;
  const R = size/2;
  const arc = (2*Math.PI)/items.length;
  const colors = items.map((_,i)=>`hsl(${(i*360/items.length)|0},70%,40%)`);

  function draw(angle=0){
    ctx.clearRect(0,0,size,size);
    for(let i=0;i<items.length;i++){
      const start = angle + i*arc;
      const end = angle + (i+1)*arc;
      ctx.beginPath();
      ctx.moveTo(R,R);
      ctx.arc(R,R,R-2,start,end);
      ctx.fillStyle = colors[i];
      ctx.fill();
      ctx.strokeStyle = "#0b0f14";
      ctx.stroke();
      // label
      ctx.save();
      ctx.translate(R,R);
      ctx.rotate((start+end)/2);
      ctx.textAlign="right";
      ctx.fillStyle="#fff";
      ctx.font="16px system-ui, Arial";
      ctx.fillText(items[i].toString(), R-16, 6);
      ctx.restore();
    }
  }
  draw();

  let spinning=false;
  const spinBtn = canvasId==="robuxWheel" ? document.getElementById("spinRobux") : document.getElementById("spinKC");
  spinBtn.addEventListener("click", ()=>{
    if (spinning) return;
    if (!canSpin(canvasId)) return;
    spinning=true;

    // Deterministic target by weighted pick
    const winIdx = weightedIndex(weights);
    const baseRotations = 8; // full rotations for visuals
    // Pointer is at top (angle 0). We want segment winIdx to land under pointer.
    // Segment center angle (relative): center = (winIdx + 0.5) * arc
    const targetAngle = (Math.PI*2*baseRotations) + (Math.PI*2) - ((winIdx + 0.5) * arc);

    const duration = 3200; // ms
    const start = performance.now();

    function animate(t){
      const p = Math.min((t-start)/duration, 1);
      const eased = 1 - Math.pow(1-p, 3); // ease-out
      const current = targetAngle * eased;
      draw(current);
      if (p<1) requestAnimationFrame(animate);
      else {
        spinning=false;
        onWin(winIdx);
      }
    }
    requestAnimationFrame(animate);
  });

  return { draw };
}

// ======= ROBUX & KC STATE =======
let robuxBalance = 0;
let kcBalance = 0;
let robuxFree = 3;
let kcFree = 3;

function canSpin(which){
  if (which==="robuxWheel"){
    if (robuxFree>0){ robuxFree--; document.getElementById("robuxFree").textContent = robuxFree; return true; }
    document.getElementById("robuxMsg").textContent = "Hết lượt miễn phí. Vui lòng nạp 10k/lần (nút chỉ trưng bày).";
    return false;
  } else {
    if (kcFree>0){ kcFree--; document.getElementById("kcFree").textContent = kcFree; return true; }
    document.getElementById("kcMsg").textContent = "Hết lượt miễn phí. Vui lòng nạp 10k/lần (nút chỉ trưng bày).";
    return false;
  }
}

// Hook buttons that are for show
document.getElementById("topupRobux").addEventListener("click", ()=>{
  alert("Chức năng nạp tiền chỉ trưng bày!");
});
document.getElementById("topupKC").addEventListener("click", ()=>{
  alert("Chức năng nạp tiền chỉ trưng bày!");
});
document.getElementById("withdrawRobux").addEventListener("click", ()=>{
  alert("Chưa thể rút");
});
document.getElementById("withdrawKC").addEventListener("click", ()=>{
  alert("Chưa thể rút vì admin đéo có kim cương");
});

// Create wheels
const robuxWheel = makeWheel("robuxWheel", robuxItems, robuxWeights, (winIdx)=>{
  const val = robuxItems[winIdx];
  robuxBalance += val;
  document.getElementById("robuxBalance").textContent = robuxBalance;
  document.getElementById("robuxMsg").textContent = `Bạn nhận được: ${val} Robux!`;
});

const kcWheel = makeWheel("kcWheel", kcItems, kcWeights, (winIdx)=>{
  const val = kcItems[winIdx];
  kcBalance += val;
  document.getElementById("kcBalance").textContent = kcBalance;
  document.getElementById("kcMsg").textContent = `Bạn nhận được: ${val} KC!`;
});

// ======= QUIZ =======
let quizDone = false;
document.querySelectorAll(".choices button").forEach(btn=>{
  btn.addEventListener("click", ()=>{
    if (quizDone) return;
    quizDone = true;
    const ans = btn.dataset.ans;
    const out = document.getElementById("quizMsg");
    if (ans==="A") out.textContent = "Chúc mừng nhận 10000000000000000000000 robux!";
    else if (ans==="B") out.textContent = "Chúc mừng nhận được 1 chiếc áo in hình Messi trong Roblox!";
    else if (ans==="C") out.textContent = "⚽️😆 Một quả bóng có mặt cười cực kỳ chế diễu!";
    else if (ans==="D") out.textContent = "Chúc mừng! Bạn đã nhận được một cái 'nice' từ Mbapacu!";
  });
});
