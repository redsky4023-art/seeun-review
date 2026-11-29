// 단원 페이지 공부 기록 — 복습방(review.html)이 같은 저장 칸을 읽어 기록 탭에 보여 준다
(function(){
  var KEY = "seeun.study.v1";
  if(/[?&]embed=1/.test(location.search)) document.documentElement.classList.add("embed");
  function pad(n){ return (n < 10 ? "0" : "") + n; }
  function today(){ var d = new Date(); return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }
  function load(){ try{ var v = JSON.parse(localStorage.getItem(KEY) || "null"); if(v && v.days && v.lessons) return v; }catch(e){} return {days:{}, lessons:{}}; }
  function save(d){ try{ localStorage.setItem(KEY, JSON.stringify(d)); }catch(e){} }
  function notify(){ try{ if(parent !== window) parent.postMessage({seeunStudy:true}, location.origin); }catch(e){} }
  function id(){ return document.documentElement.getAttribute("data-lesson") || location.pathname; }
  function lesson(d){ var L = d.lessons[id()] = d.lessons[id()] || {plan:{}, quiz:[]}; return L; }
  function day(d){ var t = today(), x = d.days[t] = d.days[t] || {}; return x[id()] = x[id()] || {plan:0, quiz:0, right:0}; }
  window.SeeunTrack = {
    planGet: function(k){ return !!lesson(load()).plan[k]; },
    plan: function(k, on){ var d = load(), L = lesson(d); L.plan[k] = on ? 1 : 0; L.last = today(); if(on) day(d).plan++; save(d); notify(); },
    quiz: function(right, total){ var d = load(), L = lesson(d), x = day(d); L.quiz.push({d:today(), r:right, n:total}); L.last = today(); x.quiz += total; x.right += right; save(d); notify(); }
  };
})();

// 영상 빠르기 단추 — 대표님 2026-11-30 「천천히·정배속·1.2배속」
(function(){
  var SK = "seeun.video.rate", RATES = [[0.8,"🐢 천천히"],[1,"보통"],[1.2,"🐇 1.2배"]];
  function getR(){ try{ var r = +localStorage.getItem(SK); if(r) return r; }catch(e){} return 1; }
  function setup(){
    var vs = document.querySelectorAll("video"); if(!vs.length) return;
    var css = document.createElement("style");
    css.textContent = ".spd{display:flex;gap:6px;justify-content:center;margin:8px 0 2px;flex-wrap:wrap}.spd button{font:inherit;font-size:15px;border:2px solid #CBD2E0;background:transparent;color:inherit;border-radius:999px;padding:5px 14px;cursor:pointer}.spd button.on{border-color:#2563EB;background:#2563EB;color:#fff;font-weight:700}";
    document.head.appendChild(css);
    vs.forEach(function(v){
      var bar = document.createElement("div"); bar.className = "spd";
      function apply(r){ v.defaultPlaybackRate = r; v.playbackRate = r; try{ v.preservesPitch = true; }catch(e){}
        bar.querySelectorAll("button").forEach(function(b){ b.classList.toggle("on", +b.dataset.r === r); }); }
      RATES.forEach(function(x){ var b = document.createElement("button"); b.type = "button"; b.dataset.r = x[0]; b.textContent = x[1];
        b.onclick = function(){ try{ localStorage.setItem(SK, x[0]); }catch(e){} apply(x[0]); }; bar.appendChild(b); });
      v.insertAdjacentElement("afterend", bar);
      v.addEventListener("loadedmetadata", function(){ v.playbackRate = v.defaultPlaybackRate; });
      v.addEventListener("play", function(){ if(v.playbackRate !== v.defaultPlaybackRate) v.playbackRate = v.defaultPlaybackRate; });
      apply(getR());
    });
  }
  if(document.readyState === "loading") document.addEventListener("DOMContentLoaded", setup); else setup();
})();
