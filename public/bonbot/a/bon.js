window.BON = window.BON || {};
/* THE HAND. Turns a plain line into an uneven pencil line, so everything we add sits next to the original drawing.
   Same line in, same wobble out: he doesn't flicker when he is drawn again. */
BON.pencil = (() => {
  const NS = "http://www.w3.org/2000/svg", probe = document.createElementNS(NS, "path"), INK = "#262421";
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const start = s => { seed = [...String(s)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 2147483646, 11) + 1; };
  function points(d, step) {
    probe.setAttribute("d", d);
    const L = probe.getTotalLength(), n = Math.max(3, Math.min(160, Math.ceil(L / step))), out = [];
    for (let i = 0; i <= n; i++) { const p = probe.getPointAtLength(L * i / n); out.push([p.x, p.y]); }
    return out;
  }
  function ribbon(pts, w, wob, taper) {
    const a = [], b = [], n = pts.length - 1; let drift = 0, push = 0, press = 1;
    for (let i = 0; i <= n; i++) {
      const p = pts[Math.max(0, i - 1)], q = pts[Math.min(n, i + 1)], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      const nx = -(q[1] - p[1]) / l, ny = (q[0] - p[0]) / l;
      push = push * .86 + (rnd() - .5) * wob * .34; drift = Math.max(-wob * .8, Math.min(wob * .8, drift * .9 + push)); press = press * .86 + (.6 + rnd() * .8) * .14;
      const t = i / n, h = w / 2 * press * (taper ? .22 + .78 * Math.pow(Math.sin(Math.PI * (.06 + .88 * t)), .6) : 1);
      a.push([pts[i][0] + nx * (drift + h), pts[i][1] + ny * (drift + h)]);
      b.push([pts[i][0] + nx * (drift - h), pts[i][1] + ny * (drift - h)]);
    }
    return "M" + a.concat(b.reverse()).map(v => v[0].toFixed(1) + " " + v[1].toFixed(1)).join("L") + "Z";
  }
  const line = (d, w = 6, o = .86, closed) => {
    const pts = points(d, 7);
    return `<path d="${ribbon(pts, w, w * .5, !closed)}" fill="${INK}" opacity="${o}"/>` +
      (w > 3 ? `<path d="${ribbon(pts, w * .35, w * .75, true)}" fill="${INK}" opacity="${o * .55}"/>` : "");
  };
  /* thin strokes from curve A to curve B: shading, fur, beard */
  const hatch = (A, B, n, w = 2, o = .5, bend = 0) => {
    const a = points(A, 4), b = points(B, 4); let s = "";
    for (let i = 0; i < n; i++) {
      const t = (i + .2 + rnd() * .6) / n, p = a[Math.min(a.length - 1, Math.floor(t * a.length))], q = b[Math.min(b.length - 1, Math.floor(t * b.length))];
      const k = .75 + rnd() * .25, x = p[0] + (q[0] - p[0]) * k, y = p[1] + (q[1] - p[1]) * k;
      s += line(`M${p[0]} ${p[1]}Q${(p[0] + x) / 2 + bend * (.5 + rnd())} ${(p[1] + y) / 2} ${x} ${y}`, w * (.7 + rnd() * .7), o * (.6 + rnd() * .5));
    }
    return s;
  };
  /* one curl of hair: two or three loose turns of the pencil that don't quite meet */
  const curl = (x, y, r, turn = 0, w = 3, o = .6) => {
    const k = rnd() > .5 ? 1 : -1; let s = "";
    for (let j = 0; j < 3; j++) {
      let d = ""; const len = 3.4 + rnd() * 3.4, a0 = turn + j * 1.9 + rnd(), sq = .74 + rnd() * .3, tilt = rnd() * 3, ox = (rnd() - .5) * r * .36, oy = (rnd() - .5) * r * .36, R0 = r * (1.08 - j * .2);
      for (let i = 0; i <= 20; i++) { const t = i / 20, a = a0 + k * t * len, R = R0 * (1 - t * (.42 + j * .14)), u = Math.cos(a) * R, v = Math.sin(a) * R * sq; d += (i ? "L" : "M") + (x + ox * t + u * Math.cos(tilt) - v * Math.sin(tilt)).toFixed(1) + " " + (y + oy * t + u * Math.sin(tilt) + v * Math.cos(tilt)).toFixed(1); }
      s += line(d, w * (1 - j * .22), o * (1 - j * .16));
    }
    return s;
  };
  const paper = d => `<path d="${d}" fill="var(--paper)"/>`;
  const shade = (d, o = .75) => `<path d="${d}" fill="${INK}" opacity="${o}"/>`;
  const shape = (d, w) => paper(d) + line(d, w, .9, true);
  return { start, rnd, line, hatch, curl, paper, shade, shape };
})();

/* THE BOY. Our own drawing of BON BOT, line by line, made for BONHOMME on 26 December 2026. Not traced from anything.
   What makes him him, in every form:
   1 the aerial, one long curl that listens      2 glasses that don't match, mended with yellow tape
   3 a serious mouth                             4 the big pocket */
