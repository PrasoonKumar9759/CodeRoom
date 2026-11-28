import { Link } from "react-router-dom";
import { useAuth } from "../context/useAuth";
import { Brand, ThemeToggle } from "../components/Navbar";
import Icon from "../components/Icon";
import heroImage from "../assets/hero.png";

const previewCode = [
    ["01", "const", " room = await createRoom({", ""],
    ["02", "", "  title: ", '"Ideas, in sync",'],
    ["03", "", "  language: ", '"javascript",'],
    ["04", "", "});", ""],
    ["05", "", "", ""],
    ["06", "room.on", '("participant:joined",', ""],
    ["07", "", "  (person) => console.log(`Welcome, ${person.name}!`)", ""],
    ["08", "", ");", ""],
];

function Home({ theme, onThemeToggle }) {
    const { user } = useAuth();
    const destination = user ? "/dashboard" : "/register";

    return (
        <div className="marketing-shell">
            <header className="site-header">
                <div className="nav-inner">
                    <Brand />
                    <nav className="nav-links" aria-label="Main navigation">
                        <a href="#how-it-works">How it works</a>
                        <a href="#features">Features</a>
                        <ThemeToggle theme={theme} onToggle={onThemeToggle} />
                        {user ? (
                            <Link className="button button-primary button-small" to="/dashboard">
                                Open workspace <Icon name="arrow" size={15} />
                            </Link>
                        ) : (
                            <>
                                <Link className="nav-login" to="/login">Sign in</Link>
                                <Link className="button button-primary button-small" to="/register">
                                    Start coding <Icon name="arrow" size={15} />
                                </Link>
                            </>
                        )}
                    </nav>
                </div>
            </header>

            <main>
                <section className="hero-section">
                    <div className="hero-copy">
                        <div className="eyebrow"><span className="eyebrow-line" /> A calmer space to build together</div>
                        <h1>Good ideas<br />are better <span>in sync.</span></h1>
                        <p className="hero-description">
                            A shared code room for the moments when thinking together makes all the difference.
                            Open a room, invite your people, and make something real.
                        </p>
                        <div className="hero-actions">
                            <Link className="button button-primary button-large" to={destination}>
                                {user ? "Go to your workspace" : "Create your free room"}
                                <Icon name="arrow" size={17} />
                            </Link>
                            <a className="text-link" href="#how-it-works">See how it works <Icon name="chevron" size={15} /></a>
                        </div>
                        <div className="hero-proof">
                            <span className="proof-avatars"><i>J</i><i>A</i><i>M</i><i>+</i></span>
                            <span>Made for real-time collaboration</span>
                        </div>
                    </div>

                    <div className="hero-art" aria-label="Preview of a collaborative coding room">
                        <div className="art-glow" />
                        <div className="editor-preview">
                            <div className="preview-topbar">
                                <div className="window-dots"><i /><i /><i /></div>
                                <div className="preview-file"><Icon name="code" size={14} /> collaboration.js</div>
                                <span className="preview-live"><i /> Live</span>
                            </div>
                            <div className="preview-body">
                                <div className="preview-code">
                                    {previewCode.map(([number, keyword, rest, extra]) => (
                                        <div className="preview-line" key={number}>
                                            <span className="line-number">{number}</span>
                                            <span className="code-keyword">{keyword}</span>
                                            <span>{rest}</span><span className="code-string">{extra}</span>
                                        </div>
                                    ))}
                                </div>
                                <div className="cursor-note"><span className="cursor-caret" /> Alex is here</div>
                            </div>
                            <div className="preview-footer">
                                <span><i className="status-dot" /> 3 people in this room</span>
                                <span>JavaScript <Icon name="chevron" size={13} /></span>
                            </div>
                        </div>
                        <div className="art-caption"><span className="caption-orbit">✳</span> One room. One shared flow.</div>
                    </div>
                    <div className="hero-index">01 <span>/</span> 03</div>
                </section>

                <section className="signal-strip" aria-label="CodeRoom highlights">
                    <div><span className="signal-mark"><Icon name="users" size={18} /></span><span><b>Built for together</b><small>Work side by side, anywhere</small></span></div>
                    <div><span className="signal-mark"><Icon name="spark" size={18} /></span><span><b>Instant by design</b><small>Changes appear as you type</small></span></div>
                    <div><span className="signal-mark"><Icon name="lock" size={18} /></span><span><b>Your room, your people</b><small>Private rooms with invite codes</small></span></div>
                </section>

                <section className="feature-section" id="features">
                    <div className="section-heading">
                        <span className="section-kicker">Thoughtfully simple</span>
                        <h2>Everything in its right place.</h2>
                        <p>The essentials for a focused collaboration session, without the noise.</p>
                    </div>
                    <div className="feature-grid">
                        <article className="feature-card">
                            <div className="feature-icon"><Icon name="code" size={19} /></div>
                            <span className="feature-number">01 — EDIT TOGETHER</span>
                            <h3>A shared editor that just works.</h3>
                            <p>Type, explore, and make changes together in real time. Your cursor is never alone.</p>
                        </article>
                        <article className="feature-card">
                            <div className="feature-icon feature-icon-green"><Icon name="share" size={19} /></div>
                            <span className="feature-number">02 — BRING YOUR TEAM</span>
                            <h3>One link brings everyone in.</h3>
                            <p>Create a private room and share its short code. Joining your team takes a few seconds.</p>
                        </article>
                        <article className="feature-card">
                            <div className="feature-icon feature-icon-lilac"><Icon name="spark" size={19} /></div>
                            <span className="feature-number">03 — STAY IN FLOW</span>
                            <h3>Less setup. More momentum.</h3>
                            <p>Pick a language and start building. Keep the conversation and the code in one place.</p>
                        </article>
                    </div>
                </section>

                <section className="steps-section" id="how-it-works">
                    <div className="steps-copy">
                        <span className="section-kicker">A small start, a big flow</span>
                        <h2>From hello to<br /><span>here’s the solution.</span></h2>
                        <p>CodeRoom keeps the setup out of the way so your team can get to the interesting part.</p>
                        <Link className="text-link" to={destination}>Make your first room <Icon name="arrow" size={15} /></Link>
                    </div>
                    <div className="steps-list">
                        <div className="step-item"><span className="step-count">01</span><div><h3>Start a room</h3><p>Give your session a name and choose your language.</p></div><Icon name="plus" size={17} /></div>
                        <div className="step-item"><span className="step-count">02</span><div><h3>Invite your people</h3><p>Share the room code with anyone you want to build with.</p></div><Icon name="share" size={17} /></div>
                        <div className="step-item"><span className="step-count">03</span><div><h3>Make it together</h3><p>See updates instantly and keep your focus in one place.</p></div><Icon name="check" size={17} /></div>
                    </div>
                </section>

                <section className="final-cta">
                    <div className="cta-pattern" />
                    <div className="cta-content">
                        <span className="section-kicker">Your next great session starts here</span>
                        <h2>Bring your next idea<br />into the room.</h2>
                        <Link className="button button-primary button-large" to={destination}>
                            {user ? "Open your workspace" : "Get started for free"}
                            <Icon name="arrow" size={17} />
                        </Link>
                    </div>
                    <img className="cta-art" src={heroImage} alt="" />
                </section>
            </main>

            <footer className="site-footer">
                <Brand />
                <span>Built for the joy of building things together.</span>
                <a href="https://github.com/PrasoonKumar9759/CodeRoom" target="_blank" rel="noreferrer">Made with care <Icon name="arrowUpRight" size={14} /></a>
            </footer>
        </div>
    );
}

export default Home;
