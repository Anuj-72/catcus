import styles from "./Points.module.css";

const BODY =
  "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Proin nunc ipsum, " +
  "ornare condimentum tincidunt quis, aliquam at libero. Nunc id velit in " +
  "magna posuere malesuada eget at mi. Integer nec luctus dolor. Aliquam ac " +
  "nunc posuere, vulputate felis facilisis, posuere risus.";

const POINTS = [
  {
    icon: "point-1-cable.svg",
    lines: ["Amplify", "Insights"],
    name: "Amplify Insights",
    hugsTitle: true,
  },
  {
    icon: "point-2-earth.svg",
    lines: ["Global", "Presence"],
    name: "Global Presence",
  },
  {
    icon: "point-3-account.svg",
    lines: ["Remove", "Barriers"],
    name: "Remove Barriers",
  },
  {
    icon: "point-4-chart.svg",
    lines: ["Visual", "Growth"],
    name: "Visual Growth",
  },
] as const;

export default function Points() {
  return (
    <section aria-label="Product benefits">
      <div className={styles.row}>
        {POINTS.map((point) => (
          <article className={styles.card} key={point.name}>
            <div className={styles.content}>
              <div className={styles.head}>
                <img
                  className={styles.icon}
                  src={`/assets/homepage/${point.icon}`}
                  alt=""
                  aria-hidden="true"
                  width={75}
                  height={75}
                  loading="lazy"
                  decoding="async"
                />
                <h3
                  className={
                    "hugsTitle" in point && point.hugsTitle
                      ? `${styles.title} ${styles.titleHugging}`
                      : styles.title
                  }
                >
                  {point.lines[0]}
                  <br />
                  {point.lines[1]}
                </h3>
              </div>
              <p className={styles.body}>{BODY}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}