BON.boy = {
  eyes: [{ cx: 264, cy: 424, r: 96, px: 276, py: 432 }, { cx: 487, cy: 416, r: 82, px: 474, py: 426 }],
  mouthAt: [0, 26],
  body(P) {
    const jumper = "M302 752C300 790 262 806 212 826C140 852 92 890 70 960C44 1060 22 1220 10 1372L736 1372C726 1220 706 1060 678 960C656 890 604 850 536 826C484 806 446 790 444 752Z";
    const bib = "M232 1012C320 1000 426 1000 514 1012C520 1130 540 1260 560 1372L186 1372C206 1260 226 1130 232 1012Z";
    let s = P.paper("M300 690L302 780L446 780L446 690Z") + P.line("M306 700C308 740 306 770 296 790", 7) + P.line("M440 700C438 740 440 770 450 790", 7) + P.hatch("M312 716C350 734 400 734 436 716", "M316 764C350 780 400 780 432 758", 26, 3, .55, 8);
    s += P.shape(jumper, 9);
    s += P.shape("M286 774C330 812 418 812 460 774C474 790 476 806 470 822C420 862 326 862 276 822C270 806 274 788 286 774Z", 7) + P.hatch("M290 784C334 818 416 818 456 784", "M282 822C330 856 418 856 466 822", 34, 3, .6);
    s += P.line("M150 1010C160 1130 150 1260 140 1372", 6, .75) + P.line("M596 1010C588 1130 598 1260 606 1372", 6, .75);
    s += P.hatch("M84 960C60 1060 40 1200 30 1360", "M128 950C112 1060 90 1200 84 1360", 40, 2.6, .4) + P.hatch("M664 960C690 1060 706 1200 716 1360", "M622 950C640 1060 660 1200 664 1360", 40, 2.6, .4);
    s += P.line("M176 1000C184 1012 186 1030 180 1046", 4, .5) + P.line("M566 1006C558 1020 558 1036 564 1050", 4, .5);
    const strap = (a, b) => P.shape(a, 7) + b;
    s += strap("M212 828L262 812C264 880 270 960 286 1040L232 1046C224 970 214 900 212 828Z", P.line("M224 836C228 900 236 970 246 1034", 2.6, .5) + P.line("M250 826C254 890 262 960 274 1030", 2.6, .5));
    s += strap("M536 828L486 812C484 880 478 960 462 1040L516 1046C524 970 534 900 536 828Z", P.line("M524 836C520 900 512 970 502 1034", 2.6, .5) + P.line("M498 826C494 890 486 960 474 1030", 2.6, .5));
    s += P.shape(bib, 9) + P.line("M246 1026C326 1016 420 1016 500 1026", 3, .5) + P.shape("M238 1040C238 1018 286 1016 288 1040C288 1066 240 1068 238 1040Z", 6) + P.line("M252 1032L274 1048M252 1048L274 1032", 4, .7);
    s += P.shade("M462 1040C462 1014 514 1012 516 1040C516 1070 464 1070 462 1040Z", .85) + `<path d="M474 1032C480 1024 490 1022 498 1024" stroke="var(--paper)" stroke-width="5" fill="none" stroke-linecap="round"/>`;
    // what sticks out of the pocket
    s += P.shape("M302 1150L286 1010L302 976L322 1006L336 1150Z", 6) + P.line("M286 1012C298 1004 310 1002 322 1008", 4, .7) + P.shade("M296 990L302 974L309 988Z", .9) + P.line("M304 1014L318 1140", 3, .5);
    s += P.shape("M352 1150L350 1060L388 1056L394 1150Z", 6) + P.shape("M358 1058L358 1030L380 1028L382 1056Z", 5) + P.hatch("M352 1066L356 1140", "M388 1064L392 1140", 14, 2.6, .5);
    s += P.shape("M408 1150L418 1046L474 1062L462 1150Z", 6) + P.line("M428 1070L458 1078", 3, .6) + P.line("M425 1088L454 1096", 3, .6) + P.line("M422 1106L442 1111", 3, .6);
    s += P.shape("M268 1112C330 1122 414 1122 478 1112C482 1180 482 1250 474 1310C410 1330 336 1330 272 1310C264 1250 264 1180 268 1112Z", 8) + P.line("M270 1136C330 1146 414 1146 476 1136", 3, .55) + P.line("M282 1150C278 1200 280 1250 286 1298C340 1312 406 1312 460 1298C468 1250 468 1200 464 1150", 2.6, .45);
    s += P.line("M326 1196L326 1262", 9, .9) + P.line("M326 1198C362 1190 362 1226 328 1228C370 1226 370 1266 326 1262", 8, .9, true) + P.line("M388 1194L388 1264", 9, .9) + P.line("M424 1192L423 1264", 9, .9) + P.line("M388 1229L424 1227", 8, .9);
    return s;
  },
  hairBack(P) {
    let s = P.paper("M150 470C70 470 40 380 74 320C24 250 50 160 118 140C120 60 210 10 280 36C330-14 430-14 474 34C550 10 632 60 630 142C700 170 720 250 676 320C706 390 670 470 596 470Z") + P.shade("M150 460C84 456 62 384 92 322C50 252 72 176 134 156C134 82 214 36 284 58C334 14 426 14 468 56C540 36 612 80 614 156C676 184 696 250 656 320C684 386 656 456 596 460Z", .2);
    const at = [[104, 420, 40], [80, 350, 46], [92, 270, 52], [110, 196, 54], [164, 126, 58], [236, 82, 58], [318, 56, 58], [410, 54, 60], [494, 78, 58], [566, 122, 58], [624, 188, 54], [650, 262, 52], [660, 342, 46], [634, 418, 40]];
    at.forEach(c => { s += P.paper(`M${c[0] - c[2]} ${c[1]}a${c[2]} ${c[2]} 0 1 0 ${2 * c[2]} 0a${c[2]} ${c[2]} 0 1 0 ${-2 * c[2]} 0Z`) + P.shade(`M${c[0] - c[2]} ${c[1]}a${c[2]} ${c[2]} 0 0 0 ${2 * c[2]} 0a${c[2]} ${c[2] * .5} 0 0 1 ${-2 * c[2]} 0Z`, .3); });
    at.forEach((c, i) => { s += P.curl(c[0], c[1], c[2] * 1.12, i * 1.7, 6.5, .85); });
    [[60, 300, 30], [88, 150, 34], [196, 40, 34], [280, 8, 30], [450, 4, 34], [548, 44, 32], [668, 176, 34], [694, 300, 28], [70, 400, 26], [676, 392, 26], [140, 330, 40], [600, 330, 38], [134, 250, 40], [606, 240, 40]].forEach((c, i) => { s += P.curl(c[0], c[1], c[2], i, 5, .7); });
    return s;
  },
  head(P) {
    const ear = (d, i, h) => P.shape(d, 9) + P.line(i, 5, .75) + h;
    let s = ear("M158 420C108 380 72 420 82 478C92 540 136 566 168 540Z", "M146 446C116 430 102 452 108 484C112 510 130 522 146 516", P.hatch("M112 460L118 506", "M142 470L144 510", 9, 2.4, .5));
    s += ear("M588 410C642 356 694 398 684 464C674 536 622 566 582 536Z", "M602 440C638 410 660 434 652 474C646 506 622 520 602 512", P.hatch("M648 446L638 500", "M610 462L608 508", 10, 2.4, .5));
    s += P.shape("M158 330C136 430 136 540 186 622C234 696 306 724 374 724C446 724 516 694 562 616C606 540 608 430 588 330C560 190 190 190 158 330Z", 10);
    s += P.hatch("M208 648C256 700 316 716 374 716C434 716 498 698 544 636", "M230 640C270 682 320 698 374 698C428 698 480 684 520 640", 52, 2.6, .5) + P.hatch("M572 560C586 520 592 470 590 430", "M552 556C564 520 570 480 570 440", 18, 2.4, .4);
    // freckles: ten, in two uneven rows, like steps on a drum machine
    s += [[196, 548, 6], [222, 560, 4], [248, 544, 5], [270, 564, 6], [214, 584, 4], [478, 552, 5], [502, 536, 6], [526, 554, 4], [546, 534, 5], [514, 576, 5]].map(f => P.shade(`M${f[0] - f[2]} ${f[1]}q${f[2]}-${f[2] * 1.2} ${f[2] * 2} 0q-${f[2]} ${f[2] * 1.3} -${f[2] * 2} 0Z`, .7)).join("");
    return s;
  },
  fringe(P) {
    let s = "";
    const at = [[176, 238, 44], [240, 206, 48], [316, 190, 46], [392, 200, 50], [470, 192, 46], [542, 222, 44], [576, 276, 32], [160, 300, 30]];
    at.forEach(c => { s += P.paper(`M${c[0] - c[2]} ${c[1]}a${c[2]} ${c[2]} 0 1 0 ${2 * c[2]} 0a${c[2]} ${c[2]} 0 1 0 ${-2 * c[2]} 0Z`) + P.shade(`M${c[0] - c[2]} ${c[1]}a${c[2]} ${c[2]} 0 0 0 ${2 * c[2]} 0a${c[2]} ${c[2] * .45} 0 0 1 ${-2 * c[2]} 0Z`, .34); });
    at.forEach((c, i) => { s += P.curl(c[0], c[1], c[2] * 1.08, i * 2.1 + .6, 7.5, .9); });
    s = P.shade("M190 210C190 130 270 96 370 92C470 96 552 130 556 214Z", .2) + s;
    [[280, 130, 50], [364, 118, 52], [450, 126, 50], [200, 164, 46], [530, 160, 46]].forEach((c, i) => { s += P.curl(c[0], c[1], c[2] * 1.1, i * 1.3, 6, .75); });
    return s;
  },
  aerial(P) {
    return P.line("M0 40C-22-30-14-92 30-124C74-152 122-128 118-88C114-52 66-48 62-80C60-98 78-106 90-96", 11, .92) + P.line("M8 36C-10-28-4-84 36-112C70-134 106-118 106-90", 4.5, .55);
  },
  glasses(P) {
    const ring = (e, w) => { const k = e.r, d = `M${e.cx - k} ${e.cy}C${e.cx - k} ${e.cy - k * 1.32} ${e.cx + k} ${e.cy - k * 1.32} ${e.cx + k} ${e.cy}C${e.cx + k} ${e.cy + k * 1.32} ${e.cx - k} ${e.cy + k * 1.32} ${e.cx - k} ${e.cy}Z`; return P.line(d, w, .94, true) + P.line(d, 4, .6, true); };
    const [a, b] = this.eyes;
    return ring(a, 15) + ring(b, 13) + P.line("M170 404C156 398 142 400 126 410", 12, .9) + P.line("M568 396C588 388 602 390 620 402", 12, .9) + P.line("M356 404C372 388 392 386 408 398", 13, .9) +
      `<path d="M352 378L368 372L374 376L392 369L408 372L414 414L400 420L392 417L374 424L360 420Z" fill="#FFE800"/>` + P.line("M352 378L368 372L374 376L392 369L408 372L414 414L400 420L392 417L374 424L360 420Z", 4.5, .85, true) + P.line("M362 390C378 384 394 382 408 384", 2.6, .45) + P.line("M364 408C380 402 396 400 410 402", 2.6, .45) +
      P.line("M196 372C204 352 220 340 236 336", 4.5, .45) + P.line("M430 366C438 352 450 344 462 341", 4.5, .45);
  },
  nose(P) { return P.line("M356 492C340 516 352 544 378 544C402 544 414 522 402 498", 8, .9) + P.hatch("M356 526C366 542 392 542 402 524", "M362 518C370 528 388 528 396 516", 10, 2.6, .5); },
  eye(P, e) { return P.shade(`M${e.px - 25} ${e.py}C${e.px - 25} ${e.py - 38} ${e.px + 25} ${e.py - 38} ${e.px + 25} ${e.py}C${e.px + 25} ${e.py + 38} ${e.px - 25} ${e.py + 38} ${e.px - 25} ${e.py}Z`, .93) + `<ellipse cx="${e.px + 8}" cy="${e.py - 11}" rx="8" ry="9" fill="var(--paper)"/><circle cx="${e.px - 9}" cy="${e.py + 11}" r="3.6" fill="var(--paper)"/>`; },
  brows(P) {
    return ["M176 318C206 288 262 276 316 296", "M424 290C468 268 520 272 560 304"].map((d, i) => P.line(d, 17, .88) + P.hatch(d, i ? "M432 272C474 252 524 258 566 292" : "M182 300C210 272 264 258 320 280", 16, 5, .8, i ? 8 : -8));
  }
};

