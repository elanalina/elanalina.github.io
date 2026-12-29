/* The engraving is the dataset. Plot one circle per sample, with the
 * area of the circle proportional to the darkness of the sampled ink. */
(function () {
  'use strict';
  const plate = document.querySelector('.bloom');
  const image = plate.querySelector('img');
  const canvas = plate.querySelector('canvas');
  const switcher = plate.querySelector('button');
  const caption = plate.querySelector('output');
  const cols = 108, rows = 98, scale = 12;

  function prepare() {
    if (!image.naturalWidth) return;
    const samples = document.createElement('canvas');
    samples.width = cols;
    samples.height = rows;
    const source = samples.getContext('2d');
    const plot = canvas.getContext('2d');
    if (!source || !plot) return;
    source.imageSmoothingQuality = 'high';
    source.drawImage(image, 0, 0, cols, rows);
    let pixels;
    try {
      pixels = source.getImageData(0, 0, cols, rows).data;
    } catch (error) {
      // A local file preview may not allow pixel access. Keep the print.
      return;
    }
    canvas.width = cols * scale;
    canvas.height = rows * scale;
    plot.fillStyle = 'white';
    plot.fillRect(0, 0, canvas.width, canvas.height);
    plot.fillStyle = '#68122f';
    let count = 0;
    for (let i = 0; i < pixels.length; i += 4) {
      const light = (pixels[i] * .2126 + pixels[i + 1] * .7152 + pixels[i + 2] * .0722) / 255;
      if (light > .976) continue;
      const radius = Math.sqrt(1 - light) * scale * .59;
      const x = (i / 4 % cols + .5) * scale;
      const y = (Math.floor(i / 4 / cols) + .5) * scale;
      plot.moveTo(x + radius, y);
      plot.arc(x, y, radius, 0, 2 * Math.PI);
      count++;
    }
    plot.fill();
    const title = caption.textContent;
    const action = switcher.textContent;
    switcher.hidden = false;
    switcher.addEventListener('click', function () {
      const active = plate.classList.toggle('is-plotted');
      caption.textContent = active ? count.toLocaleString('en') + ' ink samples' : title;
      switcher.textContent = active ? 'View etching' : action;
    });
  }
  if (image.complete) prepare();
  else image.addEventListener('load', prepare, { once: true });
})();
