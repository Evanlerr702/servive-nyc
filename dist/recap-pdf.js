(function () {
  'use strict';
  const titles = ['Before NYC', 'Banking & Cards', 'Payments & Budgeting', 'Financial Challenges'];
  const clean = text => String(text || '').replace(/\s+/g, ' ').trim();

  // Read the rendered recap, retaining only the learner's selected reflection answers.
  function collect(root) {
    const blocks = [];
    for (const original of root.children) {
      if (original.matches('.actions,.next-chapter,.hero,.scene,.topline,.progress,h1,.eyebrow,.lead')) continue;
      const cards = original.matches('.concept-summary,.recap-tiles') ? [...original.querySelectorAll('.concept-card, :scope > div:not(.concept-grid)')] : [];
      const groups = cards.length ? cards : [original];
      for (const group of groups) {
        const copy = group.cloneNode(true);
        const inputs = [...group.querySelectorAll('input')];
        copy.querySelectorAll('input').forEach((input, i) => {
          if (!inputs[i].checked) input.closest('label')?.remove();
          else input.replaceWith(document.createTextNode('Selected: '));
        });
        copy.querySelectorAll('.concept-path button').forEach(el => el.replaceWith(document.createTextNode(' ' + el.textContent + ' ')));
        copy.querySelectorAll('button,select,.actions').forEach(el => el.remove());
        copy.querySelectorAll('p').forEach(el => {if (/Tap a card|Two quick choices|Your choices stay on this device/.test(el.textContent)) el.remove();});
        const lines = [];
        const walk = node => {
          if (node.nodeType === 3) { lines.push(node.textContent); return; }
          const block = /^(P|DIV|SECTION|ARTICLE|H[1-6]|LI|DT|DD|LEGEND|LABEL|SUMMARY|SMALL|BR)$/.test(node.tagName);
          lines.push(block ? '\n' : ' ');
          node.childNodes.forEach(walk);
          lines.push(block ? '\n' : ' ');
        };
        walk(copy);
        const paragraphs = lines.join('').split('\n').map(clean).filter(Boolean);
        if (paragraphs.length) blocks.push(paragraphs);
      }
    }
    return blocks;
  }

  function wrap(ctx, text, width) {
    const lines = []; let line = '';
    for (const word of text.split(/\s+/)) {
      const next = line ? line + ' ' + word : word;
      if (ctx.measureText(next).width <= width) { line = next; continue; }
      if (line) lines.push(line);
      line = '';
      for (const char of word) {
        if (ctx.measureText(line + char).width > width && line) { lines.push(line); line = ''; }
        line += char;
      }
    }
    if (line) lines.push(line);
    return lines;
  }

  function render(chapter, blocks) {
    const pages = []; let canvas, ctx, y;
    const newPage = () => {
      canvas = document.createElement('canvas'); canvas.width = 1240; canvas.height = 1754;
      ctx = canvas.getContext('2d'); pages.push(canvas);
      ctx.fillStyle = '#e3eef8'; ctx.fillRect(0, 0, 1240, 1754);
      ctx.fillStyle = '#173e60'; ctx.fillRect(0, 0, 1240, 12);
      ctx.font = '700 24px "DM Sans", Arial'; ctx.fillText('SURVIVE NYC / YOUR LEARNING RECAP', 72, 78);
      ctx.font = '700 54px "Barlow Condensed", Arial'; ctx.fillText('CHAPTER 0' + chapter + ' · ' + titles[chapter - 1], 72, 148);
      ctx.fillStyle = '#50677c'; ctx.font = '22px "DM Sans", Arial';
      ctx.fillText('Your choices, key concepts, and next steps.', 72, 190);
      ctx.font = '18px "DM Sans", Arial';
      ctx.fillText('Fictional practice only · Separate chapter budgets · Saved on your device', 72, 1685);
      y = 232;
    };
    newPage();
    for (const paragraphs of blocks) {
      const rows = [];
      paragraphs.forEach((p, i) => {
        ctx.font = (i === 0 ? '700 ' : '') + '25px "DM Sans", Arial';
        wrap(ctx, p, 1032).forEach(text => rows.push({text, bold:i === 0}));
        rows.push({text:'', bold:false});
      });
      if (!rows.length) continue;
      const fullHeight = rows.length * 36 + 48;
      if (y + (fullHeight <= 1388 ? fullHeight : 336) > 1620) newPage();
      while (rows.length) {
        const capacity = Math.floor((1620 - y - 48) / 36);
        if (capacity < 2) { newPage(); continue; }
        const part = rows.splice(0, capacity), height = part.length * 36 + 40;
        ctx.fillStyle = '#ffffff'; ctx.fillRect(72, y, 1096, height);
        ctx.fillStyle = '#5688ae'; ctx.fillRect(72, y, 5, height);
        let textY = y + 36;
        for (const row of part) {
          ctx.font = (row.bold ? '700 ' : '') + '25px "DM Sans", Arial';
          ctx.fillStyle = row.bold ? '#173e60' : '#29475f';
          ctx.fillText(row.text, 104, textY); textY += 36;
        }
        y += height + 20;
        if (rows.length) newPage();
      }
    }
    pages.forEach((page, i) => {
      const c = page.getContext('2d'); c.fillStyle = '#50677c'; c.font = '18px Arial';
      c.fillText('PAGE ' + (i + 1) + ' / ' + pages.length, 1040, 1720);
    });
    return pages;
  }

  // Package the rendered pages as JPEG images in a PDF; no remote upload or library required.
  function encode(pages) {
    const enc = new TextEncoder(), chunks = [], offsets = [0]; let size = 0;
    const put = value => { const bytes = typeof value === 'string' ? enc.encode(value) : value; chunks.push(bytes); size += bytes.length; };
    const object = (id, body) => { offsets[id] = size; put(id + ' 0 obj\n' + body + '\nendobj\n'); };
    put('%PDF-1.4\n');
    object(1, '<< /Type /Catalog /Pages 2 0 R >>');
    object(2, '<< /Type /Pages /Count ' + pages.length + ' /Kids [' + pages.map((_, i) => (3 + i * 3) + ' 0 R').join(' ') + '] >>');
    pages.forEach((canvas, i) => {
      const id = 3 + i * 3;
      const jpeg = Uint8Array.from(atob(canvas.toDataURL('image/jpeg', 0.94).split(',')[1]), c => c.charCodeAt(0));
      object(id, '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595.28 841.89] /Resources << /XObject << /Im0 ' + (id + 1) + ' 0 R >> >> /Contents ' + (id + 2) + ' 0 R >>');
      offsets[id + 1] = size;
      put((id + 1) + ' 0 obj\n<< /Type /XObject /Subtype /Image /Width 1240 /Height 1754 /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ' + jpeg.length + ' >>\nstream\n');
      put(jpeg); put('\nendstream\nendobj\n');
      const command = 'q\n595.28 0 0 841.89 0 0 cm\n/Im0 Do\nQ\n';
      object(id + 2, '<< /Length ' + enc.encode(command).length + ' >>\nstream\n' + command + 'endstream');
    });
    const start = size, count = 3 + pages.length * 3;
    put('xref\n0 ' + count + '\n0000000000 65535 f \n');
    for (let i = 1; i < count; i++) put(String(offsets[i]).padStart(10, '0') + ' 00000 n \n');
    put('trailer\n<< /Size ' + count + ' /Root 1 0 R >>\nstartxref\n' + start + '\n%%EOF');
    return new Blob(chunks, {type:'application/pdf'});
  }

  async function download(chapter, report) {
    const button = document.querySelector('[data-action="download"],[data-a="download"]');
    if (button?.disabled) return;
    const label = button?.textContent;
    if (button) { button.disabled = true; button.textContent = 'Creating PDF...'; }
    try {
      const blocks = collect(document.querySelector('main'));
      if (chapter === 2) blocks.unshift(['Your decisions',
        'Account: ' + ({a:'Campus checking',b:'Everyday checking',alerts:'Compare terms and set balance alerts'}[report.accountChoice] || 'Not recorded'),
        'Card: ' + ({debit:'Debit',credit:'Credit',compare:'Compare costs and payment terms first'}[report.cardChoice] || 'Not recorded'),
        'Statement: ' + ({full:'Pay the full statement balance',minimum:'Pay the minimum and carry a balance',review:'Review budget and statement terms'}[report.statementPlan] || 'Not recorded')]);
      if(window.Currency) blocks.unshift(['Your currency setting', '1 USD = '+window.Currency.rateText(window.Currency.rate)+' '+window.Currency.code, 'Practice rate, not a live quote. New York bills remain in USD.']);
      const score = report.knowledgeCheck;
      blocks.unshift(['Your learning check', 'Latest score: ' + (score.latest ?? score.score) + ' / ' + score.outOf,
        'Confidence: ' + (report.initialConfidence ?? report.confidence) + ' / 5', 'Personal choices and feedback are not graded.']);
      if (document.fonts) await Promise.race([document.fonts.ready, new Promise(resolve => setTimeout(resolve, 1500))]);
      const url = URL.createObjectURL(encode(render(chapter, blocks)));
      const link = document.createElement('a'); link.href = url; link.download = 'survive-nyc-chapter-' + chapter + '-recap.pdf';
      document.body.appendChild(link); link.click(); link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 60000);
    } catch (error) {
      console.error('Recap PDF export failed', error);
      window.alert('The PDF could not be created. Please try downloading again.');
    } finally {
      if (button) { button.disabled = false; button.textContent = label; }
    }
  }
  window.RecapPDF = {download, collect, render, encode};
})();
