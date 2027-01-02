// Imagens externas chegam redimensionadas e em WebP (de até 1,2 MB para ~30 KB).
// Se o serviço falhar, a imagem original é usada.
window.setThumb = function (img, url, width, onFail) {
    img.onerror = null;
    if (!/^https?:\/\//.test(url || '')) { img.src = url || ''; return; }
    img.onerror = () => { img.onerror = onFail || null; img.src = url; };
    img.src = 'https://wsrv.nl/?url=' + encodeURIComponent(url) + '&w=' + width + '&output=webp&q=80&maxage=1y';
};
