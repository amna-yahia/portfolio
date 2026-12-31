import Room from "@/components/gallery/Room";
import { Bar, RoomPicture, Scroll, WayOn } from "@/components/gallery/RoomParts";
import { rise } from "@/components/gallery/rise";
import {
  type Feature,
  features,
  featuresIntro,
  layers,
  projects,
  projectsIntro,
  type Share,
  shares,
  toruk,
} from "@/data/projects";
import { pieceOf } from "@/data/rooms";
import { keepNames } from "@/lib/names";
import styles from "./ProjectsRoom.module.css";
import Still from "./Still";

export default function ProjectsRoom() {
  return (
    <Room id="projects" className={styles.projects} bar={<Bar id="projects" />}>
      <RoomPicture id="projects" />
      <Scroll>
        <header className={styles.lead}>
          <h1 id="projects-title" data-part="start" tabIndex={-1} {...rise()}>
            {pieceOf("projects").title}
          </h1>
          <p {...rise(1)}>{projectsIntro}</p>
        </header>
        <Toruk />
        <div className={`${styles.page} ${styles.others}`}>
          {projects.map(({ name, context, text, medium, still }) => (
            <article key={name}>
              <Still {...still} />
              <div>
                <h2>{name}</h2>
                <p className={styles.context}>{context}</p>
                <p>{text}</p>
                <p className={styles.medium}>{keepNames(medium)}</p>
              </div>
            </article>
          ))}
        </div>
        <WayOn id="projects" className={styles.wayOn} />
      </Scroll>
    </Room>
  );
}

function Toruk() {
  return (
    <article className={`${styles.page} ${styles.toruk}`}>
      <div>
        <h2>{toruk.name}</h2>
        <dl className={styles.label}>
          {toruk.label.map(({ term, detail }) => (
            <div key={term}>
              <dt>{term}</dt>
              <dd>{keepNames(detail)}</dd>
            </div>
          ))}
        </dl>
      </div>
      <div>
        <p className={styles.big}>{toruk.summary}</p>
        <p className={styles.prose}>{toruk.text}</p>
      </div>
      <SpotTable />
    </article>
  );
}

/** What I built and in which layer, told in leopard spots. */
function SpotTable() {
  return (
    <table className={styles.spots}>
      <caption>
        {featuresIntro.title}
        <small>{featuresIntro.legend}</small>
      </caption>
      <thead>
        <tr>
          <td />
          {layers.map(({ id, label }) => (
            <th key={id} scope="col">
              {label}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {features.map((feature) => (
          <tr key={feature.name}>
            <th scope="row">
              <div>
                <b>{feature.name}</b>
                <span>{feature.text}</span>
                {shares.map((share) => (
                  <InWords key={share.id} feature={feature} {...share} />
                ))}
              </div>
            </th>
            {layers.map(({ id }) => (
              <td key={id}>
                <Spot share={feature.mine[id]} />
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** On a phone there is no room for the spots, so it says the same in words. */
function InWords({
  feature,
  id: share,
  lead,
}: {
  feature: Feature;
  id: Share;
  lead: string;
}) {
  const names = layers
    .filter(({ id }) => feature.mine[id] === share)
    .map(({ inSentence }) => inSentence);
  if (names.length === 0) return null;

  return (
    <span className={styles.inWords}>
      <b>{lead}</b> {names.join(", ")}
    </span>
  );
}

function Spot({ share }: { share?: Share }) {
  if (!share) return <span className="visually-hidden">none</span>;

  return share === "most" ? (
    <>
      <svg viewBox="0 0 40 36" aria-hidden="true">
        <path
          fill="currentColor"
          d="M20 3c7-1.6 14.5 3 16 10.4 1.4 7-1.6 15.2-8.6 18.2-6.6 2.8-15.7 1.5-20.6-3.9C2 22.4 2.3 13.4 7 8.4 10.2 5 15.4 4.1 20 3Z"
        />
        <path
          fill="var(--gold)"
          d="M19.5 11.5c4-.9 8.5 1.3 9.2 5.6.6 3.9-2.3 7.3-6.3 8-4.2.7-9.3-1.2-9.8-5.8-.5-4.2 3-7 6.9-7.8Z"
        />
      </svg>
      <span className="visually-hidden">mostly mine</span>
    </>
  ) : (
    <>
      <svg viewBox="0 0 40 36" aria-hidden="true">
        <path
          fill="none"
          stroke="currentColor"
          strokeWidth="4.6"
          strokeLinecap="round"
          d="M16 5.5C9 7.5 5 13 6.2 19M10 26.5c4 4 10.5 5 15.5 3M31.5 25c3-4.5 3.2-10.5.3-15M27 6.6c-1.4-.8-3-1.3-4.6-1.4"
        />
      </svg>
      <span className="visually-hidden">partly mine</span>
    </>
  );
}
