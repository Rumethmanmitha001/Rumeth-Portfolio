import React, { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { AnimatePresence, motion, MotionConfig, useMotionValue, useReducedMotion, useSpring } from 'motion/react'
import '@fontsource-variable/manrope/wght.css'
import '@fontsource/ibm-plex-mono/latin-400.css'
import { profile, projects, skills } from './content'
import './styles.css'

const icons = {
  code: 'M9 6 3 12l6 6m6-12 6 6-6 6',
  arrow: 'M4 12h15m-6-6 6 6-6 6',
  upRight: 'M5 19 19 5M8 5h11v11',
  down: 'M12 4v15m-6-6 6 6 6-6',
  close: 'm6 6 12 12M6 18 18 6',
  menu: 'M4 7h16M4 12h16M4 17h16',
  network: 'M9 3h6v5H9zm-7 13h6v5H2zm14 0h6v5h-6zM12 8v4m-7 4v-4h14v4',
  terminal: 'M4 4h16v16H4zm3 5 3 3-3 3m6 0h4',
  cloud: 'M5 17a4 4 0 0 1 0-8 6 6 0 0 1 11-2 5 5 0 0 1 2 10zm4 3h6',
  database: 'M21 5c0 1.66-4.03 3-9 3S3 6.66 3 5s4.03-3 9-3 9 1.34 9 3zm0 0v14c0 1.66-4.03 3-9 3s-9-1.34-9-3V5m18 7c0 1.66-4.03 3-9 3s-9-1.34-9-3',
  pin: 'M19 10c0 5-7 10-7 10s-7-5-7-10a7 7 0 1 1 14 0zm-5 0a2 2 0 1 0-4 0 2 2 0 0 0 4 0',
}

function Icon({ name, size = 20 }) {
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d={icons[name]} /></svg>
}

const links = [['About', '#about'], ['Projects', '#projects'], ['Education', '#education'], ['Skills', '#skills']]
const asset = (file) => import.meta.env.BASE_URL + file

function CursorMotion() {
  const reduce = useReducedMotion()
  const pointerX = useMotionValue(-100)
  const pointerY = useMotionValue(-100)
  const x = useSpring(pointerX, { damping: 24, stiffness: 280, mass: 0.45 })
  const y = useSpring(pointerY, { damping: 24, stiffness: 280, mass: 0.45 })
  const [enabled, setEnabled] = useState(false)
  const [visible, setVisible] = useState(false)
  const [hovering, setHovering] = useState(false)

  useEffect(() => {
    const pointer = window.matchMedia('(hover: hover) and (pointer: fine)')
    const update = () => setEnabled(pointer.matches && !reduce)
    update()
    pointer.addEventListener('change', update)
    return () => pointer.removeEventListener('change', update)
  }, [reduce])

  useEffect(() => {
    if (!enabled) return

    function move(event) {
      pointerX.set(event.clientX)
      pointerY.set(event.clientY)
      setVisible(true)
    }

    function leave() {
      setVisible(false)
      setHovering(false)
    }

    function updateHover(event) {
      setHovering(event.target instanceof Element && Boolean(event.target.closest('a, button, [role="button"]')))
    }

    window.addEventListener('pointermove', move)
    document.addEventListener('pointerover', updateHover)
    document.documentElement.addEventListener('pointerleave', leave)
    return () => {
      window.removeEventListener('pointermove', move)
      document.removeEventListener('pointerover', updateHover)
      document.documentElement.removeEventListener('pointerleave', leave)
    }
  }, [enabled, pointerX, pointerY])

  if (!enabled) return null

  return <motion.div className="cursor-motion" aria-hidden="true" style={{ x, y }} animate={{ opacity: visible ? 1 : 0, scale: hovering ? 1.45 : 1 }} />
}

function Header() {
  const [open, setOpen] = useState(false)
  const menuButton = useRef(null)

  function closeOnEscape(event) {
    if (event.key === 'Escape' && open) {
      setOpen(false)
      menuButton.current.focus()
    }
  }

  return (
    <header className="site-header" onKeyDown={closeOnEscape}>
      <div className="shell header-inner">
        <a className="brand" href="#home" aria-label="Rumeth Manmitha, home" onClick={() => setOpen(false)}>
          <span className="brand-mark"><Icon name="code" size={19} /></span>
          <span>Rumeth Manmitha<span className="brand-dot">.</span></span>
        </a>
        <button ref={menuButton} className="menu-toggle" type="button" aria-label={open ? 'Close menu' : 'Open menu'} aria-controls="nav" aria-expanded={open} onClick={() => setOpen(!open)}>
          <Icon name={open ? 'close' : 'menu'} size={23} />
        </button>
        <nav id="nav" className={open ? 'nav is-open' : 'nav'} aria-label="Main navigation">
          {links.map(([label, href]) => <a href={href} key={href} onClick={() => setOpen(false)}>{label}</a>)}
          <a className="mobile-contact" href="#contact" onClick={() => setOpen(false)}>Contact <Icon name="upRight" size={15} /></a>
        </nav>
        <a className="header-contact" href="#contact">Contact <Icon name="upRight" size={15} /></a>
      </div>
    </header>
  )
}

function Reveal({ children, className = '', delay = 0 }) {
  const reduce = useReducedMotion()
  return (
    <motion.div
      className={className}
      initial={reduce ? false : { opacity: 0.65, y: 17 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.47, delay, ease: 'easeOut' }}
    >
      {children}
    </motion.div>
  )
}

function Hero() {
  const reduce = useReducedMotion()
  const canvas = useRef(null)

  useEffect(() => {
    const surface = canvas.current
    const context = surface.getContext('2d')
    if (!context) return

    let width = 0
    let height = 0
    let frame = 0
    let points = []

    function resize() {
      const bounds = surface.getBoundingClientRect()
      const pixelRatio = Math.min(window.devicePixelRatio || 1, 2)
      width = bounds.width
      height = bounds.height
      surface.width = Math.round(width * pixelRatio)
      surface.height = Math.round(height * pixelRatio)
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0)
      const count = Math.max(24, Math.round(width / 24))
      points = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.24,
        vy: (Math.random() - 0.5) * 0.24,
        radius: Math.random() * 1.5 + 1,
      }))
      window.cancelAnimationFrame(frame)
      draw()
    }

    function draw() {
      context.clearRect(0, 0, width, height)

      points.forEach((point, index) => {
        if (!reduce) {
          point.x += point.vx
          point.y += point.vy
          if (point.x < 0 || point.x > width) point.vx *= -1
          if (point.y < 0 || point.y > height) point.vy *= -1
        }

        for (let otherIndex = index + 1; otherIndex < points.length; otherIndex += 1) {
          const other = points[otherIndex]
          const distance = Math.hypot(point.x - other.x, point.y - other.y)
          if (distance < 145) {
            context.beginPath()
            context.strokeStyle = `rgba(78, 177, 220, ${(1 - distance / 145) * 0.2})`
            context.lineWidth = 0.7
            context.moveTo(point.x, point.y)
            context.lineTo(other.x, other.y)
            context.stroke()
          }
        }

        context.beginPath()
        context.fillStyle = index % 4 === 0 ? '#39d9c5' : '#62aaff'
        context.globalAlpha = 0.48 + Math.sin(Date.now() / 900 + index) * 0.18
        context.shadowBlur = 9
        context.shadowColor = context.fillStyle
        context.arc(point.x, point.y, point.radius, 0, Math.PI * 2)
        context.fill()
        context.globalAlpha = 1
        context.shadowBlur = 0
      })

      if (!reduce) frame = window.requestAnimationFrame(draw)
    }

    resize()
    window.addEventListener('resize', resize)
    return () => {
      window.cancelAnimationFrame(frame)
      window.removeEventListener('resize', resize)
    }
  }, [reduce])

  return (
    <section className="hero-section" aria-labelledby="hero-title">
      <canvas ref={canvas} className="hero-network" aria-hidden="true" />
      <div className="hero shell">
        <div className="hero-copy">
          <p className="hero-role mono hero-enter"><span className="indicator" />{profile.role}</p>
          <h1 id="hero-title" className="hero-enter">{profile.name.split(' ')[0]}<br /><span>{profile.name.split(' ').slice(1).join(' ')}</span></h1>
          <p className="hero-focus hero-enter">Networking, Infrastructure &amp; DevOps.</p>
          <p className="hero-intro hero-enter">{profile.introduction}</p>
          <div className="actions hero-enter">
            <a className="button primary" href="#projects">Explore my work <Icon name="upRight" /></a>
            <a className="button secondary" href={profile.cv ? asset(profile.cv) : '#about'} download={profile.cv ? true : undefined}>{profile.cv ? 'Download CV' : 'About me'} <Icon name="down" size={17} /></a>
          </div>
        </div>
        <figure className="portrait-card hero-enter">
          <div className="portrait-scene">
            <div className="portrait-grid" aria-hidden="true" />
            <div className="orbital-frame" aria-hidden="true"><i /><i /><i /></div>
            <span className="portrait-node node-one" aria-hidden="true" />
            <span className="portrait-node node-two" aria-hidden="true" />
            <span className="portrait-node node-three" aria-hidden="true" />
            <img className="portrait" src={asset('assets/rumeth-portrait.jpg')} alt="Portrait of Rumeth Manmitha" width="1024" height="1024" fetchPriority="high" />
          </div>
          <figcaption className="mono"><span><Icon name="pin" size={15} /> {profile.location}</span><span>USJ · BICT UNDERGRADUATE</span></figcaption>
        </figure>
      </div>
    </section>
  )
}

