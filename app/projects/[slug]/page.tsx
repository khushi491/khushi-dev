import Link from "next/link";
import { projects } from "../../../lib/data";
import Art from "../../../components/Art";
import { notFound } from "next/navigation";
export const generateStaticParams = () =>
  projects.map(({ slug }) => ({ slug }));
type Props = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  return {
    title: projects.find((p) => p.slug === slug)?.name + " — Khushi Parmar",
  };
}
export default async function Case({ params }: Props) {
  const { slug } = await params,
    p = projects.find((x) => x.slug === slug);
  if (!p) notFound();
  return (
    <main className="case">
      <Link href="/#work">← Selected work</Link>
      <h1>{p.name}</h1>
      <small>{p.category}</small>
      <p>{p.overview}</p>
      <Art id={slug} />
      {Object.entries({
        Problem: p.problem,
        "Solution & architecture": p.flow,
        "My contribution":
          p.credit ??
          "This case study describes the project as a whole. Individual responsibilities are unconfirmed.",
        "Technical implementation": p.tech,
        "Engineering challenge": p.challenge,
        Outcome: p.result,
      }).map(([k, v]) => (
        <div key={k}>
          <h3>{k}</h3>
          <p>{v}</p>
        </div>
      ))}
      {p.demo && (
        <a className="pill" href={p.demo}>
          Open live demo ↗
        </a>
      )}
      {p.repo && <a href={p.repo}>GitHub</a>}
    </main>
  );
}
