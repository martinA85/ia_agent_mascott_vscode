// Pixel art modifiable à la main. Une lettre = une couleur, un point = transparent.
// Le poisson regarde à droite. tail = nombre de colonnes qui ondulent. L'œil et la bouche sont dessinés par view.js.
window.PALETTE = { o: '#3a1c2e', m: '#ff8a3c', t: '#e0652a', v: '#ffb673', w: '#ffc48f', f: '#ffd24d', e: '#e8a92e', p: '#ff6f61',
  y: '#ffcf5c', r: '#e5556b', g: '#4fc48a', k: '#152433', c: '#8fe3f5', s: '#c3cad8', b: '#7a4a2b', a: '#a56a3d', h: '#ffffff', q: '#2f8f6a' };
window.BODIES = {
  1: { tail: 4, eye: [8, 3], mouth: [11, 5], rows: [
    '.......ff.....', '.....oooooo...', 'ff..ohhmmmmo..', 'fffomhhvmmmmo.', '.fftmhhmmmmmo.', '.fftmhfmmmmpo.', 'fffothffmwwwo.', 'ff..ohhwwwwo..', '.....oooooo...'] },
  2: { tail: 6, eye: [12, 5], mouth: [15, 8], rows: [
    '........fff.......', '.......feeff......', '.ff....oooooooo...', 'ffff..ohmhhmmmmo..', 'fefffohhvhhmmmmmo.', '.feffthhvhhmmmmmo.', '..fefthhmhhmmmmmo.', '.feffthhmffmmmmpo.',
    'fefffohhmfefmwwwo.', 'ffff..ohthffwwwo..', '.ff....oooooooo...', '.........ff.......'] },
  3: { tail: 9, eye: [16, 7], mouth: [19, 10], rows: [
    '...........ffff.......', '..........feeeff......', '.fff.....feefeeff.....', 'fffff.....oooooooo....', 'fefeff...ohmmhhmmmo...', '.fefeff.ohhvvhhmmmmo..', '..feefffohhvmhhmmmmmo.', '...fefefthhmmhhmmmmmo.',
    '..feefefthhmmhhmmmmmo.', '.feefffothhmffhmmmmpo.', 'fefeff..ohhmfeffmwwwo.', 'fffff....ohtwfeffwwo..', '.fff......oooofooo....', '...........ff..ff.....', '............f...f.....'] }
};
window.PROPS = {
  read: ['ooooooooo', 'ohhhohhho', 'ohssohsso', 'ohhhohhho', 'ohssohsso', 'ooooooooo'],
  write: ['......oo.', '.....orro', '....oyyo.', '...oyyo..', '..oyyo...', '..oho....', '..oo.....'],
  run: ['sssssssss', 'skkkkkkks', 'skgkkkkks', 'skkgkkkks', 'skgkggkks', 'skkkkkkks', 'sssssssss'],
  search: ['..sss....', '.scccs...', 'schcccs..', 'scccccs..', '.scccs...', '..sssa...', '.....aa..', '......aa.'],
  web: ['..ccccc..', '.ccggccc.', 'ccgggcccc', 'cggggggcc', 'ccgggccgc', '.cccgggc.', '..ccccc..'],
  ask: ['yyy', 'yyy', 'yyy', 'yyy', '.y.', '...', 'yyy', 'yyy'],
  shell: ['...ppppp...', '.pprprprpp.', 'pprprprprpp', '.ooohhhooo.', '...hhhh....', '.pphhhhpp..', 'ppprprprppp'],
  ball: ['.rrhh.', 'rrrhhh', 'rrhhcc', 'hhhccc', 'hhcccr', '.hccr.'],
  ring: ['.yy.', 'y..y', 'y..y', 'y..y', 'y..y', 'y..y', 'y..y', 'y..y', '.yy.'],
  heart: ['.rr.rr.', 'rhrrrrr', 'rrrrrrr', '.rrrrr.', '..rrr..', '...r...'],
  z: ['hhhh', '..h.', '.h..', 'hhhh'],
  mini: ['.....cc..', 'c...cccc.', '.c.cccckc', '.ccccccc.', 'c..cccc..'],
  chest: ['.aaaaaaaa.', 'abbbbbbbba', 'abbbyybbba', 'ayyyyyyyya', 'abbbyybbba', 'abbbbbbbba', 'aaaaaaaaaa'],
  rock: ['...sss....', '.ssssss...', 'sssssssss.', 'ssssssssss']
};
