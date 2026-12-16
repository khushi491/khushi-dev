import { Stage, Motion, Network, Lab } from "../components/Experience";
import Art from "../components/Art";
import { jobs, projects, links } from "../lib/data";
import { ArrowUpRight, ArrowUp } from "lucide-react";
export default function Home() {
  return (
    <main id="home">
      <Motion />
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
          <div className="wire" aria-hidden>
            {Array.from({ length: 10 }, (_, i) => (
              <i
                key={i}
                style={{ transform: "translateZ(" + i * 14 + "px)" }}
              />
            ))}
          </div>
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
        <small>02 / Portfolio</small>
        <h2>Selected work.</h2>
        {projects.map((p) => (
          <article key={p.slug} className="pair">
            <Art id={p.slug} />
            <div>
              <small>{p.category}</small>
              <h3>{p.name}</h3>
              <p>{p.overview}</p>
              <a className="under" href={"/projects/" + p.slug + "/"}>
                View case study <ArrowUpRight size={17} />
              </a>
            </div>
          </article>
        ))}
        <details>
          <summary>Project archive</summary>
          {[
            "BookingsAfrica",
            "Nexvolt",
            "WiseAI.care",
            "CareerBakers — AI interview preparation",
            "VitalSense — Real-time health visualization",
          ].map((x) => (
            <p key={x}>{x}</p>
          ))}
        </details>
      </section>
      <section id="architecture" tabIndex={-1}>
        <small>03 / Technical architecture</small>
        <h2>Technology network.</h2>
        <Network />
      </section>
      <section id="lab" tabIndex={-1} className="white">
        <small>04 / AI Lab</small>
        <h2>Intelligence in action.</h2>
        <Lab />
      </section>
      <section id="achievements" tabIndex={-1}>
        <small>05 / Achievements</small>
        <h2>In competition.</h2>
        {[
          "Google AI Arena NYC",
          "Dell × NVIDIA Hackathon",
          "Claude Build Day",
          "Antler Hackathon",
        ].map((x, i) => (
          <div className="win" key={x}>
            <h3>{x}</h3>
            <small>
              {
                [
                  "Winner — Team 7 Tokens",
                  "Participant",
                  "Participant",
                  "Top prize — VitalSense",
                ][i]
              }
            </small>
          </div>
        ))}
      </section>
      <section id="experience" tabIndex={-1}>
        <small>06 / Experience</small>
        <h2>Career history.</h2>
        <div className="relative">
          <div className="track" />
          {jobs.map(([org, title, date, body]) => (
            <div key={org} className="job">
              {body ? (
                <details>
                  <summary>
                    {org}
                    <small>{date}</small>
                  </summary>
                  <strong>{title}</strong>
                  <p>{body}</p>
                </details>
              ) : (
                org
              )}
            </div>
          ))}
        </div>
      </section>
      <section id="contact">
        <Stage end />
        <h2>LET’S BUILD.</h2>
        <p>
          Interested in building intelligent products, solving complex
          engineering challenges, or creating something from zero to one? Let’s
          connect.
        </p>
        <div className="flex flex-wrap justify-center gap-6">
          {Object.entries(links)
            .filter(([, v]) => v)
            .map(([k, v]) => (
              <a key={k} className="under" href={v} download={k === "Résumé"}>
                {k}
                <ArrowUpRight size={16} />
              </a>
            ))}
        </div>
      </section>
      <a className="back" href="#home" aria-label="Back to dice">
        <ArrowUp size={17} />
      </a>
    </main>
  );
}