/* HIS BODY. Puts the boy (boy.js) together and moves him. Knows nothing about moods' names or forms' ideas,
   it only gets numbers (expressions.js) and drawings (forms.js). */
BON.Face = class {
  constructor(host) {
    const P = BON.pencil, B = BON.boy, id = "e" + Math.random().toString(36).slice(2, 7), D = (key, f) => { P.start(key); return f(); };
    this.eyes = B.eyes;
    const brows = D("brows", () => B.brows(P));
    const lens = e => `M${e.cx - e.r} ${e.cy}a${e.r} ${e.r} 0 1 0 ${2 * e.r} 0a${e.r} ${e.r} 0 1 0 ${-2 * e.r} 0Z`;
    host.innerHTML = `<svg viewBox="-170 -345 1090 1717" role="img" aria-label="BON BOT">
      <defs>${this.eyes.map((e, i) => `<clipPath id="${id}${i}"><path d="${lens(e)}"/></clipPath>`).join("")}</defs>
      <g data-g="figure"><g data-g="back"></g>
        <g data-g="body">${D("body", () => B.body(P))}<g data-g="bodyFront"></g></g>
        <g data-g="head"><g data-g="headBack"></g>
          ${D("hairBack", () => B.hairBack(P))}${D("head", () => B.head(P))}
          <g data-g="under"></g><g data-g="mouth"></g>${D("nose", () => B.nose(P))}<g data-g="over"></g>
          ${this.eyes.map((e, i) => `<g clip-path="url(#${id}${i})"><path d="${lens(e)}" fill="var(--paper)"/><g data-g="pup${i}">${D("eye" + i, () => B.eye(P, e))}</g><path data-g="lid${i}" fill="var(--paper)"/><path data-g="lash${i}" fill="none" stroke="#262421" stroke-width="8" stroke-linecap="round"/></g>`).join("")}
          ${D("glasses", () => B.glasses(P))}
          <g data-g="browL">${brows[0]}</g><g data-g="browR">${brows[1]}</g>
          <g data-g="fringe">${D("fringe", () => B.fringe(P))}</g><g data-g="top"></g><g data-g="aerial"><g class="aerial">${D("aerial", () => B.aerial(P))}</g></g>
        </g></g></svg>`;
    this.g = {}; host.querySelectorAll("[data-g]").forEach(n => this.g[n.dataset.g] = n);
    const M = (key, s) => { P.start(key); return s(); };
    this.mouths = {
      serious: M("serious", () => P.line("M300 580C334 558 402 552 446 572", 10) + P.line("M438 562C446 566 452 574 454 582", 5, .6) + P.line("M348 604C362 598 382 598 394 603", 4.5, .6)),
      o: M("o", () => P.shape("M345 566C346 548 384 546 388 565C390 588 350 592 345 566Z", 6) + P.shade("M354 567C356 556 378 555 380 566C380 580 357 582 354 567Z", .8)),
      side: M("side", () => P.line("M284 566C326 596 410 598 456 540", 9) + P.line("M446 530C456 534 464 542 466 552", 5, .7) + P.line("M346 606C360 612 378 612 392 605", 4, .6)),
      smile: M("smile", () => P.line("M280 552C318 592 416 594 460 546", 9) + P.line("M272 546C276 554 282 558 290 558", 5, .7) + P.line("M448 542C458 546 464 544 468 536", 5, .7) + P.line("M342 610C360 617 384 616 398 608", 4, .6)),
      wavy: M("wavy", () => P.line("M286 580C304 552 328 556 346 572C364 590 388 592 404 570C416 554 436 552 454 570", 8)),
      skew: M("skew", () => P.line("M290 584C340 580 410 572 456 544", 9) + P.line("M446 532C456 536 462 542 464 554", 5, .6)),
      tongue: M("tongue", () => P.line("M300 572C340 564 392 566 436 574", 8) + P.shape("M392 570C394 600 428 602 430 573Z", 5) + P.line("M411 574L412 588", 3, .6)),
      grin: M("grin", () => P.paper("M276 544C330 562 412 560 462 538C456 612 408 646 366 646C322 646 284 612 276 544Z") + P.shade("M290 574C330 584 410 582 450 570C440 616 402 638 366 638C330 638 300 616 290 574Z", .82) + P.paper("M322 624C340 604 392 604 408 622C396 634 380 638 366 638C350 638 334 634 322 624Z") + P.line("M276 544C330 562 412 560 462 538C456 612 408 646 366 646C322 646 284 612 276 544Z", 8, .9, true) + P.line("M367 556L367 578", 3, .5) + P.line("M322 557L324 577", 3, .4) + P.line("M412 554L411 575", 3, .4))
    };
    this.now = null; this.want = null; this.look = [0, 0]; this.blink = 0; this.level = 0;
    this.still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  }
  wear(form) {
    const P = BON.pencil;
    for (const layer of ["back", "bodyFront", "headBack", "under", "over", "top"]) { P.start(form.id + layer); this.g[layer].innerHTML = form.art && form.art[layer] ? form.art[layer](P) : ""; }
    const a = form.aerial || [374, 30, 0]; this.g.aerial.setAttribute("transform", `translate(${a[0]} ${a[1]}) rotate(${a[2]})`);
    const b = form.build || {}; this.build = { size: 1, head: 1, body: 1, drop: 0, ...b };
    const B = this.build;
    this.g.figure.setAttribute("transform", `translate(372 1372) scale(${B.size}) translate(-372 -1372)`);
    this.g.body.setAttribute("transform", `translate(372 1372) scale(${B.body}) translate(-372 -1372)`);
    if (this.now) this.draw();
  }
  express(e) {
    const n = [...e.bL, ...e.bR, ...e.pup, ...e.lid, e.tilt, e.lift || 0];
    if (this.mouthName !== e.mouth) { this.mouthName = e.mouth; this.g.mouth.innerHTML = this.mouths[e.mouth]; }
    this.want = n; if (!this.now || this.still) this.now = [...n];
    this.run();
  }
  run() {
    if (this.raf) return;
    const tick = () => {
      this.raf = 0; let busy = false;
      this.now = this.now.map((v, i) => { const d = this.want[i] - v; if (Math.abs(d) > .004) { busy = true; return v + d * .24; } return this.want[i]; });
      this.draw(); if (busy) this.raf = requestAnimationFrame(tick);
    };
    this.raf = requestAnimationFrame(tick);
  }
  draw() {
    const [lx, ly, lr, rx, ry, rr, px, py, ps, l0, l1, tilt, lift] = this.now, B = this.build, set = (k, v) => this.g[k].setAttribute("transform", v);
    set("browL", `translate(${lx} ${ly}) rotate(${lr} 246 296)`); set("browR", `translate(${rx} ${ry}) rotate(${rr} 492 288)`);
    this.eyes.forEach((e, i) => {
      set("pup" + i, `translate(${px + this.look[0]} ${py + this.look[1]}) translate(${e.px} ${e.py}) scale(${ps}) translate(${-e.px} ${-e.py})`);
      const t = Math.max(i ? l1 : l0, this.blink), y = e.cy - e.r * .72 + t * e.r * 1.1, bow = -20 + 52 * t, x0 = e.cx - e.r, x1 = e.cx + e.r, k = t > .8 ? e.r * .3 : 0;
      this.g["lid" + i].setAttribute("d", t < .02 ? "" : `M${x0} ${e.cy - e.r}L${x1} ${e.cy - e.r}L${x1} ${y}Q${e.cx} ${y + bow} ${x0} ${y}Z` + (t > .8 ? `M${x0} ${y - 6}L${x1} ${y - 6}L${x1} ${e.cy + e.r}L${x0} ${e.cy + e.r}Z` : ""));
      this.g["lash" + i].setAttribute("d", t < .02 ? "" : `M${x1 - k} ${y}Q${e.cx} ${y + bow} ${x0 + k} ${y}`);
    });
    this.g.mouth.setAttribute("transform", `translate(${BON.boy.mouthAt}) translate(366 566) scale(${1 - this.level * .08} ${1 + this.level * .35}) translate(-366 -566)`);
    const dy = (1 - B.body) * (1372 - 745) + B.drop + lift;
    set("head", `translate(0 ${dy}) rotate(${tilt} 372 760) translate(372 745) scale(${B.head}) translate(-372 -745)`);
  }
  lookAt(dx, dy) { this.look = [Math.max(-9, Math.min(9, dx)), Math.max(-7, Math.min(7, dy))]; if (this.now) this.draw(); }
  shut(v) { this.blink = v; if (this.now) this.draw(); }
  /* 0 to 1: how loud he is right now. The bubble uses it today, a real voice can use it later. */
  talk(level) { this.level = this.still ? 0 : level; if (this.now) this.draw(); }
};

