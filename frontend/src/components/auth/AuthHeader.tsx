import styles from "./AuthHeader.module.css";

type AuthHeaderProps = {
  /**
   * The frame's instruction vector, drawn under "Welcome". It is a supplied
   * vector rather than live text: the two pages set it at different sizes
   * (350x19 login, 408.435x14.867 signup), which one live type size cannot
   * reproduce.
   */
  instruction: { src: string; alt: string; width: number; height: number };
  /** Space between the "Welcome" vector and the instruction, in frame px. */
  instructionGap: number;
  /** The heading block's height in the frame: 221 (login) / 221.8672 (signup). */
  height: number;
};

/**
 * The right box's heading block (`82:672` / `82:701`): the spiky CATCUS
 * wordmark, the "Welcome" lettering and the instruction line. All three are the
 * supplied vectors, stacked at the frame's own offsets.
 */
export function AuthHeader({
  instruction,
  instructionGap,
  height,
}: AuthHeaderProps) {
  return (
    <header
      className={styles.header}
      style={{ height: `calc(${height} * var(--u))` }}
    >
      {/* The 400x115 node carries a 401.103x115.452 export, so the image is
          offset by its own bleed inside the node's box. */}
      <div className={styles.wordmarkBox}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          className={styles.wordmark}
          src="/assets/auth/header-wordmark.svg"
          alt="Catcus"
        />
      </div>
      <h1 className={styles.heading}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          className={styles.welcome}
          src="/assets/auth/header-welcome.svg"
          alt="Welcome"
        />
      </h1>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        className={styles.instruction}
        src={instruction.src}
        alt={instruction.alt}
        style={{
          width: `calc(${instruction.width} * var(--u))`,
          height: `calc(${instruction.height} * var(--u))`,
          marginTop: `calc(${instructionGap} * var(--u))`,
        }}
      />
    </header>
  );
}
