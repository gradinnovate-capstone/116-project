'use strict';
const byId = id => document.getElementById(id);
const flight = byId('flight');
const inputs = [...flight.querySelectorAll('input')];
const units = [' m/s', '°', ' m'];
function draw() {
  const [v, degrees, h] = inputs.map((input, i) => {
    input.previousElementSibling.value = input.value + units[i];
    return Number(input.value);
  });
  const a = degrees * Math.PI / 180;
  const vx = v * Math.cos(a), vy = v * Math.sin(a);
  const g = 9.81, net = 1.37, width = 2.74;
  const y = x => h + vy * x / vx - g * (x / vx) ** 2 / 2;
  const landing = vx * (vy + Math.sqrt(vy ** 2 + 2 * g * h)) / g;
  const hit = landing >= net && y(net) <= 0.1525;
  const end = hit ? net : Math.min(width, landing);
  const px = x => 32 + x * 180;
  const py = x => 257 - y(x) * 180;
  const points = Array.from({length: 101}, (_, i) => {
    const x = i * end / 100;
    return (i ? 'L' : 'M') + px(x) + ' ' + py(x);
  });
  byId('curve').setAttribute('d', points.join(' '));
  byId('ball').setAttribute('cx', px(end));
  byId('ball').setAttribute('cy', py(end));
  const result = landing < net ? '球落在發球端。' : hit ? '球碰到球網。' :
    landing > width ? '球飛出桌邊。' :
    landing >= 2 && landing <= 2.4 ? '球落在目標區內。' : '球已過網，落在目標區外。';
  const detail = hit ? '碰網高度 ' + y(net).toFixed(3) :
    landing > width ? '飛越桌邊時的高度 ' + y(width).toFixed(3) :
    '落點距離起點 ' + landing.toFixed(3);
  byId('outcome').textContent = result + detail + ' 公尺。';
}
flight.addEventListener('input', draw);
byId('keep').addEventListener('click', () => {
  byId('previous').setAttribute('d', byId('curve').getAttribute('d'));
  byId('comparison').textContent = '灰色虛線代表前一次的設定（' +
    [...flight.querySelectorAll('output')].map(o => o.value).join('、') + '）。' + byId('outcome').textContent;
});
flight.addEventListener('reset', () => {
  byId('previous').removeAttribute('d');
  byId('comparison').textContent = '';
  requestAnimationFrame(draw);
});
draw();