function ProjectArt({ category }) {
  const content = {
    Networking: <><span className="art-chip"><Icon name="network" size={30} /></span><div className="branch" /><div className="art-nodes"><i>VLAN</i><i>OSPF</i><i>DHCP</i></div></>,
    DevOps: <div className="art-pipeline"><i>CLIENT</i><b>→</b><i>API</i><b>→</b><i>DB</i></div>,
    IoT: <div className="art-camera"><i /><i /><i /><i /><span /><b /></div>,
    'Web Development': <div className="art-pipeline web-pipeline"><i>SHOP</i><b>→</b><i>API</i><b>→</b><i>SELLER</i></div>,
  }
  const artCategory = category === 'Web Development' ? 'web' : category.toLowerCase()
  return <div className={'project-art ' + artCategory} aria-hidden="true">{content[category]}</div>
}

function CaseStudy({ project, onClose }) {
  const dialog = useRef(null)

  useEffect(() => {
    const element = dialog.current
    if (project && !element.open) element.showModal()
    if (!project && element.open) element.close()
  }, [project])

  return (
    <dialog ref={dialog} className="case-dialog" aria-labelledby="case-title" onClose={onClose} onClick={(event) => { if (event.target === dialog.current) dialog.current.close() }}>
      {project && (
        <div className="case-body">
          <button className="close-button" onClick={() => dialog.current.close()} aria-label="Close case study" autoFocus><Icon name="close" size={22} /></button>
          <p className="eyebrow mono">{project.category} · {project.status}</p>
          <h2 id="case-title">{project.title}</h2>
          <p className="case-summary">{project.summary}</p>
          <div className="tags">{project.tags.map(tag => <span key={tag}>{tag}</span>)}</div>
          <h3>Overview</h3><p>{project.overview}</p>
          <h3>Implementation</h3><p>{project.implementation}</p>
          <h3>Verification</h3><p>{project.verification}</p>
          {(project.source || project.demo) && <div className="actions">{project.source && <a className="button secondary" href={project.source}>View source <Icon name="upRight" /></a>}{project.demo && <a className="button primary" href={project.demo}>Open demo <Icon name="upRight" /></a>}</div>}
        </div>
      )}
    </dialog>
  )
}

