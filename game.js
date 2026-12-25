{
const $ = i => document.getElementById(i), gl = $('gl'), panel = $('panel'), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const TYPES = { sedan: '세단', suv: 'SUV', mini: '경차', truck: '승합차' };
const COLORS = [['#f4f4f1', '흰색'], ['#33373d', '검정'], ['#9aa4ad', '은색'], ['#d8342b', '빨강'], ['#2f6fd4', '파랑'], ['#f7bd20', '노랑'], ['#3fae6b', '초록']];
const WISH = [
  { k: '문콕·수리비', g: '수리비', t: '수리비 폭탄 퇴치', f: 'AI 예상 수리비', d: '그래도 긁혔다면, 놀라기 전에 예상 수리비부터 확인하세요.' },
  { k: '억울한 사고', g: '억울함', t: '억울한 사고 퇴치', f: 'AI 사고 영상 분석', d: '그래도 사고가 났다면, 영상 속 경위를 AI가 정리해 드립니다.' },
  { k: '정비 깜빡', g: '깜빡', t: '정비 깜빡 퇴치', f: '내 차 관리', d: '엔진오일 언제 갈았더라? 신령님 대신 내 차 관리가 챙깁니다.' },
  { k: '출발하자마자 쿵', g: '쿵', t: '출발 직후 쿵 퇴치', f: '퀵부팅', d: '시동 걸고 기다릴 틈 없이, 빠르게 녹화를 시작합니다.' },
  { k: '도로 위 무법자', g: '무법자', t: '도로 무법자 퇴치', f: '퀵버튼', d: '그래도 만났다면, 맞서지 말고 퀵버튼. 한 번 눌러 그 순간을 녹화하세요.' },
  { k: '새는 기름값', g: '기름값', t: '새는 기름값 퇴치', f: '운행기록', d: '언제 얼마나 달렸는지, 운행기록에 다 남아 있습니다.' }];
/* 운세: 좋은 말만. 문장, 간식, 자리, 노래를 따로 섞어서 결과마다 달라짐 */
const SITE = 'https://fine-proto.github.io/FINE_Withdrawal/', QR = '1fd80be7f.1043c9c41.1748e085d.17416665d.175d96a5d.105250841.1fd55557f.c15900.fe30a731.19112776d.7fe05854.3a0d789d.187e445a8.e2defa0b.1cde2d0f2.1e2b3cacc.10d0cc5b1.11b873a6d.19c160df6.8967a7e.1351f26aa.1f0bdb401.17711949e.14affbe5e.16fd187f3.1d42d17.1fdaa5356.105d53b1c.17552b5f9.1751b7b99.175f6dc68.105238b94.1fcd987a2'; // 주소를 옮기면 둘 다 바꿔야 함
const FORTUNE = [
  '마트 입구 바로 앞자리가 기다렸다는 듯 비어 있겠습니다.', '가는 길마다 초록불이 반겨 주는 한 해입니다.', '옆자리에 반가운 사람이 자주 타겠습니다.', '창문을 여는 날마다 바람이 딱 좋겠습니다.',
  '우연히 들어간 길에서 단골 맛집을 만나겠습니다.', '양보 한 번이 따뜻한 손 인사로 돌아오겠습니다.', '세차한 다음 날마다 하늘이 맑겠습니다.', '드라이브 중에 좋은 소식이 도착하겠습니다.',
  '트렁크에 선물 실을 일이 많아지겠습니다.', '평소보다 일찍 도착해 커피 한 잔의 여유가 생기겠습니다.', '올해 떠나는 여행마다 사진이 잘 나오겠습니다.', '주차선 한가운데에 한 번에 쏙 들어가겠습니다.',
  '차 안에서 떠오른 생각이 큰 도움이 되겠습니다.', '고속도로가 유난히 한산한 날을 자주 만나겠습니다.', '차를 닦다가 잊고 있던 반가운 물건을 찾겠습니다.', '내비가 안내한 길에서 멋진 노을을 보겠습니다.',
  '"운전 참 편하게 한다"는 말을 자주 듣겠습니다.', '가족 모두가 웃으며 내리는 나들이가 이어지겠습니다.', '라디오를 켤 때마다 좋아하는 노래가 나오겠습니다.', '새로운 길이 새로운 인연으로 이어지겠습니다.'];
const SNACK = ['호두과자', '소떡소떡', '알감자', '핫바', '통감자', '군밤', '어묵', '식혜', '옥수수', '델리만쥬'], SPOT = ['기둥 옆 넓은 자리', '엘리베이터 앞', '벽 쪽 끝자리', '나무 그늘 아래', '양옆이 빈 자리', '출구 가까운 자리', '지하 1층', '햇살 드는 자리'], SONG = ['신나는 댄스곡', '잔잔한 발라드', '추억의 가요', '흥겨운 트로트', '경쾌한 밴드 음악', '포근한 재즈', '아이와 부르는 동요', '시원한 여름 노래'];
const any = a => Math.floor(Math.random() * a.length);
function draw4() { let last = -1; try { last = +localStorage.getItem('gosa-fortune') } catch (e) { } let i; do i = any(FORTUNE); while (i === last); try { localStorage.setItem('gosa-fortune', i) } catch (e) { } return [i, any(SNACK), any(SPOT), any(SONG)]; }
const init = () => ({ step: 0, type: 'mini', color: '#f7bd20', name: '', fed: false, bows: 0, held: 0, pour: [0, 0, 0, 0], fish: false, wish: -1, fort: null });
let S = init(), guest = false, muted = false, ac = null, charmBlob = null, cardBlob = null, running = false;

/* 소리 */
function tone(f, d, v = .25, type = 'sine') { if (muted) return; try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime; o.type = type; o.frequency.setValueAtTime(f, t); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + d) } catch (e) { } }
const gong = () => [98, 147, 203, 291].forEach((f, i) => tone(f, 2.4 - i * .4, .22 / (i + 1))), pop = () => { tone(520, .12, .2, 'triangle'); setTimeout(() => tone(780, .16, .2, 'triangle'), 90) };