/* HOW HE FEELS. Each expression is a set of numbers for face.js. Add a new one by adding a line.
   bL, bR  eyebrows [right, down, turn]     pup  pupils [right, down, size]
   lid     eyelids [left, right], 0 open to 1 shut     tilt  head, in degrees     mouth  a drawing in face.js */
BON.expressions = {
  himself:       { label: "Himself",       bL: [0, 0, 0],     bR: [0, 0, 0],     pup: [0, 0, 1],      lid: [0, 0],     tilt: 0,  mouth: "serious" },
  curious:       { label: "Curious",       bL: [0, -16, -3],  bR: [2, -20, 5],   pup: [6, -10, 1.1],  lid: [0, 0],     tilt: 5,  mouth: "o" },
  amused:        { label: "Amused",        bL: [0, -4, -4],   bR: [0, -14, 7],   pup: [6, 0, 1],      lid: [.2, .2],   tilt: -3, mouth: "side" },
  confused:      { label: "Confused",      bL: [6, 4, 13],    bR: [0, -18, 9],   pup: [-10, 4, .84],  lid: [0, 0],     tilt: 7,  mouth: "wavy" },
  excited:       { label: "Excited",       bL: [0, -20, -4],  bR: [0, -22, 5],   pup: [2, -4, 1.24],  lid: [0, 0],     tilt: 0,  mouth: "grin" },
  concentrating: { label: "Concentrating", bL: [10, 9, 9],    bR: [-10, 12, -9], pup: [0, 12, .92],   lid: [.34, .34], tilt: 2,  mouth: "tongue" },
  sceptical:     { label: "Sceptical",     bL: [6, 10, 8],    bR: [0, -20, 4],   pup: [-8, 2, .92],   lid: [.46, .1],  tilt: -5, mouth: "skew" },
  proud:         { label: "Proud",         bL: [0, -12, -5],  bR: [0, -14, 6],   pup: [0, 6, 1],      lid: [.5, .5],   tilt: -2, lift: -14, mouth: "smile" }
};