const categories = ['All', 'Networking', 'DevOps', 'IoT', 'Web Development']

function FeaturedProjects({ onSelect }) {
  const [activeIndex, setActiveIndex] = useState(0)
  const reduce = useReducedMotion()
  const [paused, setPaused] = useState(Boolean(reduce))
  const project = projects[activeIndex]

  useEffect(() => {
    if (paused || projects.length < 2) return
    const timer = window.setInterval(() => {
      setActiveIndex(index => (index + 1) % projects.length)
    }, 6000)
    return () => window.clearInterval(timer)
  }, [activeIndex, paused])

  function move(direction) {
    setActiveIndex(index => (index + direction + projects.length) % projects.length)
  }

  return (
    <div className="featured-projects">
      <div className="featured-heading">
        <h3 className="mono">Featured projects</h3>
        <a href={profile.github}>All repositories <Icon name="upRight" size={16} /></a>
      </div>
      <div
        className="featured-card"
        role="region"
        aria-roledescription="carousel"
        aria-label="Featured projects"
      >
        <div className="featured-visual">
          <span className="featured-index mono">PROJECT / {String(activeIndex + 1).padStart(2, '0')}</span>
          <ProjectArt category={project.category} />
          <span className="featured-visual-caption mono">SYSTEMS · NETWORKS · SOFTWARE</span>
        </div>
        <div className="featured-copy">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={project.id}
              role="group"
              aria-roledescription="slide"
              aria-label={`${activeIndex + 1} of ${projects.length}: ${project.title}`}
              aria-live={paused ? 'polite' : 'off'}
              initial={reduce ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduce ? undefined : { opacity: 0, y: -8 }}
              transition={{ duration: reduce ? 0 : 0.28, ease: 'easeOut' }}
            >
              <p className="project-meta mono"><span>{project.category}</span><span>{project.status}</span></p>
              <h4>{project.title}</h4>
              <p className="featured-summary">{project.summary}</p>
              <div className="tags">{project.tags.slice(0, 5).map(tag => <span key={tag}>{tag}</span>)}</div>
              <div className="featured-actions">
                <button className="case-link" type="button" onClick={() => onSelect(project)}>Read case study <Icon name="upRight" size={17} /></button>
                {project.source && <a className="featured-repository" href={project.source}>View repository <Icon name="upRight" size={15} /></a>}
              </div>
            </motion.div>
          </AnimatePresence>
          <div className="carousel-controls" role="group" aria-label="Featured project controls">
            <button type="button" aria-label="Previous project" onClick={() => move(-1)}><Icon name="arrow" size={19} /></button>
            <span className="carousel-count mono" aria-hidden="true">{activeIndex + 1} <span>/</span> {projects.length}</span>
            <button type="button" aria-label="Next project" onClick={() => move(1)}><Icon name="arrow" size={19} /></button>
            <button className="carousel-toggle" type="button" aria-pressed={paused} onClick={() => setPaused(!paused)}>{paused ? 'Play' : 'Pause'}</button>
          </div>
        </div>
      </div>
    </div>
  )
}