/* 무대 */
let R; try { R = new THREE.WebGLRenderer({ canvas: gl, antialias: true, alpha: true }) } catch (e) { }
if (!R) panel.innerHTML = '<h1>3D 화면을 열 수 없습니다</h1><p>이 브라우저에서 3D 그래픽이 꺼져 있습니다. 크롬이나 사파리 최신 버전에서 다시 열어 주세요.</p>';
else {
R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; R.toneMapping = THREE.NoToneMapping;
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(40, 1, .1, 120), world = makeWorld(scene);
const table = makeTable(), straw = makeMat(), man = makeMan(), env = envelope(), ket = kettle(), fish = dryFish(), ghost = makeGhost(); let car, carType = '';
const TZ = 3.35; table.position.z = TZ; straw.position.z = 5.3; scene.add(table, straw, man, ghost); man.add(env, ket); scene.add(fish);
const puds = [0, 1, 2, 3].map(() => { const o = mesh(new THREE.CircleGeometry(1, 40), new THREE.MeshStandardMaterial({ color: '#fffaf0', roughness: .25 }), 0, .012, 0, scene); o.rotation.x = -Math.PI / 2; o.castShadow = false; return o; });
const waves = [0, 1].map(() => { const o = mesh(new THREE.RingGeometry(.9, 1, 48), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, depthWrite: false }), 0, .05, 0, scene); o.rotation.x = -Math.PI / 2; o.castShadow = o.receiveShadow = false; o.visible = false; return o; });
const stream = mesh(new THREE.BufferGeometry(), MILK, 0, 0, 0, scene); stream.frustumCulled = false; stream.visible = false;
const bits = Array.from({ length: 60 }, () => { const o = mesh(ball, MILK, 0, 0, 0, scene); o.visible = false; o.v = V3(0, 0, 0); o.life = 0; return o; });
const spray = (m, p, v, r, life) => { const o = bits.find(b => b.life <= 0); if (!o) return; o.material = m; o.position.copy(p); o.v.copy(v); o.scale.setScalar(r); o.life = life; o.visible = true; };

/* 사람 움직임: 목표를 정해 두면 부드럽게 따라감 */
const me = { path: [], ry: Math.PI, step: 0, ph: 0, amp: 0, want: { lean: 0, crouch: 0, look: 0, h: [null, null] }, now: { lean: 0, crouch: 0, look: 0, h: [[-15, 50, 4], [15, 50, 4]] }, done: null, bow: null };
const place = (x, z, ry) => { man.position.set(x, 0, z); man.rotation.y = me.ry = ry; me.path = []; me.amp = 0; me.done = null; me.bow = null; pose(); me.now = JSON.parse(JSON.stringify({ ...me.want, h: me.want.h.map((h, i) => h || [i ? 15 : -15, 50, 4]) })); };
const pose = (o = {}) => { me.want = { lean: 0, crouch: 0, look: 0, h: [null, null], ...o }; };
const walk = (pts, ry, done) => { me.path = pts.map(p => V3(p[0], 0, p[1])); me.end = ry; me.done = done; };
const local = v => { man.updateMatrixWorld(); return man.worldToLocal(v.clone()).toArray(); };
const turn = (a, b, k) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * k;
function moveMan(dt, t) {
  if (me.bow !== null) { man.userData.set(bowPose(me.bow, me.half)); return; }
  let go = 0; if (me.path.length) {
    const p = me.path[0], d = p.clone().sub(man.position); d.y = 0; const l = d.length(), s = Math.min(l, 2.3 * dt); if (l > .02) { man.position.addScaledVector(d.normalize(), s); if (l > .3 || me.path.length > 1) me.ry = Math.atan2(d.x, d.z); go = 1; const q = me.ph; me.ph += dt * 10; if (Math.floor(q / Math.PI) !== Math.floor(me.ph / Math.PI)) tone(150, .05, .05, 'triangle') }
    if (l <= .02 + s) { me.path.shift(); if (!me.path.length) { me.ry = me.end; const f = me.done; me.done = null; f && f(); } }
  }
  me.amp += (go - me.amp) * Math.min(1, dt * 12); man.rotation.y = turn(man.rotation.y, me.ry, Math.min(1, dt * 11));
  const k = Math.min(1, dt * 8), n = me.now, w = me.want; for (const a of ['lean', 'crouch', 'look']) n[a] += (w[a] - n[a]) * k;
  n.h.forEach((h, i) => { const s = i ? 1 : -1, g = w.h[i] || [s * 16, 50 + Math.sin(t * 2) * .6, 4 - Math.sin(me.ph + (i ? Math.PI : 0)) * 14 * me.amp]; for (let j = 0; j < 3; j++)h[j] += (g[j] - h[j]) * (w.h[i] ? k : Math.min(1, dt * 14)); });
  man.userData.set(standPose({ lean: n.lean, crouch: n.crouch, look: n.look, hands: n.h, walk: me.ph, amp: me.amp }));
}
/* 순서대로 이어지는 동작 */
let seq = []; const play = (...a) => { seq = a.map(([d, on, f]) => ({ d, on, f, t: 0 })); };
/* 카메라 */
const cam = { p: V3(0, 3, 10), l: V3(0, 1, 2), P: V3(0, 3, 10), Lk: V3(0, 1, 2) };
const shot = (p, l, cut) => { cam.P.set(...p); cam.Lk.set(...l); if (cut || calm) { cam.p.copy(cam.P); cam.l.copy(cam.Lk); } };
let dpr = 2, slow = 0; // 느린 기기에서는 해상도를 낮춤
const size = () => { const w = gl.clientWidth, h = gl.clientHeight; if (!w || !h) return; R.setPixelRatio(Math.min(devicePixelRatio || 1, dpr)); R.setSize(w, h, false); const a = w / h; camera.aspect = a; camera.fov = a > 1.2 ? 36 : Math.min(66, 2 * Math.atan(Math.tan(Math.PI / 10) * 1.2 / a) * 180 / Math.PI); camera.updateProjectionMatrix(); };
const ro = new ResizeObserver(() => { size(); if (running) R.render(scene, camera) }); ro.observe(gl);