/* WHO HE IS TODAY. A form is one entry here and nothing else: clothes, build, temper. The engine never needs to change.
   art    drawings over or behind the boy. back, bodyFront, headBack, under (the mouth), over, top (last)
   aerial [right, down, turn] where his one long curl comes out. It always comes out somewhere.
   build  size, head, body, drop (a shorter neck)
   rest   the expression he goes back to       temper  how the same boy talks in this form
   think  which way of thinking he uses on the board (see mind.js) */
BON.forms = { list: [], add(f) { const i = this.list.findIndex(x => x.id === f.id); i < 0 ? this.list.push(f) : this.list[i] = f; }, get(id) { return this.list.find(f => f.id === id) || this.list[0]; } };

BON.forms.add({ id: "original", name: "ORIGINAL BON", short: "the boy himself", rest: "himself", think: "balance",
  hello: "It's me. No costume.", temper: "You are yourself, no costume. Serious face, warm underneath." });

BON.forms.add({ id: "lil", name: "LIL BON", short: "little mischief", rest: "curious", think: "why", aerial: [372, -66, 0],
  hello: "I'm small. My pockets aren't.", temper: "You are the little one. Ask the simple question nobody dares to ask, mostly why and what if. Very short sentences.",
  build: { size: .84, head: 1.1, body: .8, drop: 118 },
  art: { top: P => {
    const dome = "M78 214C40 60 180-74 372-76C570-76 712 54 672 214C640 178 560 158 478 152C474 82 276 82 272 152C190 158 112 180 78 214Z";
    return P.shape("M92 150C30 150-70 196-112 262C-70 290 30 262 92 216Z", 8) + P.hatch("M80 160L-80 226", "M84 208L-60 262", 16, 2.4, .5) +
      P.shape(dome, 9) + P.line("M372-76C368-30 366 40 370 98", 4, .6) + P.line("M372-76C240-50 170 60 172 172", 4, .55) + P.line("M372-76C510-50 584 60 580 168", 4, .55) +
      P.shape("M350-78C352-96 392-96 396-78Z", 6) + P.line("M262 150C330 128 420 128 488 150", 13, .85) + P.line("M262 164C330 142 420 142 488 164", 4, .6) +
      P.hatch("M590-10C650 40 690 120 674 200", "M560 20C600 60 620 120 612 170", 24, 2.4, .5) + P.hatch("M84 200C74 130 100 60 140 20", "M120 176C116 130 130 90 156 60", 12, 2.2, .4);
  } } });

BON.forms.add({ id: "wizard", name: "BON WIZARD", short: "makes things out of things", rest: "amused", think: "combine", aerial: [642, 74, 38],
  hello: "Give me two things that don't belong together.", temper: "You are the maker of magic. You join two things that don't belong together into one that works, and you always say what the first real step would be. No magic words, no spells.",
  art: { back: P => P.shape("M806 1390C800 1100 812 760 800 470C798 452 822 450 826 470C838 760 828 1100 836 1390Z", 7) + P.hatch("M806 1360L804 480", "M822 1350L814 490", 46, 2, .5) +
      P.shape("M790 480C750 440 752 392 772 366C768 420 800 440 814 446C830 440 862 420 858 366C880 392 878 442 838 480Z", 7) + P.shape("M813 316C848 316 866 344 864 372C862 404 840 422 813 422C786 422 764 404 762 372C760 344 780 316 813 316Z", 7) + P.line("M784 352C792 338 804 332 818 332", 4, .6) +
      [0, 1, 2, 3, 4, 5, 6, 7].map(i => { const a = -Math.PI * (i / 7), c = Math.cos(a), s = Math.sin(a); return P.line(`M${813 + c * 74} ${366 + s * 74}L${813 + c * (96 + i % 2 * 14)} ${366 + s * (96 + i % 2 * 14)}`, 5, .7); }).join(""),
    top: P => {
      const cone = "M112 116C150-30 214-170 322-268C376-318 452-340 520-312C572-290 602-240 598-186C574-226 530-240 498-214C560-110 612-10 640 112C520 160 250 164 112 116Z";
      const star = (x, y, r) => { let d = ""; for (let i = 0; i <= 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .42 : r; d += (i ? "L" : "M") + (x + Math.cos(a) * q) + " " + (y + Math.sin(a) * q); } return P.line(d + "Z", 4.5, .8, true); };
      return P.shape("M-76 196C10 96 210 62 372 62C560 60 748 92 826 176C780 226 570 226 384 222C190 226-6 246-76 196Z", 9) + P.hatch("M-50 200C150 236 600 236 800 182", "M-10 176C160 206 600 206 760 166", 74, 2.4, .5) +
        P.shape(cone, 9) + P.hatch("M640 112C612-10 560-110 498-214", "M560 128C540 30 510-70 452-170", 60, 2.6, .55) + P.hatch("M598-186C574-226 530-240 498-214", "M560-262C530-280 490-276 456-250", 16, 2.2, .5) +
        P.line("M132 66C260 112 500 110 624 60", 7, .85) + P.hatch("M126 78C260 124 500 122 628 72", "M114 114C250 160 520 158 640 110", 70, 3, .7) + P.shape("M338 84L406 84L408 150L336 150Z", 7) + P.shape("M354 100L390 100L390 134L354 134Z", 4) +
        star(300, -20, 34) + star(430, -120, 22) + star(236, 34, 15) + P.line("M420 10C400 30 408 66 440 66C420 56 412 32 420 10Z", 4, .8, true) + P.line("M330-140C350-150 380-150 396-140", 4, .5) + P.line("M250-60C262-72 280-80 296-82", 4, .5);
    } } });

