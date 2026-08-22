import { useState, useEffect, useRef } from 'react'

function App() {
  const [videoId, setVideoId] = useState('')
  const [isFocused, setIsFocused] = useState(false)
  const [isSubmitted, setIsSubmitted] = useState(false)
  const [isHovering, setIsHovering] = useState(false)
  const [isDashHovering, setIsDashHovering] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const [connectedId, setConnectedId] = useState('')
  const [particles, setParticles] = useState([])
  const [mousePos, setMousePos] = useState({ x: 50, y: 50 })
  const canvasRef = useRef(null)
  const animationRef = useRef(null)

  // Generate floating particles
  useEffect(() => {
    const generated = Array.from({ length: 35 }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: Math.random() * 4 + 1,
      duration: Math.random() * 20 + 15,
      delay: Math.random() * -20,
      opacity: Math.random() * 0.3 + 0.1,
    }))
    setParticles(generated)
  }, [])

  // Mouse parallax effect
  useEffect(() => {
    const handleMouseMove = (e) => {
      setMousePos({
        x: (e.clientX / window.innerWidth) * 100,
        y: (e.clientY / window.innerHeight) * 100,
      })
    }
    window.addEventListener('mousemove', handleMouseMove)
    return () => window.removeEventListener('mousemove', handleMouseMove)
  }, [])

  // Canvas animated wave background
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    let time = 0

    const resize = () => {
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight
    }
    resize()
    window.addEventListener('resize', resize)

    const draw = () => {
      time += 0.005
      ctx.clearRect(0, 0, canvas.width, canvas.height)

      // Draw flowing waves
      for (let i = 0; i < 4; i++) {
        ctx.beginPath()
        ctx.moveTo(0, canvas.height)
        for (let x = 0; x <= canvas.width; x += 3) {
          const y =
            canvas.height * 0.6 +
            Math.sin(x * 0.003 + time + i * 1.2) * 40 +
            Math.sin(x * 0.007 + time * 1.5 + i) * 25 +
            i * 50
          ctx.lineTo(x, y)
        }
        ctx.lineTo(canvas.width, canvas.height)
        ctx.closePath()

        const alpha = 0.04 - i * 0.008
        ctx.fillStyle =
          i % 2 === 0
            ? `rgba(255, 0, 80, ${alpha})`
            : `rgba(120, 50, 255, ${alpha})`
        ctx.fill()
      }

      animationRef.current = requestAnimationFrame(draw)
    }
    draw()

    return () => {
      window.removeEventListener('resize', resize)
      cancelAnimationFrame(animationRef.current)
    }
  }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!videoId.trim()) return
    setIsLoading(true)
    setError('')
    try {
      const res = await fetch('https://yt-comments-backend-server.onrender.com/api/video-id', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ videoId: videoId.trim() }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Server error')
      setConnectedId(videoId.trim())
      setIsSubmitted(true)
    } catch (err) {
      setError(err.message === 'Failed to fetch'
        ? 'Cannot reach server — is it running on port 3000?'
        : err.message)
      setTimeout(() => setError(''), 4000)
    } finally {
      setIsLoading(false)
    }
  }

  const isValidId = videoId.length >= 8

  // ─── Inject global keyframes via <style> ───
  const globalStyles = `
    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&display=swap');

    *, *::before, *::after { margin: 0; padding: 0; box-sizing: border-box; }

    html, body, #root {
      width: 100%; height: 100%; overflow: hidden;
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
    }

    @keyframes float {
      0%, 100% { transform: translateY(0px) translateX(0px); }
      25% { transform: translateY(-20px) translateX(10px); }
      50% { transform: translateY(-10px) translateX(-5px); }
      75% { transform: translateY(-25px) translateX(8px); }
    }

    @keyframes pulse-ring {
      0% { transform: scale(1); opacity: 0.6; }
      50% { transform: scale(1.08); opacity: 0.3; }
      100% { transform: scale(1); opacity: 0.6; }
    }

    @keyframes gradient-shift {
      0% { background-position: 0% 50%; }
      50% { background-position: 100% 50%; }
      100% { background-position: 0% 50%; }
    }

    @keyframes shimmer {
      0% { left: -150%; }
      100% { left: 150%; }
    }

    @keyframes success-pop {
      0% { transform: scale(0.8); opacity: 0; }
      50% { transform: scale(1.05); }
      100% { transform: scale(1); opacity: 1; }
    }

    @keyframes glow-pulse {
      0%, 100% { box-shadow: 0 0 20px rgba(255, 0, 80, 0.15), 0 0 60px rgba(255, 0, 80, 0.05); }
      50% { box-shadow: 0 0 30px rgba(255, 0, 80, 0.25), 0 0 80px rgba(255, 0, 80, 0.1); }
    }

    @keyframes border-dance {
      0% { background-position: 0% 50%; }
      100% { background-position: 300% 50%; }
    }

    @keyframes icon-breathe {
      0%, 100% { transform: scale(1); }
      50% { transform: scale(1.1); }
    }

    ::selection {
      background: rgba(255, 0, 80, 0.3);
      color: #fff;
    }

    ::-webkit-scrollbar { display: none; }
  `

  // ─── Styles ───
  const styles = {
    wrapper: {
      width: '100vw',
      height: '100vh',
      background: `radial-gradient(ellipse at ${mousePos.x}% ${mousePos.y}%, #1a0a1e 0%, #0d0d1a 30%, #060610 70%, #020208 100%)`,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      position: 'relative',
      overflow: 'hidden',
      transition: 'background 0.8s ease',
    },
    canvas: {
      position: 'absolute',
      top: 0,
      left: 0,
      width: '100%',
      height: '100%',
      pointerEvents: 'none',
      zIndex: 1,
    },
    ambientOrb1: {
      position: 'absolute',
      width: '600px',
      height: '600px',
      borderRadius: '50%',
      background: 'radial-gradient(circle, rgba(255, 0, 80, 0.08) 0%, transparent 70%)',
      top: '-15%',
      right: '-10%',
      animation: 'pulse-ring 8s ease-in-out infinite',
      pointerEvents: 'none',
      zIndex: 1,
    },
    ambientOrb2: {
      position: 'absolute',
      width: '500px',
      height: '500px',
      borderRadius: '50%',
      background: 'radial-gradient(circle, rgba(100, 50, 255, 0.06) 0%, transparent 70%)',
      bottom: '-10%',
      left: '-8%',
      animation: 'pulse-ring 10s ease-in-out infinite 2s',
      pointerEvents: 'none',
      zIndex: 1,
    },
    ambientOrb3: {
      position: 'absolute',
      width: '350px',
      height: '350px',
      borderRadius: '50%',
      background: 'radial-gradient(circle, rgba(255, 60, 120, 0.05) 0%, transparent 70%)',
      top: '40%',
      left: '20%',
      animation: 'pulse-ring 12s ease-in-out infinite 4s',
      pointerEvents: 'none',
      zIndex: 1,
    },
    particle: (p) => ({
      position: 'absolute',
      left: `${p.x}%`,
      top: `${p.y}%`,
      width: `${p.size}px`,
      height: `${p.size}px`,
      borderRadius: '50%',
      background: p.id % 3 === 0
        ? `rgba(255, 0, 80, ${p.opacity})`
        : p.id % 3 === 1
          ? `rgba(160, 80, 255, ${p.opacity})`
          : `rgba(255, 255, 255, ${p.opacity * 0.6})`,
      animation: `float ${p.duration}s ease-in-out ${p.delay}s infinite`,
      pointerEvents: 'none',
      zIndex: 1,
    }),
    card: {
      position: 'relative',
      zIndex: 10,
      width: '100%',
      maxWidth: '520px',
      padding: '3px',
      borderRadius: '28px',
      background: isFocused
        ? 'linear-gradient(135deg, #ff0050, #a020f0, #ff0050, #a020f0)'
        : 'linear-gradient(135deg, rgba(255,255,255,0.08), rgba(255,255,255,0.02))',
      backgroundSize: isFocused ? '300% 300%' : '100% 100%',
      animation: isFocused ? 'border-dance 4s linear infinite' : 'none',
      transition: 'all 0.5s ease',
    },
    cardInner: {
      background: 'rgba(12, 10, 22, 0.92)',
      backdropFilter: 'blur(40px)',
      WebkitBackdropFilter: 'blur(40px)',
      borderRadius: '26px',
      padding: '48px 40px',
      position: 'relative',
      overflow: 'hidden',
    },
    cardShimmer: {
      position: 'absolute',
      top: 0,
      left: '-150%',
      width: '100%',
      height: '100%',
      background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.03), transparent)',
      animation: 'shimmer 4s ease-in-out infinite',
      pointerEvents: 'none',
    },
    iconContainer: {
      display: 'flex',
      justifyContent: 'center',
      marginBottom: '28px',
    },
    iconCircle: {
      width: '72px',
      height: '72px',
      borderRadius: '22px',
      background: 'linear-gradient(135deg, #ff0050 0%, #c4003e 50%, #8b0029 100%)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      boxShadow: '0 8px 32px rgba(255, 0, 80, 0.3), 0 0 0 1px rgba(255, 0, 80, 0.1)',
      animation: 'icon-breathe 3s ease-in-out infinite',
    },
    title: {
      textAlign: 'center',
      fontSize: '28px',
      fontWeight: 800,
      background: 'linear-gradient(135deg, #ffffff 0%, #e0d0ff 50%, #ff6090 100%)',
      backgroundSize: '200% 200%',
      animation: 'gradient-shift 6s ease infinite',
      WebkitBackgroundClip: 'text',
      WebkitTextFillColor: 'transparent',
      backgroundClip: 'text',
      marginBottom: '8px',
      letterSpacing: '-0.5px',
      lineHeight: 1.2,
    },
    subtitle: {
      textAlign: 'center',
      fontSize: '14px',
      color: 'rgba(255, 255, 255, 0.4)',
      marginBottom: '36px',
      fontWeight: 400,
      letterSpacing: '0.3px',
      lineHeight: 1.6,
    },
    inputWrapper: {
      position: 'relative',
      marginBottom: '12px',
    },
    inputLabel: {
      display: 'block',
      fontSize: '12px',
      fontWeight: 600,
      color: isFocused ? 'rgba(255, 80, 140, 0.9)' : 'rgba(255, 255, 255, 0.35)',
      marginBottom: '10px',
      textTransform: 'uppercase',
      letterSpacing: '1.5px',
      transition: 'color 0.3s ease',
    },
    inputContainer: {
      position: 'relative',
      display: 'flex',
      alignItems: 'center',
      background: isFocused
        ? 'rgba(255, 0, 80, 0.06)'
        : 'rgba(255, 255, 255, 0.03)',
      border: isFocused
        ? '1.5px solid rgba(255, 0, 80, 0.4)'
        : '1.5px solid rgba(255, 255, 255, 0.06)',
      borderRadius: '16px',
      transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
      boxShadow: isFocused
        ? '0 0 0 4px rgba(255, 0, 80, 0.08), 0 8px 32px rgba(0, 0, 0, 0.3)'
        : '0 2px 8px rgba(0, 0, 0, 0.2)',
    },
    inputPrefix: {
      paddingLeft: '18px',
      fontSize: '13px',
      color: 'rgba(255, 255, 255, 0.2)',
      fontWeight: 500,
      whiteSpace: 'nowrap',
      userSelect: 'none',
      fontFamily: "'Inter', monospace",
    },
    input: {
      flex: 1,
      background: 'transparent',
      border: 'none',
      outline: 'none',
      padding: '18px 18px 18px 6px',
      color: '#ffffff',
      fontSize: '15px',
      fontWeight: 500,
      fontFamily: "'Inter', monospace",
      letterSpacing: '0.5px',
      caretColor: '#ff0050',
    },
    validBadge: {
      marginRight: '16px',
      width: '24px',
      height: '24px',
      borderRadius: '50%',
      background: isValidId
        ? 'linear-gradient(135deg, #00d47b, #00b86b)'
        : 'rgba(255,255,255,0.05)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      transition: 'all 0.4s ease',
      transform: isValidId ? 'scale(1)' : 'scale(0.8)',
      opacity: videoId.length > 0 ? 1 : 0,
    },
    helperRow: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: '10px 4px 0',
    },
    helperText: {
      fontSize: '12px',
      color: 'rgba(255, 255, 255, 0.25)',
      fontWeight: 400,
    },
    charCount: {
      fontSize: '11px',
      color: isValidId ? 'rgba(0, 212, 123, 0.7)' : 'rgba(255, 255, 255, 0.2)',
      fontWeight: 500,
      fontFamily: "'Inter', monospace",
      transition: 'color 0.3s ease',
    },
    button: {
      width: '100%',
      marginTop: '28px',
      padding: '18px 32px',
      borderRadius: '16px',
      border: 'none',
      cursor: isValidId ? 'pointer' : 'not-allowed',
      fontSize: '15px',
      fontWeight: 700,
      fontFamily: "'Inter', sans-serif",
      letterSpacing: '0.5px',
      color: '#ffffff',
      background: isValidId
        ? 'linear-gradient(135deg, #ff0050 0%, #d4003f 50%, #a00030 100%)'
        : 'rgba(255, 255, 255, 0.04)',
      backgroundSize: '200% 200%',
      animation: isValidId && isHovering ? 'gradient-shift 2s ease infinite' : 'none',
      boxShadow: isValidId
        ? '0 8px 32px rgba(255, 0, 80, 0.25), 0 2px 8px rgba(255, 0, 80, 0.15)'
        : 'none',
      transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
      transform: isHovering && isValidId ? 'translateY(-2px)' : 'translateY(0)',
      opacity: isValidId ? 1 : 0.3,
      position: 'relative',
      overflow: 'hidden',
    },
    footer: {
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      gap: '8px',
      marginTop: '24px',
    },
    footerDot: {
      width: '4px',
      height: '4px',
      borderRadius: '50%',
      background: 'rgba(255, 0, 80, 0.3)',
    },
    footerText: {
      fontSize: '11px',
      color: 'rgba(255, 255, 255, 0.15)',
      fontWeight: 400,
      letterSpacing: '0.3px',
    },
    successOverlay: {
      position: 'absolute',
      inset: 0,
      background: 'rgba(8, 12, 20, 0.97)',
      borderRadius: '26px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      flexDirection: 'column',
      gap: '16px',
      animation: 'success-pop 0.5s ease-out',
      zIndex: 20,
      backdropFilter: 'blur(20px)',
      padding: '40px 36px',
    },
    successIcon: {
      width: '60px',
      height: '60px',
      borderRadius: '50%',
      background: 'linear-gradient(135deg, #00d47b, #00b86b)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      boxShadow: '0 8px 32px rgba(0, 212, 123, 0.35)',
    },
    successText: {
      color: '#ffffff',
      fontSize: '22px',
      fontWeight: 800,
      letterSpacing: '-0.3px',
    },
    successSub: {
      color: 'rgba(255,255,255,0.45)',
      fontSize: '13px',
      fontWeight: 400,
      fontFamily: "'Inter', monospace",
      background: 'rgba(255,255,255,0.05)',
      padding: '6px 14px',
      borderRadius: '8px',
      border: '1px solid rgba(255,255,255,0.06)',
    },
    successDivider: {
      width: '60px',
      height: '1px',
      background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.15), transparent)',
      margin: '4px 0',
    },
    successHint: {
      color: 'rgba(255,255,255,0.35)',
      fontSize: '13px',
      fontWeight: 400,
      textAlign: 'center',
      lineHeight: 1.5,
    },
    dashboardBtn: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '10px',
      width: '100%',
      padding: '16px 28px',
      borderRadius: '14px',
      border: 'none',
      cursor: 'pointer',
      fontSize: '15px',
      fontWeight: 700,
      fontFamily: "'Inter', sans-serif",
      letterSpacing: '0.3px',
      color: '#ffffff',
      background: isDashHovering
        ? 'linear-gradient(135deg, #00d47b 0%, #00b86b 50%, #009955 100%)'
        : 'linear-gradient(135deg, #00b86b 0%, #00a05d 50%, #008a50 100%)',
      backgroundSize: '200% 200%',
      animation: isDashHovering ? 'gradient-shift 2s ease infinite' : 'none',
      boxShadow: isDashHovering
        ? '0 12px 40px rgba(0, 212, 123, 0.35), 0 4px 12px rgba(0, 212, 123, 0.2)'
        : '0 8px 28px rgba(0, 184, 107, 0.25), 0 2px 8px rgba(0, 184, 107, 0.15)',
      transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
      transform: isDashHovering ? 'translateY(-2px)' : 'translateY(0)',
      textDecoration: 'none',
      marginTop: '4px',
    },
    analyzeAnother: {
      background: 'none',
      border: 'none',
      color: 'rgba(255,255,255,0.35)',
      fontSize: '13px',
      fontWeight: 500,
      cursor: 'pointer',
      padding: '8px 16px',
      borderRadius: '8px',
      transition: 'all 0.3s ease',
      fontFamily: "'Inter', sans-serif",
      marginTop: '2px',
    },
  }

  return (
    <>
      <style>{globalStyles}</style>

      <div style={styles.wrapper}>
        {/* Animated canvas waves */}
        <canvas ref={canvasRef} style={styles.canvas} />

        {/* Ambient orbs */}
        <div style={styles.ambientOrb1} />
        <div style={styles.ambientOrb2} />
        <div style={styles.ambientOrb3} />

        {/* Floating particles */}
        {particles.map((p) => (
          <div key={p.id} style={styles.particle(p)} />
        ))}

        {/* Main Card */}
        <div style={styles.card}>
          <div style={styles.cardInner}>
            {/* Shimmer overlay */}
            <div style={styles.cardShimmer} />

            {/* Success overlay */}
            {isSubmitted && (
              <div style={styles.successOverlay}>
                <div style={styles.successIcon}>
                  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                </div>
                <span style={styles.successText}>Stream Connected!</span>
                <span style={styles.successSub}>📺 {connectedId}</span>
                <div style={styles.successDivider} />
                <span style={styles.successHint}>
                  Your live stream is now being analyzed.<br />View real-time insights on the dashboard.
                </span>
                <a
                  href="https://streaming-monitoring-dashboard.vercel.app/"
                  target="_blank"
                  rel="noopener noreferrer"
                  style={styles.dashboardBtn}
                  onMouseEnter={() => setIsDashHovering(true)}
                  onMouseLeave={() => setIsDashHovering(false)}
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="3" y="3" width="7" height="7" />
                    <rect x="14" y="3" width="7" height="7" />
                    <rect x="14" y="14" width="7" height="7" />
                    <rect x="3" y="14" width="7" height="7" />
                  </svg>
                  Open Live Dashboard
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                    <polyline points="15 3 21 3 21 9" />
                    <line x1="10" y1="14" x2="21" y2="3" />
                  </svg>
                </a>
                <button
                  style={styles.analyzeAnother}
                  onClick={() => {
                    setIsSubmitted(false)
                    setConnectedId('')
                    setVideoId('')
                  }}
                  onMouseEnter={(e) => {
                    e.target.style.color = 'rgba(255,255,255,0.7)'
                    e.target.style.background = 'rgba(255,255,255,0.05)'
                  }}
                  onMouseLeave={(e) => {
                    e.target.style.color = 'rgba(255,255,255,0.35)'
                    e.target.style.background = 'none'
                  }}
                >
                  ← Analyze Another Stream
                </button>
              </div>
            )}

            {/* YouTube Icon */}
            <div style={styles.iconContainer}>
              <div style={styles.iconCircle}>
                <svg width="32" height="32" viewBox="0 0 24 24" fill="white">
                  <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
                </svg>
              </div>
            </div>

            {/* Title */}
            <h1 style={styles.title}>YouTube Live Stream</h1>
            <p style={styles.subtitle}>
              Enter a live stream video ID to analyze comments in real-time
            </p>

            {/* Form */}
            <form onSubmit={handleSubmit}>
              <div style={styles.inputWrapper}>
                <label style={styles.inputLabel} htmlFor="video-id-input">
                  Video ID
                </label>
                <div style={styles.inputContainer}>
                  <span style={styles.inputPrefix}>youtu.be/</span>
                  <input
                    id="video-id-input"
                    type="text"
                    value={videoId}
                    onChange={(e) => setVideoId(e.target.value)}
                    onFocus={() => setIsFocused(true)}
                    onBlur={() => setIsFocused(false)}
                    placeholder="e.g. dQw4w9WgXcQ"
                    style={styles.input}
                    spellCheck={false}
                    autoComplete="off"
                  />
                  <div style={styles.validBadge}>
                    {isValidId && (
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                    )}
                  </div>
                </div>
                <div style={styles.helperRow}>
                  <span style={styles.helperText}>
                    Paste the ID from the YouTube URL
                  </span>
                  <span style={styles.charCount}>
                    {videoId.length > 0 ? `${videoId.length} chars` : ''}
                  </span>
                </div>
              </div>

              <button
                type="submit"
                style={styles.button}
                disabled={!isValidId || isLoading}
                onMouseEnter={() => setIsHovering(true)}
                onMouseLeave={() => setIsHovering(false)}
              >
                {isLoading
                  ? '⏳ Sending...'
                  : isSubmitted
                    ? '✓ Connected'
                    : 'Analyze Live Comments'}
              </button>

              {error && (
                <div style={{
                  marginTop: '14px',
                  padding: '12px 16px',
                  borderRadius: '12px',
                  background: 'rgba(255, 60, 60, 0.08)',
                  border: '1px solid rgba(255, 60, 60, 0.2)',
                  color: '#ff6b6b',
                  fontSize: '13px',
                  fontWeight: 500,
                  textAlign: 'center',
                  animation: 'success-pop 0.3s ease-out',
                }}>
                  ⚠️ {error}
                </div>
              )}
            </form>

            {/* Footer */}
            <div style={styles.footer}>
              <div style={styles.footerDot} />
              <span style={styles.footerText}>Real-time comment analysis</span>
              <div style={styles.footerDot} />
              <span style={styles.footerText}>Sentiment tracking</span>
              <div style={styles.footerDot} />
            </div>
          </div>
        </div>
      </div>
    </>
  )
}

export default App
