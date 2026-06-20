//src>App.jsx
import { BrowserRouter as Router, Routes, Route, Link, useLocation } from "react-router-dom"
import Home from "./pages/Home"
import Physical from "./pages/Physical"
import Finance from "./pages/Finance"
import Environmental from "./pages/Environmental"
import Shadow from "./pages/Shadow"
import Spiritual from "./pages/Spiritual"
import Family from "./pages/Family"
import Academic from "./pages/Academic"
import bodyOutline from "./assets/bodyOutline.jpg"


function AppLayout() {
  const location = useLocation()
  const isHomePage = location.pathname === "/"

  const handlePlanetEnter = (e) => {
    e.target.style.transform += " scale(1.12)"
    e.target.style.boxShadow =
      "inset -10px -10px 20px rgba(0,0,0,0.6), 0 0 40px rgba(255,255,255,0.55)"
  }

  const handlePlanetLeave = (e) => {
    e.target.style.transform = e.target.style.transform.replace(" scale(1.12)", "")
    e.target.style.boxShadow =
      "inset -10px -10px 20px rgba(0,0,0,0.6), 0 0 25px rgba(255,255,255,0.2)"
  }

  return (
    <div style={styles.appShell}>
      <div style={styles.starLayer}></div>

      {isHomePage ? (
        <div style={styles.homeBodySection}>
          <div style={styles.bodyWrap}>
            <img src={bodyOutline} alt="Body outline" style={styles.bodyImage} />

            <div style={styles.orbitLayer}>
              {/* 1. Physical Energy - red */}
              <Link
                to="/physical"
                style={{
                  ...styles.chakraSphere,
                  ...styles.rootOrbit,
                  ...styles.physicalRed,
                  ...styles.spinSlow,
                }}
                onMouseEnter={handlePlanetEnter}
                onMouseLeave={handlePlanetLeave}
                title="Physical Energy"
              />

              {/* 2. Environmental Energy - orange */}
              <Link
                to="/environmental"
                style={{
                  ...styles.chakraSphere,
                  ...styles.sacralOrbit,
                  ...styles.environmentalOrange,
                  ...styles.spinMedium,
                }}
                onMouseEnter={handlePlanetEnter}
                onMouseLeave={handlePlanetLeave}
                title="Environmental Energy"
              />

              {/* 3. Family - yellow */}
              
              <Link
                to="/family"
                style={{
                  ...styles.chakraSphere,
                  ...styles.solarOrbit,
                  ...styles.familyYellow,
                  ...styles.spinReverse,
                }}
                onMouseEnter={handlePlanetEnter}
                onMouseLeave={handlePlanetLeave}
                title="Family"
              />
              

              {/* 4. Financial Energy - green */}
              <Link
                to="/finance"
                style={{
                  ...styles.chakraSphere,
                  ...styles.heartOrbit,
                  ...styles.financialGreen,
                  ...styles.spinSlow,
                }}
                onMouseEnter={handlePlanetEnter}
                onMouseLeave={handlePlanetLeave}
                title="Financial Energy"
              />

              {/* 5. Academic - blue */}
              
              <Link
                to="/academic"
                style={{
                  ...styles.chakraSphere,
                  ...styles.throatOrbit,
                  ...styles.academicBlue,
                  ...styles.spinReverse,
                }}
                onMouseEnter={handlePlanetEnter}
                onMouseLeave={handlePlanetLeave}
                title="Academic"
              />
              

              {/* 6. Shadow Energy - purple */}
              <Link
                to="/shadow"
                style={{
                  ...styles.chakraSphere,
                  ...styles.thirdEyeOrbit,
                  ...styles.shadowPurple,
                  ...styles.spinMedium,
                }}
                onMouseEnter={handlePlanetEnter}
                onMouseLeave={handlePlanetLeave}
                title="Shadow Energy"
              />

              {/* 7. Spiritual Energy - pink */}
              <Link
                to="/spiritual"
                style={{
                  ...styles.chakraSphere,
                  ...styles.crownOrbit,
                  ...styles.spiritualPink,
                  ...styles.spinSlow,
                }}
                onMouseEnter={handlePlanetEnter}
                onMouseLeave={handlePlanetLeave}
                title="Spiritual Energy"
              />
            </div>
          </div>

          <div style={styles.homeText}>
            <h1 style={styles.title}>Shadow Academy</h1>
            <p style={styles.subtitle}>
              A cosmic quest for growth, balance, and regulation.
            </p>
          </div>
        </div>
      ) : (
        <div style={styles.topPlanetRow}>
          <Link
            to="/"
            style={{ ...styles.topPlanet, ...styles.homePlanet }}
            onMouseEnter={handlePlanetEnter}
            onMouseLeave={handlePlanetLeave}
            title="Home"
          />

          <Link
            to="/physical"
            style={{ ...styles.topPlanet, ...styles.physicalRed }}
            onMouseEnter={handlePlanetEnter}
            onMouseLeave={handlePlanetLeave}
            title="Physical Energy"
          />

          <Link
            to="/environmental"
            style={{ ...styles.topPlanet, ...styles.environmentalOrange }}
            onMouseEnter={handlePlanetEnter}
            onMouseLeave={handlePlanetLeave}
            title="Environmental Energy"
          />

          
          <Link
            to="/family"
            style={{ ...styles.topPlanet, ...styles.familyYellow }}
            onMouseEnter={handlePlanetEnter}
            onMouseLeave={handlePlanetLeave}
            title="Family"
          />
         

          <Link
            to="/finance"
            style={{ ...styles.topPlanet, ...styles.financialGreen }}
            onMouseEnter={handlePlanetEnter}
            onMouseLeave={handlePlanetLeave}
            title="Financial Energy"
          />

        
          <Link
            to="/academic"
            style={{ ...styles.topPlanet, ...styles.academicBlue }}
            onMouseEnter={handlePlanetEnter}
            onMouseLeave={handlePlanetLeave}
            title="Academic"
          />
          

          <Link
            to="/shadow"
            style={{ ...styles.topPlanet, ...styles.shadowPurple }}
            onMouseEnter={handlePlanetEnter}
            onMouseLeave={handlePlanetLeave}
            title="Shadow Energy"
          />

          <Link
            to="/spiritual"
            style={{ ...styles.topPlanet, ...styles.spiritualPink }}
            onMouseEnter={handlePlanetEnter}
            onMouseLeave={handlePlanetLeave}
            title="Spiritual Energy"
          />
        </div>
      )}

      <main style={styles.pageCard}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/environmental" element={<Environmental />} />
          <Route path="/physical" element={<Physical />} />
          <Route path="/finance" element={<Finance />} />
          <Route path="/shadow" element={<Shadow />} />
          <Route path="/spiritual" element={<Spiritual />} />
          <Route path="/family" element={<Family />} />
          <Route path="/academic" element={<Academic />} />
        </Routes>
      </main>
    </div>
  )
}

