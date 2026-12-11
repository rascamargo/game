const boardSize = 5;
const center = Math.ceil(boardSize / 2);
const directions = {
  up: [-1, 0],
  left: [0, -1],
  down: [1, 0],
  right: [0, 1],
};
const keyboardDirections = new Map([
  ['ArrowUp', 'up'],
  ['ArrowLeft', 'left'],
  ['ArrowDown', 'down'],
  ['ArrowRight', 'right'],
]);

const piece = document.querySelector('.piece');
const position = document.querySelector('.position');
let row = center;
let column = center;

function renderPosition() {
  piece.style.setProperty('--row', row);
  piece.style.setProperty('--column', column);
  position.textContent = `Linha ${row}, coluna ${column}`;
}

function move(direction) {
  const [vertical, horizontal] = directions[direction];
  const nextRow = Math.max(1, Math.min(boardSize, row + vertical));
  const nextColumn = Math.max(1, Math.min(boardSize, column + horizontal));
  if (nextRow === row && nextColumn === column) return;

  row = nextRow;
  column = nextColumn;
  renderPosition();
}

for (const button of document.querySelectorAll('[data-move]')) {
  button.addEventListener('click', () => move(button.dataset.move));
}

document.querySelector('.reset').addEventListener('click', () => {
  row = center;
  column = center;
  renderPosition();
});

document.addEventListener('keydown', event => {
  const direction = keyboardDirections.get(event.key);
  if (!direction || event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;

  event.preventDefault();
  move(direction);
});

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js').catch(error => {
    console.warn('O cache para uso offline está indisponível.', error);
  });
}