function Projects() {
  const [filter, setFilter] = useState('All')
  const [selected, setSelected] = useState(null)
  const opener = useRef(null)
  const reduce = useReducedMotion()
  const filtered = projects.filter(project => filter === 'All' || project.category === filter)

  return (
    <section className="section projects" id="projects" aria-labelledby="projects-title">
      <div className="shell">
        <FeaturedProjects onSelect={setSelected} />
        <Reveal className="section-heading">
          <div><p className="eyebrow mono">Project portfolio</p><h2 id="projects-title">Explore my work<span>.</span></h2></div>
          <div className="filters" role="group" aria-label="Filter projects">
            {categories.map(category => (
              <button type="button" key={category} aria-pressed={filter === category} onClick={() => setFilter(category)}>{category}</button>
            ))}
          </div>
        </Reveal>
        <p className="sr-only" role="status">{filtered.length} {filtered.length === 1 ? 'project' : 'projects'} shown</p>
        <div className="project-grid">
          {filtered.map((project, index) => (
            <motion.article key={project.id} className="project-card" initial={reduce ? false : { opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.15 }} transition={{ duration: reduce ? 0 : 0.34, delay: reduce ? 0 : index * 0.06 }} layout={reduce ? false : 'position'}>
              <ProjectArt category={project.category} />
              <div className="project-body">
                <p className="project-meta mono"><span>{project.category}</span><span>{project.status}</span></p>
                <h3>{project.title}</h3>
                <p className="project-summary">{project.summary}</p>
                <div className="tags">{project.tags.map(tag => <span key={tag}>{tag}</span>)}</div>
                <button className="case-link" type="button" aria-label={'Read case study: ' + project.title} onClick={(event) => { opener.current = event.currentTarget; setSelected(project) }}>Read case study <Icon name="upRight" size={17} /></button>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
      <CaseStudy project={selected} onClose={() => { setSelected(null); opener.current?.focus({ preventScroll: true }) }} />
    </section>
  )
}

function Education() {
  const completed = [
    ['Linux Unhatched', 'Cisco Networking Academy', 'May 2026'],
    ['Docker (Level 1)', 'KodeKloud Engineer', 'May 2026'],
    ['Network Addressing and Basic Troubleshooting', 'Cisco Networking Academy', 'Nov 2026'],
    ['Security in the 6G Era', 'IEEE ComSoc, USJ', '2026'],
  ]
  const inProgress = [
    ['Networking Basics', 'Cisco Networking Academy', 'Dec 2026'],
    ['Introduction to Cybersecurity', 'Cisco Networking Academy', 'Jan 2027'],
    ['Cisco Network Support and Security', 'Cisco Networking Academy', 'Feb 2027'],
    ['100 Days of DevOps', 'KodeKloud Engineer', 'May 2027'],
    ['AWS Foundation Certificate', 'Expected', 'May 2027'],
  ]

  return (
    <section className="section education-section" id="education" aria-labelledby="education-title">
      <div className="shell">
        <Reveal className="education-heading">
          <div><p className="eyebrow mono">Qualifications</p><h2 id="education-title">Education &amp; credentials<span>.</span></h2></div>
          {profile.cv && <a className="button secondary" href={asset(profile.cv)} download>Download CV <Icon name="down" size={17} /></a>}
        </Reveal>
        <div className="education-grid">
          <Reveal className="degree-card">
            <p className="eyebrow mono">2024 – Present</p>
            <h3>Bachelor of ICT (Honours)</h3>
            <p className="degree-specialization">Specialization: Network Technology</p>
            <p>{profile.university}<br />{profile.faculty}</p>
            <div className="gpa"><strong>3.22</strong><span className="mono">/ 4.00 GPA · After 5 semesters</span></div>
            <div className="coursework">
              <span>Networking Essentials</span><span>Network Systems Design</span><span>Advanced Networking</span>
              <span>Computer Security</span><span>Wireless Communication</span><span>Distributed Networks</span>
            </div>
          </Reveal>
          <Reveal className="al-card" delay={0.07}>
            <p className="eyebrow mono">G.C.E. Advanced Level · 2022</p>
            <h3>Engineering Technology</h3>
            <p>Mahinda Rajapakshe College, Matara</p>
            <div className="rank-grid">
              <div><strong>11</strong><span className="mono">District rank</span></div>
              <div><strong>128</strong><span className="mono">Island rank</span></div>
            </div>
            <p className="credential-note">SFT — A · ICT — A · ET — B</p>
            <div className="ol-result">
              <p className="eyebrow mono">G.C.E. Ordinary Level · 2019</p>
              <p className="credential-note">A8 · B1</p>
            </div>
          </Reveal>
        </div>
        <div className="credential-grid">
          <Reveal className="credential-card">
            <p className="eyebrow mono">Completed</p>
            {completed.map(([title, issuer, date]) => <div className="credential-row" key={title}><div><strong>{title}</strong><span>{issuer}</span></div><span className="mono">{date}</span></div>)}
          </Reveal>
          <Reveal className="credential-card" delay={0.07}>
            <p className="eyebrow mono">In progress</p>
            {inProgress.map(([title, issuer, date]) => <div className="credential-row" key={title}><div><strong>{title}</strong><span>{issuer}</span></div><span className="mono">{date}</span></div>)}
          </Reveal>
        </div>
      </div>
    </section>
  )
}

function Contact() {
  const contact = [
    ['Email', profile.email ? 'mailto:' + profile.email : ''],
    ['GitHub', profile.github],
    ['LinkedIn', profile.linkedin],
    ['Download CV', profile.cv ? asset(profile.cv) : ''],
  ].filter(([, href]) => href)

  return (
    <section className="section contact shell" id="contact" aria-labelledby="contact-title">
      <Reveal className="contact-card">
        <div><p className="eyebrow mono">Internship interests</p><h2 id="contact-title">Let’s connect<span>.</span></h2>
        <p>I’m interested in internship opportunities in networking, IT infrastructure, DevOps and cloud operations.</p></div>
        {contact.length > 0 && <div className="actions">{contact.map(([label, href]) => <a key={label} className="button secondary" href={href} download={label === 'Download CV' ? true : undefined}>{label} <Icon name="upRight" /></a>)}</div>}
      </Reveal>
    </section>
  )
}

function App() {
  return (
    <MotionConfig reducedMotion="user">
      <CursorMotion />
      <a className="skip-link" href="#main">Skip to content</a>
      <div id="home" />
      <Header />
      <main id="main">
        <Hero />
        <div className="focus-bar"><div className="shell mono">
          <span><Icon name="network" /> Network Engineering</span>
          <span><Icon name="terminal" /> Linux</span>
          <span><Icon name="cloud" /> Cloud &amp; DevOps</span>
        </div></div>
        <section className="section shell" id="about" aria-labelledby="about-title">
          <Reveal className="about-grid">
            <div><p className="eyebrow mono">About me</p><h2 id="about-title">Hands-On Experience in Networking and DevOps<span>.</span></h2></div>
            <div className="about-details"><p>I enjoy figuring out why systems fail, improving how they run, and documenting fixes so others can reuse them. I have hands-on experience with Linux administration and automation, and I’m building my skills in CI/CD, Docker, Kubernetes, AWS, and secure network design. I’m interested in projects where I can put those skills to work and learn from the people I work with.</p>
              <div className="education"><img className="university-logo" src={asset('assets/usj-logo.png')} alt="University of Sri Jayewardenepura emblem" width="56" height="56" /><div><strong>{profile.university}</strong><p>{profile.degree}<br />{profile.faculty}</p></div></div>
            </div>
          </Reveal>
        </section>
        <Projects />
        <Education />
        <section className="section shell" id="skills" aria-labelledby="skills-title">
          <Reveal><p className="eyebrow mono">Technical toolkit</p><h2 id="skills-title">Tools and skills<span>.</span></h2></Reveal>
          <div className="skill-grid">{skills.map((group, index) => (
            <Reveal className="skill-card" key={group.title} delay={index * 0.07}>
              <span className="small-icon"><Icon name={group.icon} size={22} /></span>
              <p className="eyebrow mono">{group.level}</p>
              <h3>{group.title}</h3>
              <div className="tags">{group.items.map(item => <span key={item}>{item}</span>)}</div>
            </Reveal>
          ))}</div>
        </section>
        <Contact />
      </main>
      <footer className="site-footer"><div className="shell"><span>© {new Date().getFullYear()} {profile.name}</span><a href="#home">Back to top <Icon name="upRight" size={16} /></a></div></footer>
    </MotionConfig>
  )
}

createRoot(document.getElementById('root')).render(<App />)