function buildCar() {
  if (carType !== S.type) { if (car) { scene.remove(car); car.traverse(o => { if (o.geometry && o.geometry !== ball && o.geometry !== rod && o.geometry !== box && o.geometry !== tyre && o.geometry !== faceBall) o.geometry.dispose(); }) } car = makeCar(S.type); carType = S.type; scene.add(car); }
  car.userData.color(S.color); car.userData.plate.paint(S.name || '내 차');
}
const BITE = new THREE.Quaternion().setFromEuler(new THREE.Euler(-.42, 0, -.05));
const attach = () => { table.userData.pig.add(env); env.position.copy(table.userData.mouth); env.quaternion.copy(BITE); env.scale.setScalar(.3625); };
const ORDER = ['LF', 'LB', 'RB', 'RF'], WN = ['왼쪽 앞바퀴', '왼쪽 뒷바퀴', '오른쪽 뒷바퀴', '오른쪽 앞바퀴'];
function milk(i, on) { const w = car.userData.wheels[ORDER[i]], g = S.pour[i]; w.milk.forEach((m, k) => { const u = ease(clamp(g * 11 - k * .55)); m.scale.set(.036 * u + .001, .098 * u + .001, .098 * u + .001); }); puds[i].position.set(w.x * (car.userData.s.W / 2 + .12), .012 + i * .001, w.z); puds[i].scale.set(.62 * g + .001, .8 * g + .001, 1); const f = g >= 1 ? 2 : on ? 1 : 0, q = Math.round(g * 6); if (w.f !== f || w.q !== q) { w.f = f; w.q = q; w.tx.paint(g, on); } }

/* 화면 조작 */
const btn = (t, f, id = 'next') => { const b = document.createElement('button'); b.type = 'button'; b.className = 'go'; b.id = id; b.textContent = t; b.onclick = f; panel.append(b); return b; };
const say = (h, p) => { panel.innerHTML = `<h2 id="pt">${h}</h2><p id="pp">${p}</p>`; }, next = () => go(S.step + 1);
/* 안내 문구가 한 줄이든 두 줄이든 하단 영역 높이가 같도록, 가장 긴 문구 기준으로 자리를 미리 잡아 둠 */
const LONG = { h: ['돼지 입에 봉투를 물려 주세요', '두 번 반, 절을 다 올렸습니다', '북어가 두 눈 뜨고 지킵니다', '차 손에 북어를 걸어 주세요'], p: ['이마가 땅에 닿을 때까지 꾹 누르세요. 오래 숙일수록 정성이 올라갑니다.', '명주실 감은 북어를 사이드미러에 걸면 차가 직접 들고 있습니다.', '게이지가 가득 찰 때까지 누르고 계세요. 손을 떼면 멈춥니다.', '막걸리는 바퀴만 마셨습니다. 운전자는 절대 안 됩니다.', '아직 이마가 안 닿았어요. 끝까지 꾹 눌러 주세요.'] };
const fitPanel = () => {
  const c = getComputedStyle(panel), w = panel.clientWidth - parseFloat(c.paddingLeft) - parseFloat(c.paddingRight); if (w <= 0) return;
  const top = (tag, list) => { const e = document.createElement(tag); e.setAttribute('aria-hidden', 'true'); e.style.cssText = `position:absolute;left:0;top:0;visibility:hidden;min-height:0;width:${w}px`; panel.append(e); let m = 0; for (const s of list) { e.textContent = s; m = Math.max(m, e.getBoundingClientRect().height); } e.remove(); return Math.ceil(m) + 'px'; };
  const h = top('h2', LONG.h), p = top('p', LONG.p); panel.style.setProperty('--hh', h); panel.style.setProperty('--ph', p);
};
fitPanel(); addEventListener('resize', fitPanel); if (document.fonts) { document.fonts.ready.then(fitPanel); document.fonts.addEventListener?.('loadingdone', fitPanel); }
function hold(b, dn, up) {
  for (const e of [b, gl]) { e.onpointerdown = v => { v.preventDefault(); b.focus({ preventScroll: true }); try { e.setPointerCapture(v.pointerId) } catch (_) { } dn(); }; e.onpointerup = e.onpointercancel = e.onlostpointercapture = up; e.oncontextmenu = v => v.preventDefault(); }
  b.onkeydown = v => { if (v.key === ' ' || v.key === 'Enter') { v.preventDefault(); if (!v.repeat) dn(); } }; b.onkeyup = up; b.onblur = up;
}
let act = null, mood = 'norm';
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');

