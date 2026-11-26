import { useEffect } from "react";
import "./game/styles.css";
// @ts-ignore
import { initGame } from "./game/game.js";

let booted = false;

export default function App() {
  useEffect(() => {
    if (booted) return;
    booted = true;
    initGame();
  }, []);

  return (
    <>
      <div id="blk"></div>
      <div id="dm"></div>
      <div id="pause">
        <h1>Duraklatıldı</h1>
        <button id="resume">Devam Et</button>
        <button className="q" onClick={() => location.reload()}>
          Menüye Dön
        </button>
      </div>

      <div id="hud">
        <div id="sc">
          <span className="tn" id="n0"></span>
          <b id="s0">0</b>
          <b id="s1">0</b>
          <span className="tn" id="n1"></span>
        </div>
        <div id="mapname"></div>
        <div id="ph"></div>
        <div id="bi">💣 Bombayı taşıyorsun</div>
        <canvas id="mm" width="168" height="168"></canvas>
        <div id="sco">
          <svg viewBox="-50 -50 100 100">
            <g stroke="#0c0c0c" strokeWidth="1.1" opacity=".92">
              <path d="M-50 0H-9M9 0H50M0 -50V-9M0 9V50" />
            </g>
            <g stroke="#0c0c0c" strokeWidth="2.2">
              <path d="M-50 0H-32M32 0H50M0 -50V-32M0 32V50" />
            </g>
            <g fill="#0c0c0c">
              <circle cx="-40" cy="0" r="1" />
              <circle cx="-24" cy="0" r="1" />
              <circle cx="24" cy="0" r="1" />
              <circle cx="40" cy="0" r="1" />
              <circle cx="0" cy="-24" r="1" />
              <circle cx="0" cy="24" r="1" />
            </g>
            <circle r="1.1" fill="#e5352f" />
          </svg>
        </div>
        <div id="x"></div>
        <div id="feed"></div>
        <div id="dead"></div>
        <div id="rbnr"></div>
        <div id="prompt"></div>
        <div id="spechint">Sol/Sağ tık: izlenecek oyuncuyu değiştir</div>
        <div id="wl"></div>
        <div id="hp">
          <div>
            <div id="hb"></div>
          </div>
        </div>
        <div id="am"></div>
        <div id="mn"></div>
        <div id="buy"></div>
        <div id="board"></div>
      </div>

      <div id="menu">
        <h1>
          BAYRAK <span>SAVAŞI</span>
        </h1>
        <h2>Terörist ⚔ Anti-Terörist · 5'e 5 bomba imha modu</h2>
        <h2>Takımın</h2>
        <div className="row" id="rl"></div>
        <h2>Harita</h2>
        <div className="row" id="mp"></div>
        <h2>Mod</h2>
        <div className="row" id="md"></div>
        <button id="go">Savaşı Başlat</button>
        <small className="help">
          Saldıran takım (<b>Terörist</b>) bombayı A veya B bölgesine götürüp <b>E</b> ile kurar; savunan takım (
          <b>Anti-Terörist</b>) <b>E</b> ile çözer. Yarı sürede taraflar değişir. Hazırlıkta <b>B</b> ile marketi aç:
          1-7 silah, <b>Z</b> 50 zırh, <b>X</b> 100 zırh. Öldürme +$300, kurma/çözme +$300. <b>Tab</b> skor tablosu.
          Bıçaklar (8: Karambit, 9: Kelebek) her zaman cebinde: <b>sol tık</b> savurma (sağdan-sola, soldan-sağa),{" "}
          <b>sağ tık</b> ağır saplama (sırttan vurmak tek hamlede öldürür). <b>F</b>: silahlarda inceleme, bıçakta
          gösteri (kelebek çevirir, karambit parmakta döner). Öldüğünde yere düşersin, katilini izlersin, sonra sol/sağ
          tık ile herkesi izleyebilirsin. Bombayı taşıyan ölürse bomba cesedin yanına düşer — herkes alabilir. Mini
          haritada sadece kendi takımın görünür. WASD hareket, Shift koş, Boşluk zıpla, sağ tık nişan (keskin
          nişancıda Shift nefesini tutar), R şarjör, G el bombası, tekerlek silah değiştir, ESC duraklat.
        </small>
      </div>
    </>
  );
}
