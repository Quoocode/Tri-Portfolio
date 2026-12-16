import { useEffect, useState } from 'react';

export default function Nav() {
  const [rgb, setRgb] = useState(() => localStorage.getItem('rgb') !== 'off');

  const [dark, setDark] = useState(() => localStorage.getItem('theme') === 'dark');

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
    localStorage.setItem('theme', dark ? 'dark' : 'light');
  }, [dark]);

  useEffect(() => {
    document.documentElement.classList.toggle('rgb-on', rgb);
    localStorage.setItem('rgb', rgb ? 'on' : 'off');
  }, [rgb]);

  return (
    <nav className="nav">
      <div className="nav__in">
        <div className="nav__left">
          <button
            type="button"
            role="switch"
            className="rgb-switch"
            aria-checked={rgb}
            onClick={() => setRgb((on) => !on)}
          >
            RGB
            <span className="rgb-switch__track" aria-hidden="true" />
          </button>

          <button
            type="button"
            role="switch"
            className="rgb-switch dark-switch"
            aria-checked={dark}
            onClick={() => setDark((on) => !on)}
          >
            Dark
            <span className="rgb-switch__track" aria-hidden="true" />
          </button>

          <a href="#about" className="nav__logo">
            Minh Tri <span className="s">.</span>
          </a>
        </div>

        <div className="nav__links">
          <a href="#about">About Me</a>
          <a href="#resume">My Resume</a>
          <a href="#projects">My Projects</a>
          <a href="#tiktok">TikTok</a>
          <a href="#community">Community</a>
          <a href="#rhythm">My Rhythm</a>
        </div>
      </div>
    </nav>
  );
}