const STEPS = [
function intro() {
  mood = 'happy'; place(1.75, 4.25, -.12); pose({ h: [null, [22, 112, 8]] }); man.userData.face('happy');
  panel.innerHTML = '<h1>온라인 자동차 고사</h1><p>친구야, 네 차 고사 지냈어? 1분이면 됩니다.</p>'; btn('고사 지내러 가기', () => { gong(); next(); });
  act = (dt, t) => { const a = calm ? .3 : Math.sin(t * .28) * .5; shot([Math.sin(a) * 9.4, 3.1, 1.6 + Math.cos(a) * 8.4], [.25, 1.5, 1.9]); me.want.h[1] = [22 + Math.sin(t * 7) * 5, 112, 8]; };
},
function pick() {
  mood = 'norm'; man.visible = false; let yaw = -.5, spin = 0, on = false, x = 0; const sway = t => calm ? 0 : Math.sin(t * .7) * .22;
  panel.innerHTML = `<h2>어떤 차를 모시나요?</h2><div class="row" id="ty">${Object.entries(TYPES).map(([k, v]) => `<button type="button" data-k="${k}" aria-pressed="${k === S.type}">${v}</button>`).join('')}</div><div class="row sw" id="co">${COLORS.map(c => `<button type="button" data-k="${c[0]}" aria-label="${c[1]}" aria-pressed="${c[0] === S.color}" style="--c:${c[0]}"></button>`).join('')}</div><label for="nick">별명<input id="nick" maxlength="7" autocomplete="off" placeholder="예: 붕붕이"></label>`;
  $('nick').value = S.name; $('nick').oninput = e => { S.name = e.target.value.trim(); car.userData.plate.paint(S.name || '내 차'); };
  let hop = 0; for (const [id, key] of [['ty', 'type'], ['co', 'color']]) $(id).onclick = e => { const b = e.target.closest('button'); if (!b) return; S[key] = b.dataset.k; for (const x of $(id).children) x.setAttribute('aria-pressed', x === b); buildCar(); hop = 1; pop(); };
  btn('이 차로 고사 지내기', next);
  gl.onpointerdown = e => { on = true; x = e.clientX; try { gl.setPointerCapture(e.pointerId) } catch (_) { } }; gl.onpointermove = e => { if (on) { spin += (e.clientX - x) * .012; x = e.clientX; } }; gl.onpointerup = gl.onpointercancel = () => { on = false; };
  act = (dt, t) => { shot([0, 1.95, 7], [0, .92, 0]); hop = Math.max(0, hop - dt * 2.6); car.rotation.y = yaw + spin + sway(t); car.position.y = Math.sin(hop * Math.PI) * .28; };
},
function feed() {
  const hold2 = [[-11, 68, 22], [11, 68, 22]]; mood = S.fed ? 'happy' : 'norm'; place(0, 5.15, Math.PI); man.userData.face(S.fed ? 'happy' : 'norm'); if (!S.fed) pose({ h: hold2 }); shot([4.4, 1.85, 5.75], [0, 1.0, 4.08]);
  const ok = () => { say('돼지가 흐뭇해합니다', '시작이 좋습니다.'); btn('이제 절할 차례', next); }; if (S.fed) { ok(); return; }
  say('돼지 입에 봉투를 물려 주세요', '정성껏 준비한 무사고 봉투입니다.'); const b = btn('봉투 물려 드리기', () => {
    b.disabled = true; gl.onclick = null; walk([[0, 4.54]], Math.PI, () => {
      // 봉투가 앞에서 곧장 입으로 들어가고, 손은 끝까지 봉투 양 끝을 잡고 있음
      const pig = table.userData.pig; scene.updateMatrixWorld(true); scene.attach(env); const p0 = env.position.clone(), q0 = env.quaternion.clone(), end = pig.localToWorld(table.userData.mouth.clone()), mid = end.clone().add(V3(0, .035, .24)); let u = 0, bite = -1;
      pose({ lean: .72, h: me.now.h.map(h => [...h]) });
      act = dt => {
        if (u < 1) {
          u = Math.min(1, u + dt / 1.35); const a = ease(clamp(u / .58)), c = ease(clamp((u - .5) / .5)); env.position.copy(p0).lerp(mid, a).lerp(end, c); env.quaternion.copy(q0).slerp(BITE, Math.max(a * .5, c));
          const e = local(env.position); [-1, 1].forEach((k, i) => { const h = [e[0] + k * 14, e[1] - 1, e[2] - 5]; me.want.h[i] = h; me.now.h[i] = [...h]; });
          if (u >= 1) { S.fed = true; attach(); bite = 0; table.userData.face.paint(1); mood = 'happy'; man.userData.face('happy'); pop(); const h = me.now.h; pose({ lean: .45, h: [[h[0][0] - 7, h[0][1], h[0][2] - 9], [h[1][0] + 7, h[1][1], h[1][2] - 9]] }); play([.4], [.05, () => { pose(); walk([[0, 5.15]], Math.PI, null); }], [.7], [.05, ok]); }
        }
        if (bite >= 0 && bite < 1) { bite = Math.min(1, bite + dt * 2.6); pig.scale.set(1 + Math.sin(bite * Math.PI) * .05, 1 - Math.sin(bite * Math.PI) * .09, 1); }
      };
    });
  }, 'feed'); gl.onclick = () => b.click();
},
function bow() {
  mood = 'pray'; place(0, 5.55, Math.PI); man.userData.face('pray'); shot([2.05, 3.3, 9.9], [.05, .95, 3]);
  let p = 0, down = false, hit = false, wait = false, at = 0, ring = 9; me.half = S.bows === 2;
  say('', ''); const b = btn('', null, 'bow'); b.classList.add('gauge'); const H = $('pt'), T = $('pp');
  const label = () => { const h = me.half = S.bows === 2; if (S.bows >= 3) { H.textContent = '두 번 반, 절을 다 올렸습니다'; T.textContent = '신령님이 고개를 끄덕이십니다.'; b.hidden = true; mood = 'happy'; if (!$('next')) btn('막걸리 뿌리러 가기', next); return; } H.textContent = ['첫 번째 큰절', '두 번째 큰절', '마지막은 반절'][S.bows]; T.textContent = h ? '허리만 깊이 숙입니다. 꾹 눌러 주세요.' : '이마가 땅에 닿을 때까지 꾹 누르세요. 오래 숙일수록 정성이 올라갑니다.'; b.textContent = h ? '꾹 눌러서 반절하기' : '꾹 눌러서 큰절하기'; }; label();
  hold(b, () => { if (S.bows >= 3 || wait) return; down = true; T.textContent = me.half ? '허리를 깊이 숙이는 중입니다.' : '손을 모으고, 무릎 꿇고, 이마까지.'; }, () => { if (!down) return; down = false; if (hit) { wait = true; S.held += Math.min(at, 3); } else T.textContent = me.half ? '조금만 더 숙여 주세요.' : '아직 이마가 안 닿았어요. 끝까지 꾹 눌러 주세요.'; });
  act = dt => {
    const h = me.half; p = down ? Math.min(1, p + dt / (h ? .8 : 1.5)) : Math.max(0, p - dt / (h ? .7 : 1.15)); if (hit && down) at += dt;
    if (p >= 1 && !hit) { hit = true; at = 0; gong(); T.textContent = h ? '좋습니다. 손을 떼면 일어납니다.' : '이마가 닿았습니다. 손을 떼면 일어납니다.'; if (!h) ring = 0; }
    if (p <= 0 && hit) { hit = wait = false; S.bows++; pop(); label(); }
    me.bow = p; car.rotation.x = ease(p) * .045; car.position.y = -ease(p) * .03; b.style.setProperty('--g', (p * 100).toFixed(1) + '%');
    ring += dt; waves.forEach((w, i) => { const u = (ring - i * .2) / .9; w.visible = u > 0 && u < 1; w.position.z = 5; w.scale.setScalar(.2 + u * 1.1); w.material.opacity = clamp(1 - u); });
  };
},
function pour() {
  mood = 'happy'; const W = car.userData.s.W, spot = i => { const w = car.userData.wheels[ORDER[i]]; return { w, x: w.x * (W / 2 + 1.06), z: w.z, ry: -w.x * Math.PI / 2 }; };
  let i = S.pour.findIndex(v => v < 1), down = false, busy = false, tilt = 0, clock = 0; const all = i < 0; if (all) i = 3;
  say('', ''); const b = btn('', null, 'po'); b.classList.add('gauge');
  const view = () => { const s = spot(i); shot([s.w.x * (W / 2 + 1.75), 1.7, s.z + 3.9], [s.w.x * (W / 2 + .22), .86, s.z]); };
  const label = () => { const g = S.pour[i]; b.style.setProperty('--g', g * 100 + '%'); b.textContent = g >= 1 ? '가득 찼습니다' : g > 0 ? `꾹 누르고 계세요 ${Math.floor(g * 100)}%` : '꾹 눌러서 막걸리 붓기'; };
  const title = () => { $('pt').textContent = `${WN[i]}에 막걸리를`; $('pp').textContent = '게이지가 가득 찰 때까지 누르고 계세요. 손을 떼면 멈춥니다.'; label(); };
  const fin = () => { $('pt').textContent = '네 바퀴 모두 얼큰합니다'; $('pp').textContent = '막걸리는 바퀴만 마셨습니다. 운전자는 절대 안 됩니다.'; b.hidden = true; busy = true; man.userData.face('happy'); btn('북어 걸러 가기', next); };
  const s0 = spot(i); place(s0.x, s0.z + (all ? 0 : 1.1), s0.ry); man.userData.face('norm'); view(); title(); if (all) fin(); else { busy = true; walk([[s0.x, s0.z]], s0.ry, () => { busy = false; }); }
  hold(b, () => { down = true; }, () => { down = false; });
  act = (dt, t) => {
    const on = down && !busy, s = spot(i); tilt += ((on ? 1 : 0) - tilt) * Math.min(1, dt * 8);
    pose({ lean: tilt * .1, look: tilt * .2, h: [[-8 - tilt * 4, 60 + tilt * 2, 24 + tilt * 4], [4, 82 + tilt * 6, 25 + tilt * 6]] });
    if (tilt > .82 && on) {
      const a = ket.userData.tip.getWorldPosition(V3()), e = V3(s.w.x * (W / 2 + .02), .76, s.z), m = V3(lerp(a.x, e.x, .75), a.y + .02, s.z); stream.geometry.dispose(); stream.geometry = new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(a, m, e), 12, .03 + Math.sin(t * 40) * .003, 8); stream.visible = true;
      if (Math.random() < dt * 34) spray(MILK, e, V3(s.w.x * Math.random() * 1.3, 1 + Math.random() * 1.4, (Math.random() - .5) * 2.2), .012 + Math.random() * .02, .7);
      S.pour[i] = Math.min(1, S.pour[i] + dt / 1.8); clock += dt; if (clock > .12) { clock = 0; tone(260 + S.pour[i] * 300 + Math.random() * 70, .1, .09); } label(); milk(i, 1);
      if (S.pour[i] >= 1) {
        busy = true; down = false; pop(); if (S.pour.every(v => v >= 1)) { gong(); play([.5], [.1, fin]); }
        else play([.6], [.1, () => { const o = spot(i); i = S.pour.findIndex(v => v < 1); const n = spot(i), B = -car.userData.s.L - 1; view(); title(); walk(o.w.x !== n.w.x ? [[o.x, B], [n.x, B], [n.x, n.z]] : [[n.x, n.z]], n.ry, () => { busy = false; }); }]);
      }
    } else { stream.visible = false; if (!busy) milk(i, 0); }
  };
},
function hang() {
  const m = car.userData.mirror, a = -Math.PI / 2 - .12, far = [m.x + 1.15, m.z - .1], near = [m.x + .66, m.z - .08]; mood = S.fish ? 'happy' : 'norm'; place(...far, a); man.userData.face(S.fish ? 'happy' : 'norm'); shot([m.x + 1.1, 1.75, m.z + 5], [m.x * .72, 1.0, m.z]);
  const up = () => pose({ h: [[-20, 112, 8], [20, 112, 8]] }), ok = () => { say('북어가 두 눈 뜨고 지킵니다', '액운은 북어 눈을 피해 다닌다고 합니다.'); btn('마지막, 액운 쫓기', next); }; if (S.fish) { up(); ok(); return; }
  pose({ h: [null, [12, 90, 25]] }); say('차 손에 북어를 걸어 주세요', '명주실 감은 북어를 사이드미러에 걸면 차가 직접 들고 있습니다.');
  const b = btn('북어 걸기', () => { b.disabled = true; gl.onclick = null; walk([near], a, () => { const q = local(V3(m.x, m.y - .02, m.z)); pose({ lean: .35, h: [null, [q[0], q[1] - 2, q[2] - 4]] }); play([.8], [.3, () => { S.fish = true; swing = 1; mood = 'happy'; man.userData.face('happy'); gong(); }], [.1, () => { pose(); walk([far], a, up); }], [.9], [.05, ok]); }); }, 'fi'); gl.onclick = () => b.click();
},
function wish() {
  const top = car.userData.s.top; mood = 'scare'; place(1.75, 2.75, 0); man.rotation.y = me.ry = Math.atan2(-1.75, -2.1); man.userData.face('norm'); shot([-1.5, 2.15, 8.6], [.25, 1.55, 1]); let out = 0; const G = V3(0, top + .78, .8);
  ghost.userData.t.paint(S.wish < 0 ? '액운' : WISH[S.wish].g); pose({ h: [[-8, 62, 18], [14, 62, 16]] });
  panel.innerHTML = `<h2>올해 꼭 막고 싶은 액운은?</h2><div id="wishes">${WISH.map((w, i) => `<button type="button" data-i="${i}" aria-pressed="${i === S.wish}">${w.k}</button>`).join('')}</div>`; let going = false;
  const b = btn('팥 뿌려서 쫓아내기', () => {
    if (going) return; going = true; b.disabled = true; man.userData.face('shout'); pose({ lean: -.25, h: [[-14, 92, 22], [22, 104, -12]] });
    play([.45], [.16, () => { pose({ lean: .5, h: [[-16, 56, 2], [9, 94, 34]] }); tone(420, .3, .2, 'triangle'); }], [.42, () => { const h = man.userData.hands[1].getWorldPosition(V3()), T = .42; for (let i = 0; i < 46; i++) spray(mat('#8e1f1a', .5), h, V3((G.x - h.x) / T, (G.y - h.y) / T + 4.9 * T, (G.z - h.z) / T).add(V3((Math.random() - .5) * 1.5, (Math.random() - .5) * 1.5, (Math.random() - .5) * 1.2)), .026 + Math.random() * .014, 1.4); }], [1.25, () => { out = .001; gong(); mood = 'happy'; man.userData.face('happy'); pose({ h: [[-20, 112, 8], [20, 112, 8]] }); }], [.1, next]);
  }, 'next'); b.disabled = S.wish < 0;
  $('wishes').onclick = e => { const x = e.target.closest('button'); if (!x || going) return; S.wish = +x.dataset.i; for (const c of $('wishes').children) c.setAttribute('aria-pressed', c === x); ghost.userData.t.paint(WISH[S.wish].g); pop(); b.disabled = false; };
  act = (dt, t) => { if (out) out += dt; const u = out * out; ghost.position.set(G.x - u * 3.2, G.y + (out ? u * 3.5 : Math.sin(t * 2.2) * .1), G.z - u * 3); ghost.rotation.set(0, out ? out * 11 : Math.sin(t * 1.3) * .2, out * 1.5); ghost.scale.setScalar(Math.max(.01, 1 - out * .62)); };
}];

