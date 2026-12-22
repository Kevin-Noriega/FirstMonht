import React, { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { motion } from 'framer-motion';
import { gsap } from 'gsap';
import { Howl } from 'howler';
import { Heart, Sparkles, ArrowDown } from 'lucide-react';
import './styles.css';

// PERSONALIZA AQUÍ los textos y el nombre. No necesitas tocar el diseño.
const PARA = 'Mi persona favorita';
const FECHA = '21 · 12 · 2026';
const MENSAJES = [
  { overline: 'UN PEQUEÑO RECUERDO', title: 'Un mes, y tantas sonrisas.', body: 'Puede que parezca poquito tiempo, pero este primer mes me ha regalado momentos que quiero guardar con mucho cariño. Gracias por cada conversación, cada risa y cada instante compartido.' },
  { overline: 'ALGO QUE QUIERO QUE SEPAS', title: 'Me encanta coincidir contigo.', body: 'No hace falta que todo sea perfecto. Me gusta que podamos descubrirnos poco a poco, aprender el uno del otro y construir recuerdos a nuestra manera.' },
  { overline: 'POR MUCHOS MOMENTOS MÁS', title: 'Esto apenas comienza…', body: 'Hoy celebramos nuestro primer mes. Ojalá vengan muchos días bonitos, planes espontáneos y razones para sonreír. Feliz primer mes. ♡' }
];

const asset = (path) => `${import.meta.env.BASE_URL}${path}`;

function Bouquet() {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const [composed, setComposed] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    const context = canvas.getContext('2d', { willReadFrequently: true });
    if (!context) return;
    let frame = 0;
    let lastTime = -1;
    let active = true;
    let width = 0;
    let height = 0;
    let visited, queue;
    const draw = () => {
      if (!active) return;
      if (video.readyState >= 2 && video.videoWidth && video.currentTime !== lastTime) {
        lastTime = video.currentTime;
        if (!width) {
          width = Math.min(540, video.videoWidth);
          height = Math.round(width * video.videoHeight / video.videoWidth);
          canvas.width = width;
          canvas.height = height;
          visited = new Uint8Array(width * height);
          queue = new Int32Array(width * height);
        }
        context.drawImage(video, 0, 0, width, height);
        const image = context.getImageData(0, 0, width, height);
        const pixels = image.data;
        visited.fill(0);
        let head = 0, tail = 0;
        const enqueue = (i) => {
          if (i < 0 || i >= visited.length || visited[i]) return;
          visited[i] = 1;
          const p = i * 4;
          // Only near-black pixels connected to the outside are made transparent.
          const r = pixels[p], g = pixels[p+1], b = pixels[p+2];
          const peak = Math.max(r, g, b);
          // The renderer adds amber rays to its dark background.
          const ray = peak <= 125 && r > 0 && g / r > .60 && g / r < .78 && b / r > .31 && b / r < .51;
          if (peak > 24 && !ray) return;
          queue[tail++] = i;
          pixels[p+3] = 0;
        };
        for (let x = 0; x < width; x++) {
          enqueue(x);
          enqueue((height - 1) * width + x);
        }
        for (let y = 1; y < height - 1; y++) {
          enqueue(y * width);
          enqueue(y * width + width - 1);
        }
        while (head < tail) {
          const i = queue[head++];
          if (i % width) enqueue(i - 1);
          if (i % width < width - 1) enqueue(i + 1);
          enqueue(i - width);
          enqueue(i + width);
        }
        context.putImageData(image, 0, 0);
        setComposed(true);
      }
      frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);
    return () => { active = false; cancelAnimationFrame(frame); };
  }, []);

  return <div className={`bouquet-media ${composed ? 'is-composed' : ''}`}>
    <video ref={videoRef} src={asset('videos/ramo.mp4')} autoPlay loop muted playsInline
      aria-label="Ramo animado de tulipanes" />
    <canvas ref={canvasRef} aria-hidden="true" />
  </div>;
}
function App(){
  const [opened, setOpened] = useState(false);
  const sound = useRef(null);
  const hero = useRef(null);

  useEffect(() => {
    const music = new Howl({
      src: [asset('music/our-song.mp3')],
      html5: true,
      loop: true,
      volume: .65,
      onplayerror: () => {
        music.once('unlock', () => music.play());
      }
    });
    sound.current = music;
    return () => {
      music.unload();
      sound.current = null;
    };
  }, []);

  useEffect(() => {
    if (opened && hero.current) {
      gsap.fromTo(hero.current.querySelectorAll('.hero-animate'),
        { y: 24, opacity: 0 },
        { y: 0, opacity: 1, duration: 1, stagger: .16, ease: 'power3.out' });
    }
  }, [opened]);

  const openGift = () => {
    // Start playback directly from the tap to satisfy browser autoplay rules.
    sound.current?.play();
    setOpened(true);
  };
  return <main>
    <div className="grain" />
    {!opened && <motion.div className="intro" initial={{opacity:1}} exit={{opacity:0}}>
      <motion.div className="intro-card" initial={{y:24,scale:.96,opacity:0}} animate={{y:0,scale:1,opacity:1}} transition={{duration:.8}}>
        <span className="tiny-label">TENGO ALGO PARA TI</span><div className="intro-heart">♡</div>
        <h1>Un detalle<br/><i>para ti.</i></h1><p>He preparado algo pequeñito, pero con mucho cariño.</p>
        <button className="primary-btn" onClick={openGift}>Abrir mi regalo <Heart size={16}/></button>
        <span className="intro-date">{FECHA}</span>
      </motion.div>
    </motion.div>}
    {opened && <>
      <section className="hero" ref={hero}>
        <div className="hero-copy"><span className="eyebrow hero-animate"><Sparkles size={14}/> UN MES JUNTOS</span><h1 className="hero-animate">Para ti,<br/><em>{PARA}.</em></h1><p className="hero-sub hero-animate">Un pequeño rincón de internet para celebrar nuestro primer mes.</p><a className="scroll-link hero-animate" href="#flores">Sigue leyendo <ArrowDown size={15}/></a></div>
        <div className="hero-flower hero-animate"><div className="flower-halo"/><Bouquet/><span className="flower-note">flores para alegrarte el día ♡</span></div>
        <div className="hero-bottom"><span>HECHO CON CARIÑO</span><span>01 / 01</span></div>
      </section>
      <section className="flower-section" id="flores"><div className="section-inner"><span className="eyebrow">UN RAMO PARA TI</span><h2>Porque las flores<br/><em>también dicen cosas.</em></h2><p className="section-copy">Este ramo es para recordarte que hay alguien que se alegra mucho de tenerte en su vida.</p><div className="floating-petal p1">✿</div><div className="floating-petal p2">✧</div></div></section>
      {MENSAJES.map((m,i)=><motion.section className={`message-section message-${i}`} key={m.title} initial={{opacity:0,y:35}} whileInView={{opacity:1,y:0}} viewport={{once:true,amount:.35}} transition={{duration:.75}}><span className="eyebrow">{m.overline}</span><div className="message-number">0{i+1}</div><h2>{m.title}</h2><p>{m.body}</p>{i===1&&<div className="little-heart">♡</div>}</motion.section>)}
      <footer><div className="footer-heart">♡</div><h2>Feliz primer mes.</h2><p>Que bonito es coincidir contigo.</p><span>CON CARIÑO, SIEMPRE.</span></footer>
    </>}
  </main>
}

createRoot(document.getElementById('root')).render(<App/>);