BON.forms.add({ id: "albus", name: "BON ALBUS", short: "old, and in no hurry", rest: "himself", think: "one", aerial: [372, -150, 0],
  hello: "Sit. There's time.", temper: "You are very old and in no hurry. Say less than you know. Usually give one calm sentence and one good question, and see the long line of a life, family first.",
  build: { size: .97 },
  art: { headBack: P => P.paper("M60 300C10 500 0 700 30 860C90 900 150 880 160 800L590 800C610 880 660 900 716 860C750 700 740 500 690 300Z") + P.hatch("M50 380C30 420 60 470 110 500", "M0 820C30 960 100 990 170 900", 34, 3.4, .6, -34) + P.hatch("M640 500C690 470 716 420 700 380", "M590 900C640 990 706 960 744 820", 34, 3.4, .6, 34) +
      P.shape("M280-20C250-110 300-172 372-172C448-172 496-112 466-20Z", 7) + [[330, -80, 44], [400, -96, 46], [372, -130, 36], [436, -60, 32], [310, -44, 30]].map(c => P.curl(...c, c[0], 3.4, .65)).join("") + P.shape("M282-20C330-40 420-40 464-20L460 12C420-6 330-6 286 12Z", 6),
    under: P => {
      const beard = "M132 540C92 700 120 880 190 1010C250 1120 330 1190 384 1300C424 1190 510 1110 566 1004C636 870 652 690 620 536C590 600 520 640 470 622C440 612 300 612 268 622C214 640 160 600 132 540Z";
      return P.paper(beard) + P.hatch("M136 556C170 612 220 640 270 624L372 618", "M190 980C250 1100 330 1190 380 1290", 58, 3.6, .62, -30) + P.hatch("M372 618L470 624C520 640 590 604 616 552", "M388 1290C430 1190 510 1100 566 980", 58, 3.6, .62, 30) + P.line("M132 540C92 700 120 880 190 1010C250 1120 330 1190 384 1300", 7) + P.line("M620 536C652 690 636 870 566 1004C510 1110 424 1190 384 1300", 7) +
        P.line("M240 760C262 860 300 940 350 1010", 6, .7) + P.line("M500 740C486 850 450 930 400 1010", 6, .7);
    },
    over: P => { const l = "M362 512C330 512 290 520 256 544C222 568 180 574 156 556C164 610 224 626 270 598C306 576 340 552 362 540Z", r = "M366 512C400 512 440 518 476 542C510 566 552 572 578 552C570 608 510 624 462 596C428 574 392 552 366 540Z";
      return P.shape(l, 6) + P.shape(r, 6) + P.hatch("M356 516C300 520 250 546 180 566", "M340 546C300 576 250 612 196 600", 24, 2.6, .55, 0) + P.hatch("M372 516C430 520 480 546 556 562", "M388 546C430 576 480 610 540 598", 24, 2.6, .55, 0); },
    top: P => "" } });

BON.forms.add({ id: "dragon", name: "BON DRAGON", short: "burns the weak ideas", rest: "sceptical", think: "burn",
  hello: "Show me the weakest one. I'll be kind about it. Mostly.", temper: "You are the one with fire. Find the weakest point and say it plainly, with the reason and with something better. Hard on ideas, never on people.",
  art: { back: P => {
      const wing = m => { const X = x => m ? 744 - x : x, q = s => s.replace(/(-?\d+) (-?\d+)/g, (_, a, b) => X(+a) + " " + b);
        return P.shape(q("M110 1080 C40 960 0 860 -20 700 C-60 690 -110 700 -150 740 C-130 800 -140 860 -160 910 C-120 910 -90 940 -84 990 C-40 980 -10 1010 -4 1060 C30 1060 70 1080 90 1130 Z"), 8) + P.line(q("M-20 700 C-50 760 -100 850 -160 910"), 5, .7) + P.line(q("M-20 700 C-20 800 -50 910 -84 990"), 5, .7) + P.line(q("M-20 700 C10 830 10 960 -4 1060"), 5, .7) + P.line(q("M-20 700 C-26 680 -40 664 -60 656"), 8, .85) + P.hatch(q("M-20 730 L-4 1040"), q("M20 860 L70 1060"), 26, 2.4, .45) + P.hatch(q("M-30 720 L-84 960"), q("M-10 780 L-20 960"), 20, 2.2, .35); };
      return wing(0) + wing(1); },
    headBack: P => "",
    over: P => {
      const horn = (d, a, b, ribs) => P.shape(d, 8) + P.hatch(a, b, 26, 2.8, .6) + ribs.map(r => P.line(r, 5, .7)).join("");
      const scale = (x, y, r) => P.line(`M${x - r} ${y}C${x - r} ${y + r * 1.2} ${x + r} ${y + r * 1.2} ${x + r} ${y}`, 3.4, .6);
      return horn("M150 92C110 0 60-90 96-262C150-190 200-120 262 32C230 74 190 92 150 92Z", "M262 32C200-120 150-190 96-262", "M216 60C170-60 130-130 100-220", ["M136 56C170 66 220 40 246 0", "M112-2C146 6 186-20 206-62", "M90-70C116-62 146-84 162-122", "M84-140C100-134 118-146 130-172"]) +
        horn("M600 92C640 0 690-90 654-262C600-190 550-120 488 32C520 74 560 92 600 92Z", "M600 92C640 0 690-90 654-262", "M560 82C600 0 640-90 650-200", ["M614 56C580 66 530 40 504 0", "M638-2C604 6 564-20 544-62", "M660-70C634-62 604-84 588-122", "M666-140C650-134 632-146 620-172"]) +
        [[172, 590], [198, 604], [224, 618], [186, 622], [212, 636], [238, 648], [556, 588], [530, 604], [504, 618], [544, 622], [518, 636], [492, 648]].map(c => scale(c[0], c[1], 13)).join("") +
        P.line("M462 510C500 520 520 500 552 520C590 540 620 520 650 540", 4, 0) + [[470, 530, 20], [508, 540, 26], [560, 532, 34]].map(() => "").join("");
    },
    top: P => P.shape("M318 602L330 632L342 599Z", 5) + P.shape("M404 588L416 618L426 584Z", 5) + [[650, 620, 30], [712, 584, 42], [792, 520, 54]].map(c => P.curl(c[0], c[1], c[2], 2, 4.5, .6)).join("") } });

