/* ═══════════════════════════════════════════════
   龙苑农庄官网 v2 — 优化增强脚本
   功能：强刺激数据墙数字滚动动画 + FAQ 折叠
   ═══════════════════════════════════════════════ */
(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', function () {
    initCountUp();
    initFaq();
    initFacadeCarousel();
  });

  // ─── 数字滚动动画（进入视口时从 0 递增） ───
  function initCountUp() {
    var els = document.querySelectorAll('[data-count]');
    if (!els.length || !('IntersectionObserver' in window)) {
      // 兜底：直接显示终值
      els.forEach(function (el) { el.textContent = el.getAttribute('data-count'); });
      return;
    }

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        var target = parseFloat(el.getAttribute('data-count'));
        var decimals = parseInt(el.getAttribute('data-decimals') || '0', 10);
        var duration = 1400;
        var start = null;

        function step(ts) {
          if (!start) start = ts;
          var progress = Math.min((ts - start) / duration, 1);
          // easeOutCubic
          var ease = 1 - Math.pow(1 - progress, 3);
          var current = target * ease;
          el.textContent = (decimals > 0)
            ? current.toFixed(decimals)
            : Math.floor(current).toLocaleString('en-US');
          if (progress < 1) {
            requestAnimationFrame(step);
          } else {
            el.textContent = (decimals > 0)
              ? target.toFixed(decimals)
              : Math.floor(target).toLocaleString('en-US');
          }
        }
        requestAnimationFrame(step);
        observer.unobserve(el);
      });
    }, { threshold: 0.4 });

    els.forEach(function (el) { observer.observe(el); });
  }

  // ─── 历年招牌门面照片轮播（按钮 / 圆点 / 触摸滑动 / 鼠标拖拽 / 方向键，循环） ───
  function initFacadeCarousel() {
    var stage = document.getElementById('facadeStage');
    var track = document.getElementById('facadeTrack');
    if (!stage || !track) return;

    var slides = track.children;
    var total = slides.length;
    if (!total) return;

    var counter = document.getElementById('facadeCounter');
    var dotsBox = document.getElementById('facadeDots');
    var current = 0;

    // 生成圆点
    var dots = [];
    if (dotsBox) {
      for (var i = 0; i < total; i++) {
        (function (idx) {
          var d = document.createElement('button');
          d.type = 'button';
          d.className = 'facade-dot';
          d.setAttribute('aria-label', '第 ' + (idx + 1) + ' 张照片');
          d.addEventListener('click', function () { go(idx); });
          dotsBox.appendChild(d);
          dots.push(d);
        })(i);
      }
    }

    function go(idx) {
      current = (idx + total) % total;   // 循环
      track.style.transform = 'translateX(-' + (current * 100) + '%)';
      if (counter) counter.textContent = (current + 1) + ' / ' + total;
      dots.forEach(function (d, k) {
        d.classList.toggle('is-active', k === current);
      });
      // 无障碍：非当前幻灯片对读屏隐藏
      Array.prototype.forEach.call(slides, function (sl, k) {
        sl.setAttribute('aria-hidden', k === current ? 'false' : 'true');
      });
    }

    document.getElementById('facadePrev').addEventListener('click', function () { go(current - 1); });
    document.getElementById('facadeNext').addEventListener('click', function () { go(current + 1); });

    // 键盘方向键（stage 获得焦点时）
    stage.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') { e.preventDefault(); go(current - 1); }
      if (e.key === 'ArrowRight') { e.preventDefault(); go(current + 1); }
    });

    // 触摸滑动 + 鼠标拖拽（统一用 Pointer Events）
    var startX = null;
    var dragging = false;

    stage.addEventListener('pointerdown', function (e) {
      startX = e.clientX;
      dragging = true;
      stage.classList.add('is-dragging');
      try { stage.setPointerCapture(e.pointerId); } catch (err) { /* 忽略 */ }
    });

    stage.addEventListener('pointerup', function (e) {
      if (!dragging) return;
      dragging = false;
      stage.classList.remove('is-dragging');
      var dx = e.clientX - startX;
      if (Math.abs(dx) > 40) {           // 超过 40px 才翻页，避免误触
        go(dx < 0 ? current + 1 : current - 1);
      }
      startX = null;
    });

    stage.addEventListener('pointercancel', function () {
      dragging = false;
      startX = null;
      stage.classList.remove('is-dragging');
    });

    // 阻止拖拽图片时触发原生图像拖动
    track.addEventListener('dragstart', function (e) { e.preventDefault(); });

    go(0);
  }

  // ─── FAQ 折叠 ───
  function initFaq() {
    var items = document.querySelectorAll('.faq-item');
    items.forEach(function (item) {
      var q = item.querySelector('.faq-q');
      var a = item.querySelector('.faq-a');
      if (!q || !a) return;
      q.addEventListener('click', function () {
        var isOpen = item.classList.contains('open');
        if (isOpen) {
          item.classList.remove('open');
          a.style.maxHeight = null;
        } else {
          item.classList.add('open');
          a.style.maxHeight = a.scrollHeight + 'px';
        }
      });
    });
  }
})();
