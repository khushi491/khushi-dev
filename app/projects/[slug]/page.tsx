import Link from "next/link";
import { projects } from "../../../lib/data";
import Art from "../../../components/Art";
import IndexBar from "../../../components/IndexBar";
import Lab from "../../../components/Lab";
import { scenarios } from "../../../lib/lab";
import { notFound } from "next/navigation";
export const generateStaticParams = () =>
  projects.map(({ slug }) => ({ slug }));
type Props = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const p = projects.find((p) => p.slug === slug);
  return { title: p?.name + " — Khushi Parmar", description: p?.overview };
}
export default async function Case({ params }: Props) {
  const { slug } = await params,
    p = projects.find((x) => x.slug === slug);
  if (!p) notFound();
  const simulation = scenarios.findIndex((s) => s.slug === slug);
  return (
    <main className="case">
      <IndexBar project />
      <a href={"/#frame-" + slug}>← Selected work</a>
      <h1>{p.name}</h1>
      <small>{p.category}</small>
      <p>{p.overview}</p>
      <div className="caseFrame">
        <Art id={slug} />
      </div>
      <div className="actions">
        {p.demo && (
          <a className="pill" href={p.demo}>
            Open live demo ↗
          </a>
        )}
        {p.repo && (
          <a className="under" href={p.repo}>
            GitHub ↗
          </a>
        )}
      </div>
      <h2>The problem</h2>
      <p>{p.problem}</p>
      <h2>System architecture</h2>
      <ol className="blueprint">
        {p.flow.split(" → ").map((x, i) => (
          <li key={x}>
            <small>0{i + 1}</small>
            {x}
          </li>
        ))}
      </ol>
      <h2>My contribution</h2>
      <p>{p.credit}</p>
      <details open>
        <summary>Engineering decisions</summary>
        <p>{p.challenge}</p>
        <small>Technology</small>
        <p>{p.tech}</p>
      </details>
      <h2>Outcome</h2>
      <p>{p.result}</p>
      {simulation >= 0 && (
        <div className="white example">
          <h2>Try the workflow</h2>
          <Lab initial={simulation} />
        </div>
      )}
      <Link
        className="under"
        href={
          "/projects/" +
          projects[(projects.indexOf(p) + 1) % projects.length].slug +
          "/"
        }
      >
        Next case study →
      </Link>
    </main>
  );
}
