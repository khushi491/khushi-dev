import ParticleHeading from "../components/ParticleHeading";
import { Gallery, Layers, Cube, EventPhotos } from "../components/Dimensions";
import Link from "next/link";
import { Stage, Motion } from "../components/Experience";
import Network from "../components/Network";
import Lab from "../components/Lab";
import IndexBar from "../components/IndexBar";
import Art from "../components/Art";
import { jobs, projects, links, events, skills } from "../lib/data";
import { ArrowUpRight, ArrowUp } from "lucide-react";
export default function Home() {
  return (
    <main id="home">
      <link rel="preload" as="image" href="/marble.webp" />
      <Motion />
      <IndexBar />
      <header>
        <a className="logo" href="#home">
          KP
        </a>
        <nav>
          {["About", "Work", "Experience", "AI Lab", "Contact"].map((n, i) => (
            <a
              key={n}
              href={"#" + ["about", "work", "experience", "lab", "contact"][i]}
            >
              {n}
            </a>
          ))}
        </nav>
        {links.Résumé && (
          <a className="resume" href={links.Résumé} download>
            Résumé <ArrowUpRight size={16} />
          </a>
        )}
      </header>
      <Stage />
      <section id="about" tabIndex={-1} className="white">
        <small>01 / Identity</small>
        <h2>I build systems that turn ideas into action.</h2>
        <div className="pair">
          <Layers />
          <div className="bio">
            <p>
              I’m Khushi Parmar, a full-stack developer based in the New York
              City Metropolitan Area. I’ve spent about five years building
              production applications, scalable backend systems and AI-powered
              products.
            </p>
            <p>
              I started in frontend development and moved into full-stack
              engineering, intelligent automation and AI agents. I enjoy taking
              products from zero to one and owning the work from architecture to
              deployment.
            </p>
            <p>
              My approach to AI is simple. Models reason. Deterministic software
              controls critical actions.
            </p>
          </div>
        </div>
      </section>
      <section id="work" tabIndex={-1}>
        <Gallery>
          {projects.map((p) => (
            <article
              id={"project-" + p.slug}
              key={p.slug}
              className="pair feature"
            >
              <Art id={p.slug} />
              <div>
                <small>{p.category}</small>
                <h3>{p.name}</h3>
                <p>{p.overview}</p>
                <details className="contribution">
                  <summary>Engineering notes</summary>
                  <p>{p.credit}</p>
                  <small>{p.tech}</small>
                </details>
                <a className="under" href={"/projects/" + p.slug + "/"}>
                  <span className="sr-only">{p.name} </span>View case study{" "}
                  <ArrowUpRight size={17} />
                </a>
              </div>
            </article>
          ))}
        </Gallery>
        <details>
          <summary>Project archive</summary>
          <p>
            <a href="https://github.com/khushi491/Nexvolt" className="under">
              Nexvolt ↗
            </a>
            Peer-to-peer EV charging MVP with a React Native driver app, a
            Next.js host portal and simulated payments.
          </p>
          {[
            "BookingsAfrica",

            "WiseAI.care",
            "CareerBakers — AI interview preparation",
          ].map((x) => (
            <p key={x}>{x}</p>
          ))}
        </details>
      </section>
      <section id="architecture" tabIndex={-1}>
        <small>03 / Technical architecture</small>
        <h2>Technology network.</h2>
        <Network />
        <details className="contribution">
          <summary>Full technology list</summary>
          {Object.entries(skills).map(([category, items]) => (
            <p key={category}>
              <strong>{category}</strong>　{items.split(",").join(", ")}
            </p>
          ))}
        </details>
      </section>
      <section id="lab" tabIndex={-1} className="white">
        <small>04 / AI Lab</small>
        <h2>Intelligence in action.</h2>
        <Lab />
      </section>
      <section id="achievements" tabIndex={-1}>
        <small>05 / Achievements</small>
        <h2>In competition.</h2>
        <div className="exhibit">
          {events.map((e, i) => (
            <div className="win" key={e.title}>
              <Cube number={5} />
              <small>
                0{i + 1} / {e.status} {e.date && " · " + e.date}
              </small>
              <h3>{e.title}</h3>
              <EventPhotos event={i} />
              {e.post && (
                <a className="under" href={e.post}>
                  Original post ↗
                </a>
              )}
              {e.project === null && <p>{e.body}</p>}
              {e.project !== null && (
                <>
                  {!e.photos?.length && <Art id={projects[e.project].slug} />}
                  <p>{e.body}</p>
                  <a
                    className="under"
                    href={"/projects/" + projects[e.project].slug + "/"}
                  >
                    {projects[e.project].name} ↗
                  </a>
                </>
              )}
            </div>
          ))}
        </div>
      </section>
      <section id="experience" tabIndex={-1}>
        <small>06 / Experience</small>
        <h2>Career history.</h2>
        <p className="journey">
          From reusable React components to backend services, payment routing
          and AI agents.
        </p>
        <div className="relative">
          <div className="track" />
          {jobs.map(([org, title, date, body]) => (
            <div key={org} className="job">
              <Cube number={6} />
              {body ? (
                <details>
                  <summary>
                    <span>
                      {org}
                      <small>{title}</small>
                    </span>
                    <small>{date}</small>
                  </summary>

                  <p>{body}</p>
                  {org === "Independent software engineer" && (
                    <div className="actions">
                      <Link className="under" href="/projects/arcpay/">
                        ArcPay ↗
                      </Link>
                      <Link className="under" href="/projects/freightclaw/">
                        FreightClaw ↗
                      </Link>
                    </div>
                  )}
                </details>
              ) : (
                org
              )}
            </div>
          ))}
        </div>
      </section>
      <section id="contact">
        <div className="contactStage">
          <Stage end />
          <ParticleHeading />
          <div className="contactDetails">
            <p>
              Interested in building intelligent products, solving complex
              engineering challenges, or creating something from zero to one?
              Let’s connect.
            </p>
            <div className="flex flex-wrap justify-center gap-6">
              {Object.entries(links)
                .filter(([, v]) => v)
                .map(([k, v]) => (
                  <a
                    key={k}
                    className="under"
                    href={v}
                    download={k === "Résumé"}
                  >
                    {k}
                    <ArrowUpRight size={16} />
                  </a>
                ))}
            </div>
          </div>
        </div>
      </section>
      <a className="back" href="#home" aria-label="Back to dice">
        <ArrowUp size={17} />
      </a>
    </main>
  );
}