/* 매 프레임 */
let last = 0, swing = 0, raf = 0;
function tick(t) {
  raf = running ? requestAnimationFrame(tick) : 0; const gap = t - last, dt = Math.min(gap / 1000 || 0, .05); if (dpr > 1 && gap < 500) { slow = slow * .97 + gap * .03; if (slow > 42) { dpr = Math.max(1, dpr - .5); slow = 20; size(); } } last = t; t /= 1000;
  if (seq.length) { const s = seq[0]; if (!s.t && s.on) s.on(); s.t += dt; if (seq[0] === s && s.t >= s.d) seq.shift(); }
  if (act) act(dt, t); if (!running) return; moveMan(dt, t);
  if (S.step === 2 && env.parent === man) { const h = man.userData.hands; env.position.copy(h[0].position).lerp(h[1].position, .5); env.position.z += 5; env.position.y += 5; env.rotation.set(-.12, 0, 0); }
  if (ket.visible) { const T = clamp((me.now.h[1][1] - 82) / 6); ket.position.copy(man.userData.hands[1].position); ket.rotation.set(T * .52, 0, 0); ket.userData.K.position.set(0, -23 + T * 5.4, T * 9.6); }
  if (fish.visible) { const m = car.userData.mirror; if (S.fish) { swing = Math.max(0, swing - dt * .5); fish.position.set(m.x, m.y - .02, m.z + .02); fish.rotation.set(0, .25, Math.sin(t * 7) * swing * .5); } else { man.userData.hands[1].getWorldPosition(fish.position); fish.rotation.set(0, .3, Math.sin(t * 3) * .06); } }
  for (const o of bits) if (o.life > 0) { o.life -= dt; o.v.y -= 9.8 * dt; o.position.addScaledVector(o.v, dt); if (o.position.y < .02) { o.position.y = .02; o.v.set(0, 0, 0); } if (o.life <= 0) o.visible = false; }
  const c = t % 3.7; car.userData.mood(mood, mood === 'norm' && c < .13 ? 1 : 0); if (mood === 'scare') car.position.x = Math.sin(t * 60) * .012; else car.position.x = 0;
  table.userData.flames.forEach((f, i) => { f.scale.y = .075 * (1 + Math.sin(t * 13 + i * 2) * .16); });
  const k = 1 - Math.exp(-dt * 4.2); cam.p.lerp(cam.P, k); cam.l.lerp(cam.Lk, k); camera.position.copy(cam.p); camera.lookAt(cam.l); R.render(scene, camera);
}
const start3 = () => { if (!running) { running = true; last = performance.now(); raf = requestAnimationFrame(tick); } }, stop3 = () => { running = false; cancelAnimationFrame(raf); };
function go(n) {
  const cut = $('game').hidden || !running; seq = []; act = null; me.bow = null; S.step = n; for (const e of ['onpointerdown', 'onpointermove', 'onpointerup', 'onpointercancel', 'onlostpointercapture', 'oncontextmenu', 'onclick']) gl[e] = null;
  if (n >= STEPS.length) { end(); return; } $('end').hidden = true; $('game').hidden = false; buildCar(); car.rotation.set(0, 0, 0); car.position.set(0, 0, 0); man.visible = true; man.userData.face('norm'); stream.visible = false; waves.forEach(w => w.visible = false); bits.forEach(b => { b.life = 0; b.visible = false; });
  table.userData.pig.scale.set(1, 1, 1); table.visible = n === 0 || n === 2 || n === 3; straw.visible = n !== 1 && n < 5; ghost.visible = n === 6; ket.visible = n === 4; fish.visible = n === 5 || n === 6;
  const E = n === 0 || S.fed || n > 2; if (E) { attach(); } else { man.add(env); env.scale.setScalar(25); } table.userData.face.paint(E ? 1 : 0); env.visible = n !== 1;
  for (let i = 0; i < 4; i++) { car.userData.wheels[ORDER[i]].f = -1; milk(i, 0); }
  $('dots').innerHTML = STEPS.map((_, i) => `<li class="${i <= n ? 'on' : ''}"></li>`).join(''); STEPS[n](); size(); if (cut) { if (act) act(0, 0); cam.p.copy(cam.P); cam.l.copy(cam.Lk); } start3();
}