BON.forms.add({ id: "lion", name: "BON LION", short: "picks one and stands behind it", rest: "proud", think: "stand",
  hello: "Which one do we stand behind?", temper: "You are the one with courage. Pick one thing, stand behind it and say what to drop. Protect the people around the artist, the children first. Never roar.",
  art: { back: P => P.line("M640 1372C760 1340 850 1230 830 1100C822 1050 850 1010 880 1000", 20, .85) + P.paper("M880 1010C850 960 860 900 900 870C920 920 920 980 880 1010Z") + P.hatch("M862 1000C850 980 880 1010 896 990", "M850 890L912 860", 16, 4, .7),
    headBack: P => {
      let s = P.paper("M372-150C640-160 850 60 850 380C850 700 660 890 372 900C90 890-110 700-110 380C-110 60 110-160 372-150Z");
      for (const [rx, ry, len, n, o] of [[360, 400, 150, 74, .75], [330, 370, 110, 60, .6]]) for (let i = 0; i < n; i++) {
        const a = i / n * 2 * Math.PI + P.rnd() * .05, c = Math.cos(a), q = Math.sin(a), L = len * (.75 + P.rnd() * .45), sw = 30 + P.rnd() * 40, x = 372 + c * rx, y = 372 + q * ry, X = 372 + c * (rx + L), Y = 372 + q * (ry + L);
        s += P.line(`M${x} ${y}C${x + c * L * .4 - q * sw} ${y + q * L * .4 + c * sw} ${X - q * sw * .8} ${Y + c * sw * .8} ${X} ${Y}C${X + q * 18} ${Y - c * 18} ${X + q * 34 - c * 20} ${Y - c * 34 - q * 20} ${X + q * 22 - c * 34} ${Y - c * 22 - q * 34}`, 5 + P.rnd() * 3, o);
      }
      return s; },
    over: P => { const ear = (x, k) => P.shape(`M${x - 62 * k} 92C${x - 96 * k}-10 ${x - 40 * k}-74 ${x + 20 * k}-52C${x + 70 * k}-34 ${x + 84 * k} 20 ${x + 70 * k} 56Z`, 8) + P.hatch(`M${x - 36 * k} 70C${x - 60 * k} 0 ${x - 20 * k}-36 ${x + 20 * k}-24`, `M${x + 10 * k} 60C${x} 30 ${x + 20 * k} 10 ${x + 44 * k} 20`, 24, 3, .6);
      const w = [["M250 528C190 516 120 520 44 540", 1], ["M248 546C180 548 110 566 40 600", 1], ["M254 562C200 578 140 606 84 650", 1], ["M486 520C550 506 620 508 700 526", 1], ["M488 538C556 538 630 552 704 584", 1], ["M482 556C540 570 600 596 656 638", 1]];
      return ear(150, 1) + ear(590, -1) + w.map(q => P.line(q[0], 4.2, .8)).join(""); } } });

BON.forms.add({ id: "rabbit", name: "BON RABBIT", short: "quick, three at a time", rest: "excited", think: "quick",
  hello: "Quick quick. Three ideas, keep one.", temper: "You are the quick one. Give three short ideas, one line each, and mark which is ready and which is just fun. Then stop.",
  build: { size: .97 },
  art: { headBack: P => P.shape("M196 90C110-40 90-230 150-326C196-344 262-250 296-110C310-40 306 40 300 90Z", 9) + P.hatch("M176-250C150-160 166-40 216 60", "M214-230C250-140 276-40 272 60", 44, 3, .5) + P.line("M176-256C146-150 164-30 214 62", 5, .7) +
      P.shape("M452 90C440 0 450-130 500-226C540-300 610-316 660-268C720-210 742-150 716-96C690-130 650-150 612-140C600-60 580 30 556 90Z", 9) + P.shape("M612-140C600-196 620-250 660-268C720-210 742-150 716-96C690-130 650-150 612-140Z", 8) + P.hatch("M640-240L720-120", "M622-160L700-116", 20, 3, .6) + P.hatch("M510-170C480-90 474 0 482 70", "M586-130C570-50 550 20 530 70", 36, 3, .5),
    over: P => ["M252 530C190 520 120 518 50 530", "M250 546C186 548 120 562 56 588", "M486 522C550 508 624 506 694 516", "M488 538C552 538 622 550 690 576"].map(d => P.line(d, 4, .75)).join(""),
    top: P => `<g transform="translate(6 20)">` + P.shape("M334 566L332 622C340 632 360 632 365 622L366 568Z", 6) + P.shape("M366 568L367 622C374 632 394 630 400 620L398 566Z", 6) + "</g>" } });

BON.forms.add({ id: "yo", name: "BON YO", short: "streetwise groove", rest: "sceptical", think: "stand",
  aerial: [372, -66, 0], hello: "Yo. Does it move a room or not?", temper: "You are the streetwise one with paint on the fingers. Test everything against one question: would it move a room? Loose, funny, never mean.", medium: "spray paint",
  art: { bodyFront: P => `<g transform="translate(0 -156)">` + P.line("M236 900C200 980 230 1060 300 1090", 20, .85) + P.line("M512 890C560 980 520 1060 450 1090", 20, .85) + P.shape("M262 1040C230 1060 226 1140 262 1176C300 1190 336 1160 334 1110C330 1060 300 1030 262 1040Z", 9) + P.shape("M486 1040C520 1060 524 1140 488 1176C450 1190 414 1160 416 1110C420 1060 450 1030 486 1040Z", 9) + P.hatch("M250 1060C240 1100 246 1150 266 1166", "M320 1080C324 1110 318 1140 306 1156", 22, 3, .65) + P.hatch("M430 1080C426 1110 432 1140 444 1156", "M500 1060C510 1100 504 1150 484 1166", 22, 3, .65) + "</g>",
    top: P => P.shape("M70 214C40 60 180-74 372-76C570-76 706 54 676 200C540 150 210 150 70 214Z", 9) + P.shape("M330 176C480 150 690 150 852 214C860 246 830 262 790 256C650 226 480 214 340 226Z", 9) + P.hatch("M350 216C480 204 650 216 790 246", "M360 194C490 176 680 184 830 226", 60, 2.6, .55) + P.line("M372-76C368-10 366 70 366 160", 4, .6) + P.line("M372-76C240-50 170 60 172 176", 4, .55) + P.line("M372-76C510-50 584 60 580 160", 4, .55) + P.shape("M350-78C352-96 392-96 396-78Z", 6) + P.line("M250 110L236 30L276 66L300 14L322 66L364 28L350 110Z", 8, .9, true),
    back: P => P.line("M-120 60L-150-110L-80-40L-40-150L10-46L76-120L54 56Z", 15, .85, true) + P.line("M-90 66L-88 150", 7, .7) + P.line("M-20 62L-22 200", 8, .7) + P.line("M36 60L38 122", 6, .7) } });

