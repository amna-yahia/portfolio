import { Fragment } from "react";
import { featured, projects, type CaseStudy, type Project } from "@/data/projects";
import styles from "./Projects.module.css";

/** "01", "02"... The featured case study is always 01. */
const twoDigits = (position: number) => String(position).padStart(2, "0");

/** The line above a project name: "Cultiv Bureau · 2025". Each part stays on
    one line, so a narrow card breaks the label between parts, not inside one. */
function ContextLine({ parts, className }: { parts: string[]; className?: string }) {
  return (
    <p className={className ? `label ${className}` : "label"}>
      {parts.map((part, index) => (
        <Fragment key={part}>
          <span className={styles.part}>
            {index < parts.length - 1 ? `${part} ·` : part}
          </span>{" "}
        </Fragment>
      ))}
    </p>
  );
}

function Stack({ items }: { items: string[] }) {
  return (
    <ul className={`chip-row ${styles.stack}`} role="list" aria-label="Stack">
      {items.map((item) => (
        <li key={item} className="chip">
          {item}
        </li>
      ))}
    </ul>
  );
}

function FeaturedProject({ project }: { project: CaseStudy }) {
  const titleId = `${project.id}-title`;

  return (
    <article id={project.id} className={styles.featured} aria-labelledby={titleId}>
      <div className={styles.band} aria-hidden="true" />

      <div className={styles.featuredBody}>
        <header className={styles.featuredHead}>
          <span className={styles.num} aria-hidden="true">
            {twoDigits(1)}
          </span>
          <div>
            <ContextLine parts={["Featured", ...project.context]} />
            <h3 id={titleId} className={styles.featuredName}>
              {project.name}
            </h3>
            <p className={styles.tagline}>{project.tagline}</p>
          </div>
        </header>

        <ol
          className={styles.steps}
          role="list"
          aria-label={`What people do with ${project.name}`}
        >
          {project.steps.map((step) => (
            <li key={step} className={styles.step}>
              {step}
            </li>
          ))}
        </ol>

        <div className={styles.columns}>
          <div className={styles.story}>
            <div>
              <h4 className="label">What it does</h4>
              <p>{project.summary}</p>
            </div>
            <div>
              <h4 className="label">The problem</h4>
              <p>{project.problem}</p>
            </div>
          </div>

          <div>
            <h4 className="label">What I work on</h4>
            <ul className={`bullets ${styles.work}`} role="list">
              {project.work.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        </div>

        {project.challenges.length > 0 && (
          <div className={styles.challenges}>
            <h4 className="label">Engineering challenges</h4>
            <ul className={styles.challengeList}>
              {project.challenges.map((challenge) => (
                <li key={challenge.title}>
                  <h5 className={styles.challengeTitle}>{challenge.title}</h5>
                  <p>{challenge.body}</p>
                </li>
              ))}
            </ul>
          </div>
        )}

        <Stack items={project.stack} />
      </div>
    </article>
  );
}

function ProjectCard({ project, position }: { project: Project; position: number }) {
  const titleId = `${project.id}-title`;

  return (
    <article id={project.id} className={styles.card} aria-labelledby={titleId}>
      <span className={styles.num} aria-hidden="true">
        {twoDigits(position)}
      </span>
      <ContextLine
        parts={project.context}
        className={project.kind === "academic" ? styles.academic : undefined}
      />
      <h3 id={titleId} className={styles.name}>
        {project.name}
      </h3>
      <p className={styles.summary}>{project.summary}</p>
      <ul className={`bullets ${styles.work}`} role="list">
        {project.work.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
      <Stack items={project.stack} />
    </article>
  );
}

export default function Projects() {
  return (
    <section id="projects" className="section" aria-labelledby="projects-title">
      <div className="wrap">
        <header className={`sec-head ${styles.head}`}>
          <h2 id="projects-title">
            Projects<span className="dot">.</span>
          </h2>
          <p className="sec-sub">Professional work first, then my graduation project.</p>
        </header>

        <FeaturedProject project={featured} />

        <ul className={styles.grid}>
          {projects.map((project, index) => (
            <li key={project.id}>
              <ProjectCard project={project} position={index + 2} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