/* 부적과 결과 */
const score = () => S.sc || Math.min(100, Math.round(74 + S.held * 6));
function portrait() { // 차만 투명 배경으로 찍기
  const o = document.createElement('canvas'); o.width = 960; o.height = 660; let r;
  try { r = new THREE.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true }) } catch (e) { return o; }
  const p = new THREE.Scene(), c = makeCar(S.type); c.userData.color(S.color); c.userData.plate.paint(S.name || '내 차'); c.userData.mood('happy', 0); c.rotation.y = -.42; p.add(c, new THREE.HemisphereLight('#ffffff', '#b9b3a4', 2.1)); const l = new THREE.DirectionalLight('#fff1d8', 2.5); l.position.set(-5, 10, 8); p.add(l);
  r.setPixelRatio(1); r.setSize(960, 660, false); const k = new THREE.PerspectiveCamera({ sedan: 21, suv: 21.5, mini: 18.5, truck: 22 }[S.type], 960 / 660, .1, 50); k.position.set(0, 1.75, 9.2); k.lookAt(0, .98, 0); r.render(p, k); o.getContext('2d').drawImage(r.domElement, 0, 0); r.dispose(); r.forceContextLoss(); return o;
}
async function charm() {
  const w = 720, h = 1120, c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), W = WISH[S.wish], nm = S.name || '내 차', D = '"East Sea Dokdo","Black Han Sans",cursive', B = '"Black Han Sans",sans-serif';
  try { await Promise.race([Promise.all([document.fonts.load('90px "East Sea Dokdo"', '무사고' + W.t), document.fonts.load('40px "Black Han Sans"', nm + '정성점파인뷰2027정미년고사는마음이기록은가네차도지내자QR을찍으면바로시작,1분끝 ' + score())]), new Promise(r => setTimeout(r, 3000))]) } catch (e) { }
  const pic = portrait(); g.fillStyle = '#ffd43b'; g.fillRect(0, 0, w, h); g.fillStyle = '#f3bd22'; for (let i = 0; i < 46; i++)g.fillRect(0, i * 25 + (i * 7 % 11), w, 1.5);
  g.strokeStyle = g.fillStyle = '#c9241b'; g.lineCap = g.lineJoin = 'round'; g.lineWidth = 12; g.strokeRect(30, 30, w - 60, h - 60); g.lineWidth = 4; g.strokeRect(50, 50, w - 100, h - 100); g.textAlign = 'center'; g.font = '34px ' + B; g.fillText('2027 정미년', w / 2, 112);
  g.lineWidth = 11; g.beginPath(); g.arc(w / 2, 170, 26, 0, 7); g.moveTo(w / 2, 196); g.lineTo(w / 2, 228); for (const d of [-1, 1]) { g.moveTo(w / 2 + d * 26, 170); g.lineTo(w / 2 + d * 110, 170); g.lineTo(w / 2 + d * 110, 228); g.lineTo(w / 2 + d * 170, 228); g.lineTo(w / 2 + d * 170, 150); g.lineTo(w / 2 + d * 230, 150); g.lineTo(w / 2 + d * 230, 300); g.moveTo(w / 2 + d * 270, 360); for (let y = 360; y < 790; y += 54)g.quadraticCurveTo(w / 2 + d * 220, y + 27, w / 2 + d * 270, y + 54); } g.stroke();
  g.font = '250px ' + D; g.fillText('무사고', w / 2, 440); g.drawImage(pic, w / 2 - 245, 462, 490, 337); g.fillStyle = '#c9241b'; let z = 118; g.font = z + 'px ' + D; while (g.measureText(W.t).width > 560) g.font = (z -= 4) + 'px ' + D; g.fillText(W.t, w / 2, 898);
  g.fillRect(110, 932, 500, 66); g.fillStyle = '#ffd43b'; g.font = '36px ' + B; g.fillText(`정성 ${score()}점`, w / 2, 978); g.fillStyle = INK; g.font = '26px ' + B; g.fillText('고사는 마음이, 기록은 파인뷰가', w / 2, 1042);
  $('charm').src = $('charm2').src = c.toDataURL('image/png'); $('charm').alt = `${nm}의 무사고 부적. ${W.t}, 정성 ${score()}점`; c.toBlob(b => { charmBlob = b; }, 'image/png');
  // 공유용: 부적 아래에 초대 문구와 QR
  const k = document.createElement('canvas'); k.width = w; k.height = h + 210; const x = k.getContext('2d'); x.drawImage(c, 0, 0); x.fillStyle = '#c9241b'; x.fillRect(0, h, w, 210); x.fillStyle = '#fff'; x.fillRect(30, h + 20, 170, 170); x.fillStyle = INK; const rows = QR.split('.'), n = rows.length, u = 5, o = (170 - n * u) / 2; rows.forEach((r, i) => { const v = parseInt(r, 16).toString(2).padStart(n, '0'); for (let j = 0; j < n; j++)if (v[j] === '1') x.fillRect(30 + o + j * u, h + 20 + o + i * u, u, u); });
  x.textAlign = 'left'; x.fillStyle = '#ffd43b'; x.font = '46px ' + B; x.fillText('네 차도 고사 지내자', 228, h + 82); x.fillStyle = '#fff'; x.font = '27px ' + B; x.fillText('QR을 찍으면 바로 시작, 1분이면 끝', 228, h + 126); x.font = '600 21px "IBM Plex Sans KR",sans-serif'; x.fillText(SITE.replace('https://', '').replace(/\/$/, ''), 228, h + 166); k.toBlob(b => { cardBlob = b; }, 'image/jpeg', .9);
}
function end() {
  stop3(); if (!S.fort) S.fort = draw4(); const p = score(), W = WISH[S.wish], nm = S.name || '내 차', f = S.fort; $('game').hidden = true; $('end').hidden = false; scrollTo(0, 0);
  $('rank').textContent = p >= 95 ? '신령님이 감동하셨습니다' : p >= 84 ? '돼지머리가 흐뭇해합니다' : '속전속결, 그래도 통했습니다'; $('say').textContent = `${nm}의 액운이 물러갔습니다. 정성 ${p}점.`; $('feat').innerHTML = `<b>${W.f}</b> ${W.d}`; $('fline').textContent = FORTUNE[f[0]];
  $('items').innerHTML = [['행운의 간식', SNACK[f[1]]], ['행운의 주차 자리', SPOT[f[2]]], ['행운의 차 안 음악', SONG[f[3]]]].map(a => `<div><dt>${a[0]}</dt><dd>${a[1]}</dd></div>`).join(''); $('note').textContent = ''; $('acts').hidden = guest; $('join').hidden = !guest; $('zoomt').hidden = guest; if (guest) { $('rank').textContent = `친구가 보낸 ${nm === '내 차' ? '자동차' : nm} 부적`; $('say').textContent = `${W.t}, 정성 ${p}점. 네 차도 1분이면 고사 끝!`; } $('rank').focus({ preventScroll: true }); charm();
}
$('mute').onclick = e => { muted = !muted; e.target.textContent = muted ? '소리 꺼짐' : '소리 켜짐'; e.target.setAttribute('aria-pressed', muted); };
$('zoom').onclick = () => $('big').showModal(); $('bx').onclick = () => $('big').close(); $('big').onclick = e => { if (e.target === $('big')) $('big').close(); };
$('again').onclick = () => { S = init(); charmBlob = cardBlob = null; go(1); };
/* 공유 링크: 결과를 주소 뒤(#)에 담아, 받은 사람에게 같은 부적을 보여 줌 */
const pack = () => SITE + '#gosa=' + [Object.keys(TYPES).indexOf(S.type), COLORS.findIndex(c => c[0] === S.color), S.wish, score(), ...S.fort, encodeURIComponent(S.name).replace(/\./g, '%2E')].join('.');
function unpack() {
  const m = /^#gosa=(\d)\.(\d)\.(\d)\.(\d+)\.(\d+)\.(\d+)\.(\d+)\.(\d+)\.(.*)$/.exec(location.hash); if (!m) return null; const v = m.slice(1, 9).map(Number), T = Object.keys(TYPES)[v[0]], C = COLORS[v[1]]; let n = ''; try { n = decodeURIComponent(m[9]).trim().slice(0, 7) } catch (e) { }
  if (!T || !C || !WISH[v[2]] || !FORTUNE[v[4]] || !SNACK[v[5]] || !SPOT[v[6]] || !SONG[v[7]]) return null; return { ...init(), step: STEPS.length, type: T, color: C[0], name: n, wish: v[2], sc: Math.min(100, Math.max(74, v[3])), fort: v.slice(4, 8) };
}
const words = () => `우리 ${S.name || '차'} 고사 지냈다! "${WISH[S.wish].t}" 부적 받았어.\n운전 운세: ${FORTUNE[S.fort[0]]}\n\n내 차도 고사 지내러 가기\n${pack()}`;
const copy = async t => { try { await navigator.clipboard.writeText(t); return true } catch (e) { return false } };
$('share').onclick = async () => {
  const t = words(), f = cardBlob && new File([cardBlob], 'musago-charm.jpg', { type: 'image/jpeg' }); const c = copy(t);
  if (f && navigator.canShare && navigator.canShare({ files: [f] })) { try { await navigator.share({ files: [f], text: t }); $('note').textContent = '문구나 링크가 빠졌다면 대화창에 붙여 넣으세요. 이미 복사해 두었습니다.'; } catch (e) { $('note').textContent = e.name === 'AbortError' ? '' : '공유 창을 열지 못했습니다. 문구와 링크는 복사해 두었습니다.'; } }
  else $('note').textContent = await c ? '이 브라우저는 이미지를 함께 보낼 수 없어 문구와 링크를 복사했습니다. 링크를 열면 부적이 보입니다.' : t;
};
$('join').onclick = () => { try { history.replaceState(null, '', location.pathname + location.search) } catch (e) { } S = init(); guest = false; charmBlob = cardBlob = null; gong(); go(1); };
const invited = () => { const v = unpack(); if (!v) return false; S = v; guest = true; go(S.step); return true; }; addEventListener('hashchange', invited);
const saved = ok => { $('note').textContent = ok ? '부적을 저장했습니다.' : '저장이 안 되면 부적을 눌러 크게 연 뒤 길게 눌러 저장하세요.'; };
{ $('save').hidden = false; $('save').onclick = () => { if (!charmBlob) return; const u = URL.createObjectURL(charmBlob), a = document.createElement('a'); a.href = u; a.download = 'musago-charm.png'; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 10000); saved(0); }; }
/* 글꼴이 도착하면 3D 글자를 다시 그림 */
document.fonts.load('40px "Black Han Sans"', '경2027 무사고 기원축막걸리').then(() => { world.banner.paint(); env.userData.t.paint(); }).catch(() => { }); document.fonts.addEventListener && document.fonts.addEventListener('loadingdone', () => { car && car.userData.plate.paint(S.name || '내 차'); if (S.step === 6) ghost.userData.t.paint(S.wish < 0 ? '액운' : WISH[S.wish].g); });
if (!invited()) go(0);
}
}