function App() {
  return (
    <Router>
      <AppLayout />
    </Router>
  )
}

const styles = {
  appShell: {
    minHeight: "100vh",
    padding: "32px 20px",
    position: "relative",
    overflow: "hidden",
  },

  starLayer: {
    position: "absolute",
    inset: 0,
    backgroundImage:
      "radial-gradient(2px 2px at 20px 30px, rgba(255,255,255,0.9), transparent)," +
      "radial-gradient(2px 2px at 120px 80px, rgba(255,255,255,0.7), transparent)," +
      "radial-gradient(1.5px 1.5px at 220px 140px, rgba(255,255,255,0.8), transparent)," +
      "radial-gradient(2px 2px at 340px 60px, rgba(255,255,255,0.8), transparent)," +
      "radial-gradient(1.5px 1.5px at 500px 120px, rgba(255,255,255,0.7), transparent)," +
      "radial-gradient(2px 2px at 700px 90px, rgba(255,255,255,0.85), transparent)",
    backgroundSize: "800px 300px",
    opacity: 0.6,
    pointerEvents: "none",
  },

  homeBodySection: {
    position: "relative",
    minHeight: "70vh",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 2,
    gap: "24px",
  },

  bodyWrap: {
    position: "relative",
    width: "260px",
    height: "920px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 1,
  },

  bodyImage: {
    height: "1300px",
    width: "auto",
    opacity: 0.2,
    zIndex: 1,
    position: "relative",
  },

  orbitLayer: {
    position: "absolute",
    inset: 0,
    zIndex: 3,
  },

  homeText: {
    textAlign: "center",
    position: "relative",
    zIndex: 2,
  },

  title: {
    margin: 0,
    fontSize: "3rem",
    fontWeight: 800,
    letterSpacing: "1px",
    textShadow: "0 0 18px rgba(147, 197, 253, 0.45)",
  },

  subtitle: {
    marginTop: "10px",
    color: "#1375ee",
    fontSize: "1rem",
  },

  topPlanetRow: {
    position: "relative",
    zIndex: 2,
    display: "flex",
    justifyContent: "center",
    gap: "28px",
    marginBottom: "24px",
    paddingTop: "6px",
    flexWrap: "wrap",
  },

  topPlanet: {
    width: "70px",
    height: "70px",
    borderRadius: "50%",
    display: "block",
    transition: "transform 0.3s ease, box-shadow 0.3s ease",
    boxShadow:
      "inset -10px -10px 20px rgba(0,0,0,0.6), 0 0 25px rgba(255,255,255,0.2)",
  },

  chakraSphere: {
    width: "72px",
    height: "72px",
    borderRadius: "50%",
    display: "block",
    position: "absolute",
    left: "50%",
    transform: "translateX(-50%)",
    transition: "transform 0.3s ease, box-shadow 0.3s ease",
    boxShadow:
      "inset -10px -10px 20px rgba(0,0,0,0.55), 0 0 25px rgba(255,255,255,0.18)",
  },
//planet background gradients
  homePlanet: {
    background:
      "radial-gradient(circle at 30% 30%, #f8fafc, #64748b 60%, #020617 100%)",
  },

  environmentalOrange: {
    background:
      "radial-gradient(circle at 30% 30%, #ed943c, #964c03 70%, #271201 100%)",
  },

  physicalRed: {
    background:
      "radial-gradient(circle at 30% 30%, #f87171, #7f1d1d 70%, #170203 100%)",
  },

  familyYellow: {
    background:
      "radial-gradient(circle at 30% 30%, #fde047, #713f12 70%, #020617 100%)",
  },

  financialGreen: {
    background:
      "radial-gradient(circle at 30% 30%, #4ade80, #14532d 70%, #020617 100%)",
  },

  academicBlue: {
    background:
      "radial-gradient(circle at 30% 30%, #60a5fa, #1e3a8a 70%, #020617 100%)",
  },

  shadowPurple: {
    background:
      "radial-gradient(circle at 30% 30%, #c084fc, #4c1d95 70%, #020617 100%)",
  },

  spiritualPink: {
    background:
      "radial-gradient(circle at 30% 30%, #f9a8d4, #831843 70%, #020617 100%)",
  },

  crownOrbit: {
    top: "50px",
    left: "50%",
    transform: "translateX(-50%)",
  },

  thirdEyeOrbit: {
    top: "180px",
    left: "68%",
    transform: "translateX(-50%)",
  },

  throatOrbit: {
    top: "310px",
    left: "32%",
    transform: "translateX(-50%)",
  },

  heartOrbit: {
    top: "440px",
    left: "70%",
    transform: "translateX(-50%)",
  },

  solarOrbit: {
    top: "570px",
    left: "30%",
    transform: "translateX(-50%)",
  },

  sacralOrbit: {
    top: "700px",
    left: "67%",
    transform: "translateX(-50%)",
  },

  rootOrbit: {
    top: "830px",
    left: "50%",
    transform: "translateX(-50%)",
  },

  spinSlow: {
    animation: "hurricaneSpin 28s ease-in-out infinite",
  },

  spinMedium: {
    animation: "hurricaneSpin 20s ease-in-out infinite",
  },

  spinReverse: {
    animation: "hurricaneSpinReverse 24s ease-in-out infinite",
  },

  pageCard: {
    position: "relative",
    zIndex: 1,
    maxWidth: "900px",
    margin: "0 auto",
    padding: "28px",
    borderRadius: "24px",
    background: "rgba(40, 1, 56, 0.17)",
    border: "1px solid rgba(47, 3, 101, 0.2)",
    boxShadow: "0 0 30px rgba(37, 3, 75, 0.22)",
    backdropFilter: "blur(8px)",
  },
}

export default App