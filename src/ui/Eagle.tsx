/** The mark of Eagleish: an eagle whose wings are the pages of an open book and whose tail is its bookmark. */
export const EagleHead = () => (
  <svg className="eagle-head" viewBox="0 0 64 64" aria-hidden="true">
    <path d="M26 42h12v21l-6 -5.500l-6 5.500z" fill="#ffc21a" />
    <path d="M31 33C25 25 14 21 4 22L8 30L5 32L10 38L8 40L13 47C20 45 27 47 32 53C37 47 44 45 51 47L56 40L54 38L59 32L56 30L60 22C50 21 39 25 33 33z" fill="#9db4ff" />
    <path d="M31 28C25 20 13 15 2 16L6 24L3 26L8 32L6 34L12 41C19 39 27 42 32 48C37 42 45 39 52 41L58 34L56 32L61 26L58 24L62 16C51 15 39 20 33 28z" fill="#fff" />
    <path d="M25 31C21 18 25 6 34 5C40 4.500 44 8 44 13C43 20 38 21 38 31L32 38z" fill="#fff" />
    <path d="M32 33v14" stroke="#9db4ff" strokeWidth="2.200" strokeLinecap="round" />
    <path d="M42 8.500C48 7.500 53 10.500 52 17C49 14.800 46 15 43 16C41.500 13.500 41 11 42 8.500z" fill="#ffc21a" /><circle cx="37.500" cy="11.500" r="2.100" fill="#17203d" />
  </svg>
)

export const Wordmark = () => <a className="wordmark" href="#/" aria-label="Eagleish, ana səhifə"><EagleHead /><span>Eagleish</span></a>

/** The same bird in flight, seen from the side. */
export const EagleFly = () => (
  <svg className="eagle-fly" viewBox="0 0 120 90" aria-hidden="true">
    <path className="wing back" d="M56 46C50 26 34 10 12 6C18 12 20 16 21 20C14 18 10 18 6 19C16 24 22 30 24 34C20 34 17 35 14 37C28 40 38 48 46 56z" fill="#1b2a6b" />
    <path d="M8 62L34 50C48 42 66 40 82 42C90 43 94 47 94 54C88 63 70 68 50 66C36 65 22 68 12 74L18 66z" fill="#2f45c5" />
    <path d="M8 62L30 52L28 62L12 74L18 66z" fill="#fff" />
    <path d="M90 26C92 23 95 24 96 27C104 29 109 35 109 43C109 53 101 60 91 60C85 60 80 57 77 53C74 40 80 29 90 26z" fill="#fff" />
    <path d="M104 40C111 39 117 43 117 48C113 52 108 53 103 51C101 47 102 42 104 40z" fill="#ffc21a" />
    <circle cx="96" cy="41" r="4.200" fill="#17203d" /><circle cx="97.500" cy="39.500" r="1.500" fill="#fff" />
    <path className="wing" d="M52 50C52 28 62 12 82 2C80 10 80 14 81 18C87 13 91 11 96 10C90 18 88 24 88 29C91 27 94 27 97 28C86 36 80 46 74 56z" fill="#4058d6" />
  </svg>
)

/** The eagle on its way with a book. */
export const Courier = () => (
  <svg className="courier" viewBox="0 0 122 104" aria-hidden="true">
    <path d="M52 62l-3 12M66 62l2 11" stroke="#f28c00" strokeWidth="3.500" strokeLinecap="round" />
    <g transform="rotate(-7 58 86)"><path d="M36 74h44v25H36z" fill="#e01e5a" /><path d="M39 71h41v24H39z" fill="#fff" /><path d="M39 69h42v24H39z" fill="#ff3f70" /><path d="M39 69h5v24h-5z" fill="#c4134f" /><path d="M52 76h20M52 82h13" stroke="#fff" strokeWidth="2.600" strokeLinecap="round" /></g>
    <path className="wing back" d="M56 46C50 26 34 10 12 6C18 12 20 16 21 20C14 18 10 18 6 19C16 24 22 30 24 34C20 34 17 35 14 37C28 40 38 48 46 56z" fill="#1b2a6b" />
    <path d="M8 62L34 50C48 42 66 40 82 42C90 43 94 47 94 54C88 63 70 68 50 66C36 65 22 68 12 74L18 66z" fill="#2f45c5" />
    <path d="M8 62L30 52L28 62L12 74L18 66z" fill="#fff" />
    <path d="M90 26C92 23 95 24 96 27C104 29 109 35 109 43C109 53 101 60 91 60C85 60 80 57 77 53C74 40 80 29 90 26z" fill="#fff" />
    <path d="M104 40C111 39 117 43 117 48C113 52 108 53 103 51C101 47 102 42 104 40z" fill="#ffc21a" />
    <circle cx="96" cy="41" r="4.200" fill="#17203d" /><circle cx="97.500" cy="39.500" r="1.500" fill="#fff" />
    <path className="wing" d="M52 50C52 28 62 12 82 2C80 10 80 14 81 18C87 13 91 11 96 10C90 18 88 24 88 29C91 27 94 27 97 28C86 36 80 46 74 56z" fill="#4058d6" />
  </svg>
)

const BITS = ['#ffc21a', '#ff4d6d', '#2b4bff', '#00b86b', '#a04bff', '#12b5ff']
export const Confetti = () => (
  <span className="confetti" aria-hidden="true">{Array.from({ length: 28 }, (_, i) => (
    <i key={i} style={{ '--x': `${Math.cos(i * 2.400) * (70 + (i % 5) * 26)}px`, '--y': `${Math.sin(i * 2.400) * (60 + (i % 4) * 24) - 40}px`, background: BITS[i % 6] } as React.CSSProperties} />
  ))}</span>
)
