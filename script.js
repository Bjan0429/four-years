(() => {
  const container    = document.getElementById('galleryContainer');
  const fileInput     = document.getElementById('fileInput');
  const addBtn        = document.getElementById('addPhotosBtn');
  const saveBtn        = document.getElementById('saveBtn');
  const saveNote       = document.getElementById('saveNote');
  const countLabel    = document.getElementById('countLabel');
  const readLetterBtn = document.getElementById('readLetterBtn');

  let photos = []; // { id, src }

  function render() {
    container.innerHTML = '';

    photos.forEach(photo => {
      const slot = document.createElement('div');
      slot.className = 'photo-slot';

      const img = document.createElement('img');
      img.src = photo.src;
      img.alt = 'A kept picture';
      slot.appendChild(img);

      const removeBtn = document.createElement('button');
      removeBtn.className = 'remove-btn';
      removeBtn.type = 'button';
      removeBtn.setAttribute('aria-label', 'Remove this picture');
      removeBtn.textContent = '×';
      removeBtn.addEventListener('click', () => {
        photos = photos.filter(p => p.id !== photo.id);
        render();
      });
      slot.appendChild(removeBtn);

      container.appendChild(slot);
    });

    // one open "add" slot at the end
    const emptySlot = document.createElement('button');
    emptySlot.type = 'button';
    emptySlot.className = 'empty-slot';
    emptySlot.setAttribute('aria-label', 'Add a picture');
    emptySlot.textContent = '+';
    emptySlot.addEventListener('click', () => fileInput.click());
    container.appendChild(emptySlot);

    countLabel.textContent = `${photos.length} kept`;
  }

  function addFiles(fileList) {
    const files = Array.from(fileList).filter(f => f.type.startsWith('image/'));
    if (!files.length) return;

    files.forEach(file => {
      const reader = new FileReader();
      reader.onload = (e) => {
        photos.push({ id: crypto.randomUUID(), src: e.target.result });
        render();
      };
      reader.readAsDataURL(file);
    });
  }

  // click "Add pictures" button
  addBtn.addEventListener('click', () => fileInput.click());

  // file picker change
  fileInput.addEventListener('change', (e) => {
    addFiles(e.target.files);
    fileInput.value = '';
  });

  // drag and drop onto the container
  ['dragenter', 'dragover'].forEach(evt => {
    container.addEventListener(evt, (e) => {
      e.preventDefault();
      container.classList.add('drag-over');
    });
  });

  ['dragleave', 'drop'].forEach(evt => {
    container.addEventListener(evt, (e) => {
      e.preventDefault();
      container.classList.remove('drag-over');
    });
  });

  container.addEventListener('drop', (e) => {
    if (e.dataTransfer && e.dataTransfer.files) {
      addFiles(e.dataTransfer.files);
    }
  });

  // "Read the letter" scrolls down smoothly
  if (readLetterBtn) {
    readLetterBtn.addEventListener('click', () => {
      document.getElementById('letter').scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }

  // ===== Save this page: bake current photos into one standalone file =====

  function getOwnCSS() {
    for (const sheet of document.styleSheets) {
      try {
        if (sheet.href && sheet.href.includes('style.css')) {
          return Array.from(sheet.cssRules).map(r => r.cssText).join('\n');
        }
      } catch (e) {
        // cross-origin stylesheet (fonts) — skip it, <link> tag covers it in the export
      }
    }
    return '';
  }

  function buildStandaloneHTML() {
    const cssText = getOwnCSS();
    const bodyClone = document.body.cloneNode(true);

    // strip interactive-only bits so the saved file is a clean, final keepsake
    bodyClone.querySelectorAll('.remove-btn, .empty-slot').forEach(el => el.remove());
    const toolbar = bodyClone.querySelector('.gallery-toolbar');
    if (toolbar) toolbar.remove();
    const note = bodyClone.querySelector('#saveNote');
    if (note) note.remove();
    const hiddenInput = bodyClone.querySelector('#fileInput');
    if (hiddenInput) hiddenInput.remove();

    // "Read the letter" becomes a plain anchor so it still works with no script
    const readBtn = bodyClone.querySelector('#readLetterBtn');
    if (readBtn) {
      const link = document.createElement('a');
      link.href = '#letter';
      link.className = 'btn-primary';
      link.textContent = readBtn.textContent;
      readBtn.replaceWith(link);
    }

    const fontLink = '<link href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,300;9..144,400;9..144,500;9..144,600&family=Inter:wght@400;500;600&family=IBM+Plex+Mono:wght@400;500&display=swap" rel="stylesheet">';

    return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Four Years — for you, mahal</title>
${fontLink}
<style>${cssText}</style>
</head>
<body>
${bodyClone.innerHTML}
</body>
</html>`;
  }

  if (saveBtn) {
    saveBtn.addEventListener('click', () => {
      const html = buildStandaloneHTML();
      const blob = new Blob([html], { type: 'text/html' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'four-years-for-you.html';
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);

      if (saveNote) {
        saveNote.textContent = photos.length
          ? `Saved as “four-years-for-you.html” with ${photos.length} picture${photos.length === 1 ? '' : 's'} — check your downloads.`
          : `Saved as “four-years-for-you.html” — add pictures first if you want them included.`;
      }
    });
  }

  render();
})();