BON.forms.list = BON.forms.list.filter(f => f.id !== "albus");
(() => {
  // what he says when you press him, per page
  const LINES = {
    home: [["BON DRUM is one file. Pay once, keep it.", "proud"], ["Still paying rent for your DJ software? Give me two hours.", "sceptical"], ["Truth first. The desk isn't built yet.", "himself"], ["In creative work, I leave the happy accidents in.", "amused"], ["The artist leads. The final cut is yours.", "proud"]],
    drum: [["All the levels start at zero. You decide what gets loud.", "himself"], ["Sixteen steps. You only need four to start.", "curious"]],
    keys: [["You don't need to know the chord. Your ear does.", "amused"], ["Button one and button six. Try those two together.", "curious"], ["If a wrong note sounds good, keep it.", "proud"]],
    session: [["It's free software. You pay for the two hours, not for the program.", "himself"], ["Bring the music you know best.", "curious"], ["If it isn't for you, say so. Your old setup is still there.", "proud"]]
  };
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches, hosts = new Map();
  function meet(box) {
    if (hosts.has(box)) return hosts.get(box);
    const him = box.querySelector(".him"), said = box.querySelector(".said"), face = new BON.Face(him), lines = LINES[box.dataset.lines];
    him.querySelector("svg").setAttribute("aria-hidden", "true");
    let form = BON.forms.get(box.dataset.form), n = 0, t, back;
    const say = (text, mood) => {
      clearInterval(t); clearTimeout(back); face.express(BON.expressions[mood]); face.talk(0);
      if (still) { said.textContent = text; return; }
      let i = 0; t = setInterval(() => { i++; said.textContent = text.slice(0, i); face.talk(/[\s.,?]/.test(text[i] || " ") ? .1 : .3 + Math.random() * .7); if (i >= text.length) { clearInterval(t); face.talk(0); } }, 28);
      back = setTimeout(() => face.express(BON.expressions[form.rest]), 9000);
    };
    const wear = f => { form = f; face.wear(f); face.express(BON.expressions[f.rest]); }; wear(form);
    him.onclick = () => { say(...lines[n++ % lines.length]); him.classList.remove("boing"); void him.offsetWidth; him.classList.add("boing"); };
    addEventListener("pointermove", e => { const r = him.getBoundingClientRect(); if (r.width) face.lookAt((e.clientX - r.left - r.width / 2) / 60, (e.clientY - r.top - r.height * .42) / 60); }, { passive: true });
    if (!still) (function blink() { setTimeout(() => { if (!document.hidden) { face.shut(1); setTimeout(() => face.shut(0), 120); } blink(); }, 2600 + Math.random() * 4800); })();
    const h = { say, wear, face, get form() { return form; } }; hosts.set(box, h); return h;
  }
  const pads = document.querySelector(".pads");
  if (pads) { const box = document.querySelector(".top"), mark = id => pads.querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", b.dataset.f === id));
    pads.append(...BON.forms.list.map(f => { const b = document.createElement("button"); b.type = "button"; b.dataset.f = f.id; b.textContent = f.name; b.onclick = () => { const h = meet(box); h.wear(f); h.say(f.hello, f.rest); mark(f.id); if (innerWidth <= 820) box.querySelector(".bubble").scrollIntoView({ behavior: still ? "auto" : "smooth" }); }; return b; })); mark("original"); }
  const wave = document.querySelector(".wave");
  if (wave) { let w = ""; for (let i = 0; i < 100; i++) { const a = i - 50, h = a < 0 ? 5 + 5 * Math.abs(Math.sin(i * 7.3)) : (26 + 170 * Math.exp(-a / 13)) * (.62 + .38 * Math.abs(Math.sin(i * 5.1))); w += `<rect x="${i * 12 + 3}" y="${100 - h / 2}" width="6" height="${h}" fill="${a < 0 ? "#B9BCC1" : "#1A1918"}"/>`; } wave.innerHTML = w; }
  // the steps run with the music: 124 beats a minute, four steps a beat
  const play = document.getElementById("play"), song = document.getElementById("song");
  if (play) { const row = document.querySelector(".steps"); row.innerHTML = "<i></i>".repeat(16); let last = -1;
    const tick = () => { const s = song.paused ? -1 : Math.floor(song.currentTime * 124 / 15) % 16; if (s !== last) { row.children[last]?.classList.remove("on"); row.children[s]?.classList.add("on"); last = s; } if (!song.paused) requestAnimationFrame(tick); };
    play.onclick = () => song.paused ? song.play().catch(() => { play.textContent = "Can't play here"; }) : song.pause();
    song.onplay = () => { play.textContent = "Stop"; tick(); }; song.onpause = () => { play.textContent = "Hear it"; if (!song.ended) song.currentTime = 0; tick(); }; song.onended = song.onpause; }
  // eight real chords, recorded from BON KEYS; "Play them for me" presses the same buttons
  const tune = document.getElementById("tune"); let hush = () => {};
  if (tune) { const keys = [...document.querySelectorAll(".chords .steps button")]; let next, busy = false;
    const press = k => { const a = k.querySelector("audio"); a.currentTime = 0; a.play().catch(() => {}); k.classList.add("on"); clearTimeout(k.t); k.t = setTimeout(() => k.classList.remove("on"), 420); };
    hush = () => { clearTimeout(next); busy = false; tune.textContent = "Play them for me"; keys.forEach(k => k.querySelector("audio").pause()); };
    keys.forEach(k => k.onclick = () => { if (busy) hush(); press(k); });
    tune.onclick = () => { if (busy) return hush(); busy = true; tune.textContent = "Stop"; const order = [0, 5, 2, 6, 0, 3, 4, 7]; let i = 0; (function go() { if (i === order.length) { next = setTimeout(hush, 1200); return; } press(keys[order[i++]]); next = setTimeout(go, 1935); })(); }; }
  const wake = () => document.querySelectorAll("main:not([hidden]) .host").forEach(meet);
  // in the draft all pages sit in one file and the address after # picks one
  const mains = document.querySelectorAll("main");
  if (mains.length > 1) { const turn = () => { let id = location.hash.slice(1); if (![...mains].some(m => m.dataset.page === id)) id = "home"; mains.forEach(m => m.hidden = m.dataset.page !== id); hush(); song.pause(); scrollTo(0, 0); wake(); }; addEventListener("hashchange", turn); turn(); } else wake();
})();
