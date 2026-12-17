(function () {
  var pageLang = (document.documentElement.getAttribute('lang') || 'id').toLowerCase() === 'en' ? 'en' : 'id';

  // 0. Language Switcher (persist choice & preserve current hash anchor)
  document.querySelectorAll('[data-lang-switch]').forEach(function (link) {
    link.addEventListener('click', function (e) {
      var targetLang = link.getAttribute('data-lang-switch') || 'id';
      try {
        window.localStorage.setItem('rrd_lang', targetLang);
      } catch (_) {}
      if (link.classList.contains('active')) {
        e.preventDefault();
        return;
      }
      var hash = window.location.hash;
      var href = link.getAttribute('href') || '';
      if (hash && href && href.indexOf('#') === -1) {
        e.preventDefault();
        window.location.href = href + hash;
      }
    });
  });

  // 1. Mobile Navigation Toggle
  var menuBtn = document.getElementById('menuBtn');
  var navLinks = document.getElementById('navLinks');
  if (menuBtn && navLinks) {
    menuBtn.addEventListener('click', function () {
      var isOpen = navLinks.classList.toggle('open');
      menuBtn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    });
    navLinks.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        navLinks.classList.remove('open');
        menuBtn.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // 1b. Experience Tabs & Progressive Disclosure
  var expList = document.getElementById('experienceList');
  if (expList) {
    var expTabs = document.querySelectorAll('[data-exp-tab]');
    var expMoreWrap = document.getElementById('expMoreWrap');
    var expToggleBtn = document.getElementById('expToggleBtn');
    var extraRows = Array.prototype.slice.call(expList.querySelectorAll('[data-exp-extra="true"]'));
    var expExpanded = false;

    var syncExpState = function (activeTab) {
      expList.setAttribute('data-active-tab', activeTab);
      expTabs.forEach(function (tab) {
        var isActive = tab.getAttribute('data-exp-tab') === activeTab;
        tab.classList.toggle('active', isActive);
        tab.setAttribute('aria-selected', isActive ? 'true' : 'false');
      });
      if (expMoreWrap) {
        expMoreWrap.classList.toggle('is-hidden', activeTab !== 'work');
      }
    };

    expTabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        syncExpState(tab.getAttribute('data-exp-tab') || 'work');
      });
    });

    if (expToggleBtn && extraRows.length > 0) {
      expToggleBtn.addEventListener('click', function () {
        expExpanded = !expExpanded;
        extraRows.forEach(function (row) {
          row.classList.toggle('is-collapsed', !expExpanded);
        });
        expToggleBtn.setAttribute('aria-expanded', expExpanded ? 'true' : 'false');
        var labelSpan = expToggleBtn.querySelector('span');
        var moreLabel = expToggleBtn.getAttribute('data-label-more') || (pageLang === 'en' ? 'Show more' : 'Tampilkan lainnya');
        var lessLabel = expToggleBtn.getAttribute('data-label-less') || (pageLang === 'en' ? 'Show less' : 'Tampilkan lebih sedikit');
        if (labelSpan) {
          labelSpan.textContent = expExpanded ? lessLabel : moreLabel;
        }
      });
    }
  }

  // 2. Copy Code Buttons
  document.querySelectorAll('[data-copy-code]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var block = btn.closest('.code-block');
      var codeEl = block ? block.querySelector('code') : null;
      if (!codeEl) return;
      var text = codeEl.textContent || '';
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () {
          btn.textContent = 'Copied';
          setTimeout(function () { btn.textContent = 'Copy'; }, 1600);
        });
      }
    });
  });

  // 2b. Copy Email Contact Button (with fallback for non-HTTPS contexts)
  document.querySelectorAll('[data-copy-email]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var email = btn.getAttribute('data-copy-email') || '';
      if (!email) return;
      var labelSpan = btn.querySelector('span');
      var copyLabel = btn.getAttribute('data-label-copy') || (pageLang === 'en' ? 'Copy' : 'Salin');
      var copiedLabel = btn.getAttribute('data-label-copied') || (pageLang === 'en' ? 'Copied' : 'Tersalin');

      var markCopied = function () {
        btn.classList.add('copied');
        if (labelSpan) labelSpan.textContent = copiedLabel;
        setTimeout(function () {
          btn.classList.remove('copied');
          if (labelSpan) labelSpan.textContent = copyLabel;
        }, 1800);
      };

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(email).then(markCopied).catch(function () {
          var ta = document.createElement('textarea');
          ta.value = email;
          ta.style.position = 'fixed';
          ta.style.opacity = '0';
          document.body.appendChild(ta);
          ta.select();
          try { document.execCommand('copy'); markCopied(); } catch (_) {}
          document.body.removeChild(ta);
        });
      } else {
        var ta = document.createElement('textarea');
        ta.value = email;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand('copy'); markCopied(); } catch (_) {}
        document.body.removeChild(ta);
      }
    });
  });

  // 3. Image Lightbox Modal
  var lightboxImages = document.querySelectorAll('img[data-lightbox="true"]');
  if (lightboxImages.length > 0) {
    var modal = document.createElement('div');
    modal.className = 'lightbox-modal';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    var closeLabel = pageLang === 'en' ? 'Close' : 'Tutup';
    modal.innerHTML = '<button type="button" class="lightbox-close" aria-label="' + closeLabel + '">' + closeLabel + ' ✕</button><img alt="" />';
    document.body.appendChild(modal);
    var modalImg = modal.querySelector('img');
    var closeBtn = modal.querySelector('.lightbox-close');

    var closeModal = function () {
      modal.classList.remove('open');
      modalImg.removeAttribute('src');
    };

    lightboxImages.forEach(function (img) {
      img.addEventListener('click', function () {
        modalImg.src = img.src;
        modalImg.alt = img.alt || '';
        modal.classList.add('open');
      });
    });

    closeBtn.addEventListener('click', closeModal);
    modal.addEventListener('click', function (e) {
      if (e.target === modal) closeModal();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && modal.classList.contains('open')) closeModal();
    });
  }

  // 4. All Projects Page Filter & Search
  var grid = document.getElementById('allProjectsGrid');
  if (grid) {
    var cards = Array.prototype.slice.call(grid.querySelectorAll('.project'));
    var catBtns = document.querySelectorAll('[data-filter-category]');
    var ossBtn = document.getElementById('filterOssBtn');
    var searchInput = document.getElementById('projectSearchInput');
    var countEl = document.getElementById('projectsCountLabel');
    var emptyEl = document.getElementById('projectsEmptyState');

    var activeCategory = 'ALL';
    var onlyOpenSource = false;

    var applyFilter = function () {
      var q = searchInput ? searchInput.value.trim().toLowerCase() : '';
      var visibleCount = 0;

      cards.forEach(function (card) {
        var cat = card.getAttribute('data-category') || '';
        var isOss = card.getAttribute('data-oss') === 'true';
        var hay = (card.getAttribute('data-search') || '').toLowerCase();

        var matchCat = activeCategory === 'ALL' || cat === activeCategory;
        var matchOss = !onlyOpenSource || isOss;
        var matchQuery = !q || hay.indexOf(q) !== -1;

        var show = matchCat && matchOss && matchQuery;
        card.style.display = show ? '' : 'none';
        if (show) visibleCount++;
      });

      if (countEl) {
        countEl.textContent =
          pageLang === 'en'
            ? 'Showing ' + visibleCount + (visibleCount === 1 ? ' project' : ' projects')
            : visibleCount + ' proyek ditampilkan';
      }
      if (emptyEl) {
        emptyEl.style.display = visibleCount === 0 ? 'block' : 'none';
      }
    };

    catBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        catBtns.forEach(function (b) { b.classList.remove('active'); });
        btn.classList.add('active');
        activeCategory = btn.getAttribute('data-filter-category') || 'ALL';
        applyFilter();
      });
    });

    if (ossBtn) {
      ossBtn.addEventListener('click', function () {
        onlyOpenSource = !onlyOpenSource;
        ossBtn.classList.toggle('active', onlyOpenSource);
        applyFilter();
      });
    }

    if (searchInput) {
      searchInput.addEventListener('input', applyFilter);
    }
  }

  // 5. TOC Scroll-Spy
  var tocLinks = Array.prototype.slice.call(document.querySelectorAll('.toc-sidebar a'));
  if (tocLinks.length > 0 && 'IntersectionObserver' in window) {
    var headingIds = tocLinks.map(function (a) { return a.getAttribute('href').slice(1); });
    var headings = headingIds
      .map(function (id) { return document.getElementById(id); })
      .filter(Boolean);

    if (headings.length > 0) {
      var observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            var id = entry.target.id;
            tocLinks.forEach(function (a) {
              a.classList.toggle('active', a.getAttribute('href') === '#' + id);
            });
          }
        });
      }, { rootMargin: '-18% 0px -70% 0px', threshold: 0.01 });

      headings.forEach(function (h) { observer.observe(h); });
    }
  }

  // Helper to decode UTF-8 base64 safely
  function decodeBase64Json(b64) {
    var bin = atob(b64);
    var bytes = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    var text = new TextDecoder('utf-8').decode(bytes);
    return JSON.parse(text);
  }

  // 6. Initialize Chart.js visuals
  var chartEls = document.querySelectorAll('canvas.report-chart[data-chart-b64]');
  if (chartEls.length > 0 && window.Chart) {
    var palette = ['#f4f4f4', '#b8b8b8', '#808080', '#545454', '#dcdcdc'];
    chartEls.forEach(function (canvas, idx) {
      try {
        var cfg = decodeBase64Json(canvas.getAttribute('data-chart-b64'));
        cfg.options = cfg.options || {};
        cfg.options.responsive = true;
        cfg.options.maintainAspectRatio = false;
        cfg.options.plugins = cfg.options.plugins || {};
        cfg.options.plugins.legend = Object.assign({
          labels: { color: '#cfcfcf', boxWidth: 12, padding: 16 }
        }, cfg.options.plugins.legend || {});
        cfg.options.plugins.tooltip = Object.assign({
          backgroundColor: '#141414',
          titleColor: '#ffffff',
          bodyColor: '#d8d8d8',
          borderColor: '#333333',
          borderWidth: 1
        }, cfg.options.plugins.tooltip || {});

        if (cfg.type === 'radar') {
          cfg.options.scales = cfg.options.scales || {
            r: {
              grid: { color: '#262626' },
              angleLines: { color: '#262626' },
              pointLabels: { color: '#bdbdbd', font: { size: 11 } },
              ticks: { color: '#888888', backdropColor: 'transparent' }
            }
          };
        } else if (cfg.type !== 'pie' && cfg.type !== 'doughnut') {
          cfg.options.scales = Object.assign({
            x: {
              grid: { color: '#1f1f1f' },
              ticks: { color: '#9e9e9e' }
            },
            y: {
              grid: { color: '#1f1f1f' },
              ticks: { color: '#9e9e9e' }
            }
          }, cfg.options.scales || {});
        }

        if (cfg.data && Array.isArray(cfg.data.datasets)) {
          cfg.data.datasets = cfg.data.datasets.map(function (ds, dsIdx) {
            var color = palette[(idx + dsIdx) % palette.length];
            return Object.assign({
              borderColor: color,
              backgroundColor: cfg.type === 'line' ? 'rgba(244,244,244,0.08)' : color,
              borderWidth: 2
            }, ds);
          });
        }

        new window.Chart(canvas.getContext('2d'), cfg);
      } catch (err) {
        var parent = canvas.closest('.report-chart-wrap');
        if (parent) {
          parent.innerHTML = '<div class="visual-error">Gagal merender grafik Chart.js: ' + err.message + '</div>';
        }
      }
    });
  }

  // 7. Initialize Plotly visuals
  var plotlyEls = document.querySelectorAll('.report-plotly[data-plotly-b64]');
  if (plotlyEls.length > 0 && window.Plotly) {
    plotlyEls.forEach(function (el) {
      try {
        var spec = decodeBase64Json(el.getAttribute('data-plotly-b64'));
        var defaultLayout = {
          paper_bgcolor: 'rgba(0,0,0,0)',
          plot_bgcolor: '#111111',
          font: { color: '#d8d8d8', family: 'Inter, system-ui, sans-serif' },
          xaxis: { gridcolor: '#262626', zerolinecolor: '#333333' },
          yaxis: { gridcolor: '#262626', zerolinecolor: '#333333' },
          margin: { t: 28, r: 24, b: 48, l: 64 }
        };
        var layout = Object.assign({}, defaultLayout, spec.layout || {});
        layout.xaxis = Object.assign({}, defaultLayout.xaxis, (spec.layout && spec.layout.xaxis) || {});
        layout.yaxis = Object.assign({}, defaultLayout.yaxis, (spec.layout && spec.layout.yaxis) || {});
        var config = Object.assign({ responsive: true, displaylogo: false }, spec.config || {});
        window.Plotly.newPlot(el, spec.data || [], layout, config);
      } catch (err) {
        el.innerHTML = '<div class="visual-error">Gagal merender grafik Plotly: ' + err.message + '</div>';
      }
    });
  }

  // 8. Initialize Mermaid diagrams
  if (document.querySelector('pre.mermaid') && window.mermaid) {
    window.mermaid.initialize({
      startOnLoad: true,
      theme: 'dark',
      securityLevel: 'loose',
      themeVariables: {
        background: '#101010',
        primaryColor: '#1a1a1a',
        primaryBorderColor: '#555555',
        primaryTextColor: '#f4f4f4',
        lineColor: '#888888',
        secondaryColor: '#141414',
        tertiaryColor: '#0e0e0e',
        fontFamily: 'Inter, system-ui, sans-serif'
      }
    });
  }
})();
