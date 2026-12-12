// Portraits are drawn in local coordinates so any number can share the counter.
(() => {
  'use strict';

  const ink = '#402e2a';
  const cream = '#fff3d9';
  const path = (fill, d, width = 0) =>
    `<path d="${d}" fill="${fill}" stroke-width="${width}"/>`;
  const shape = (fill, d, width = 3.5) => path(fill, d, width);
  const line = (d, width = 2.4, colour = ink) =>
    `<path d="${d}" fill="none" stroke="${colour}" stroke-width="${width}"/>`;
  const oval = (x, y, rx, ry, fill, width = 0) =>
    `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" stroke-width="${width}"/>`;
  const dot = (x, y, r, fill, width) => oval(x, y, r, r, fill, width);
  const group = (transform, art) => `<g transform="${transform}">${art}</g>`;
  const pair = art => art + group('translate(180 0) scale(-1 1)', art);
  const gem = (x, y, size) => group(`translate(${x} ${y}) scale(${size})`,
    shape('#ffcf50', 'M0-12Q1-2 9 0Q1 2 0 12Q-1 2-9 0Q-1-2 0-12Z', 2.4));

  function eyes(happy, x, y, r = 6) {
    return pair(group(`translate(${x} ${y})`, happy
      ? line('M-7 2Q0-10 7 2', 4.5)
      : oval(0, 0, r, r * 1.17, ink) +
        dot(-1.4, -2.6, r * .39, '#fff') + dot(2, 2.3, r * .18, '#ce9065')));
  }

  function blush(x, y, colour = '#f89782') {
    return pair(oval(x, y, 10.5, 5.6, colour) +
      group(`translate(${x} ${y})`, line('M-4 1l2-3m3 3 2-3', 1.45, '#ffd1ac')));
  }

  function snout(happy, y, nose = ink) {
    return group(`translate(90 ${y})`,
      (happy ? shape('#963e38', 'M-12 6Q0 2 12 6C12 28-12 28-12 6Z', 2.6) +
        path('#ff9885', 'M-8 14Q0 9 8 14Q1 26-8 14')
        : line('M0 2V6M-11 6Q-6 13 0 6Q6 13 11 6', 2.8)) +
      shape(nose, 'M-6 -1C-7-5 7-5 6-1Q0 8-6-1Z', 1.6));
  }

  function jacket(colour, shade, detail) {
    return shape(colour, 'M25 173Q26 131 56 120Q90 109 124 120Q154 131 155 173Z') +
      path(shade, 'M40 134Q90 170 140 134L145 155Q100 172 46 165Z') + detail;
  }

  function paws(fur, shadow) {
    return pair(shape(fur, 'M15 168C8 160 18 145 29 143Q47 139 57 159Q61 167 52 168Z') +
      path(shadow, 'M15 160Q24 166 35 163Q47 166 56 161Q57 166 52 166H17Z') +
      line('M28 158Q24 165 28 168M42 156Q39 162 43 167', 2.1));
  }

  function cat(happy) {
    return jacket('#316996','#1b4b69',
      shape('#fff9e7','M49 125L71 121L90 137L111 121L131 125L90 156Z',2.7) +
      shape('#d24538','M89 148L78 171H103L95 148Z',2.4) +
      dot(91,149,6,'#ed6543',2.5)) +
      shape('#eb913c','M32 73Q26 45 37 25Q41 19 69 46Q94 39 115 47Q139 22 145 31Q153 55 148 78C168 111 133 135 91 135Q29 136 26 100Q25 87 32 73Z') +
      path('#a95830','M30 86Q19 129 93 133Q148 131 152 98C137 131 50 138 30 86') +
      pair(path('#f9ae82','M38 62Q35 48 40 36L58 52Z') +
        path('#ab5226','M31 74Q42 76 48 84Q39 84 29 79ZM29 87Q43 88 46 93L27 94Z')) +
      path(cream,'M39 108Q49 98 61 103C74 105 77 91 90 91C104 91 105 105 121 103Q134 99 141 108Q126 132 90 132Q51 131 39 108') +
      path('#b8552a','M76 53L81 71L70 57M86 59Q93 95 97 54M109 55L102 71L116 56') +
      eyes(happy,65,86) + blush(50,100) + snout(happy,99,'#bf6655') +
      pair(line('M20 97L38 100M22 109L38 106M28 120L41 111',2.4)) +
      group('rotate(-8 89 40)',
        shape('#327caa','M54 44C25 14 64 6 86 8C111 7 138 21 126 38L117 51Z') +
        path('#448fbe','M53 37Q34 14 85 10Q61 18 69 37Z') +
        line('M83 9Q70 24 76 36M84 9Q99 16 105 36',1.9,'#185779') +
        shape('#21527a','M50 39Q84 29 123 41L122 56Q85 46 53 55Z',3) +
        line('M54 43Q74 37 118 44',2,'#faf0c1') +
        dot(85,35,12,'#184360',2) +
        group('translate(85 35)',dot(0,-5,2.2,'none',1.2).replace('stroke-width=', 'stroke="#ffcf67" stroke-width=')+
          line('M0-3V7M-4 0H4M-7 2Q0 12 7 2',2,'#ffce59'))) +
      paws('#ffe1ad','#e7ac63');
  }

  function shiba(happy) {
    return jacket('#47877f','#28645e',
      shape(cream,'M49 126L90 139L130 126L98 169H81Z',2.6) +
      shape('#d9583b','M78 137H102L94 150L100 171H80L86 150Z',2.5) +
      shape('#885233','M128 125L143 131L113 171H95Z',2.3) +
      line('M131 130L102 168',1.6,'#edb360')) +
      pair(shape('#bd6f34','M35 79C29 51 31 17 40 16Q52 14 78 54Z') +
        path('#fcbb91','M40 62Q38 43 43 30L64 56Z')) +
      shape('#e89a50','M31 78Q40 39 90 39Q140 39 149 78C169 109 144 137 90 137C36 137 11 109 31 78Z') +
      path('#ffdda1','M38 69Q57 33 114 47Q62 40 38 69') +
      path(cream,'M27 94Q56 111 73 94C83 85 97 85 107 94Q124 111 153 94Q156 130 90 135Q26 131 27 94') +
      pair(oval(64,64,8,4.7,cream)) + blush(46,104) +
      eyes(happy,63,85,5.6) +
      pair(dot(63,85,19,'none',2.9)+line('M44 82L31 78',3) +
        line('M50 79L55 73',2,'#ffffea')) + line('M82 83Q90 78 98 83',2.7) +
      snout(happy,103) + paws(cream,'#dca574');
  }

  function rabbit(happy) {
    return jacket('#9080b3','#716390',pair(line('M53 138L61 165M64 145L71 170',3,'#dfc9f1'))) +
      pair(shape('#b7b5ba','M60 82Q24 23 46 6C63-5 74 38 78 66Z') +
        path('#eea199','M60 65Q37 19 50 16Q58 13 71 64Z')) +
      shape('#cc526b','M113 132Q130 135 139 165L116 170L98 140Z') +
      shape('#ed8090','M48 119Q78 106 129 119Q147 146 103 152Q57 155 44 140Q37 131 48 119Z') +
      line('M52 137Q76 152 118 142',3,'#ffd3bd') +
      shape('#cac9cd','M35 90Q40 53 90 53Q140 53 145 90Q164 135 90 136Q16 135 35 90Z') +
      path('#fff3e3','M42 109Q53 97 66 105Q90 91 114 105Q126 98 138 109Q135 134 90 134Q48 132 42 109') +
      path('#ebe6e2','M62 64Q83 52 110 59Q89 57 90 68L84 64 80 70Z') +
      eyes(happy,66,92) + blush(53,108,'#fa9f99') + snout(happy,105,'#d97777') +
      pair(line('M24 107L39 109M25 118L40 114',1.9)) +
      group('translate(121 132) rotate(-19)',
        shape('#f58e99','M0-3Q-29-21-19 7Q-19 15 0 5Q23 19 23 3Q27-19 0-3Z',2.6) +
        line('M-11-1L11 1',2,'#9e3c59') + dot(0,0,7,'#ce5266',2)) +
      paws('#ede8e5','#b3adbc');
  }

  function panda(happy) {
    return jacket('#946040','#70412e',pair(line('M46 135L65 167M134 135L115 167',3,'#f4c770')) +
      shape('#2b7569','M43 118L68 124L90 137L112 124L137 118L90 156Z') +
      dot(90,150,8,'#fed163',2.5)) +
      pair(shape('#ffecd5','M29 83Q13 59 25 30Q26 19 52 34Q70 40 71 55Z') +
        path('#62372f','M37 68Q26 44 33 37Q51 37 63 56Z')) +
      shape('#bd4929','M30 73C44 30 124 17 150 73L159 86L154 89L161 103L152 102C145 146 31 146 28 102L19 103L26 89L21 86Z') +
      path('#e66b32','M36 73Q57 32 111 40Q107 44 105 47Q53 39 36 73') +
      pair(path(cream,'M34 100Q65 54 82 89L73 122L52 122Z') +
        path('#5c332e','M44 84Q65 61 78 83L67 114Q61 117 58 102Z') +
        oval(65,62,11,6,cream)) +
      path(cream,'M50 114Q63 123 69 103Q90 84 111 103Q117 123 130 114Q97 151 50 114') +
      pair(oval(65,86,9.8,10,'#ac563d')) +
      eyes(happy,65,86,6.3) + blush(41,99,'#f59172') + snout(happy,102) +
      paws('#73504a','#4e3433');
  }

  function frog(happy) {
    return jacket('#fbc33e','#de8525',
      shape('#e6a429','M39 118L55 113L89 140L126 113L144 120L116 155L90 144L62 155Z',3) +
      line('M90 143V169',3) + dot(100,157,3.5,cream,1.9)) +
      shape('#86be59','M39 73C23 36 70 18 84 52L96 52C110 18 157 36 141 73Q167 96 145 120C121 144 59 144 35 120Q13 96 39 73Z') +
      path('#e4edac','M35 108C51 95 129 95 145 108Q142 135 90 135Q38 135 35 108') +
      pair(dot(59,60,18,cream,2.8)+oval(84,85,2,3,'#386338')) +
      eyes(happy,59,60,8.1) + blush(45,94,'#f1966c') +
      (happy ? shape('#873e3b','M62 100Q90 110 118 100Q91 159 62 100Z',3) +
        path('#f09583','M75 116Q90 108 105 116Q90 133 75 116')
        : line('M63 102Q90 118 117 102',3.3)) +
      group('translate(118 30) rotate(-13)',
        shape('#348969','M-28 10C-34-4-10-20 8 4L-6 6L6 11Q-9 18-28 10Z',2.4) +
        Array.from({length:5},(_,k) => group('rotate('+k*72+')',oval(0,-10,7,9,'#fda8b5',2))).join('') +
        dot(0,0,6,'#ffd358',2)) +
      pair(shape('#8cc365','M17 157Q28 138 45 148C67 157 57 176 47 166Q41 172 34 166Q18 171 17 157Z',3)+
        line('M33 160L34 166M45 159L47 166',2.4));
  }

  function gull(happy) {
    return jacket('#fff5dd','#ccdae0',
      line('M30 156H150M25 166H155',5,'#2e6a88') +
      shape('#d44e39','M50 115Q90 136 130 115L99 145L109 165L90 157L73 166L81 145Z',2.6) +
      dot(90,141,7,'#ed7b45',2)) +
      shape('#fffff0','M39 84Q37 45 69 33L58 18Q73 16 84 27L86 14Q96 19 101 29C138 32 144 64 141 85L150 111Q127 138 90 135Q53 138 30 111Z') +
      path('#d4e2e5','M46 66Q41 99 90 125Q131 114 140 92L147 111Q92 157 33 111Z') +
      pair(path('#acc7ce','M53 66Q61 54 72 64L68 68Q62 63 53 66')) +
      eyes(happy,62,78) + blush(55,96) +
      shape('#ef9637',happy?'M64 98Q90 154 116 98Z':'M65 99Q90 127 115 99Z') +
      (happy ? shape('#8d3832','M70 101Q90 138 110 101Z',1.6) : '') +
      shape('#ffce4c','M65 99Q90 67 115 99Q92 106 65 99Z',3) +
      line('M81 93Q90 85 98 92',2,'#fff2a5') +
      pair(shape('#99b8c6','M11 167Q18 134 43 136Q58 143 61 168Z') +
        path('#fdf2dc','M18 163Q26 148 38 142Q32 155 50 166L22 166Z') +
        line('M27 159L24 166M39 157L40 167',2));
  }

  const draw = [cat, shiba, rabbit, panda, frog, gull];
  function portrait(i, happy = false) {
    const index = Number.isInteger(i) ? ((i % draw.length) + draw.length) % draw.length : 0;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 170" aria-hidden="true" stroke="${ink}" stroke-linecap="round" stroke-linejoin="round">
      ${draw[index](happy)}
      ${happy ? gem(16, 35, .89) + gem(165, 55, 1.2) + gem(151, 15, .63) : ''}
    </svg>`;
  }
  globalThis.BentoGuests = { portrait };
})();
