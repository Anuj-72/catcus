import styles from "./SiteFooter.module.css";

const SOCIALS = [
  { name: "Facebook", icon: "footer-social-facebook.svg" },
  { name: "Instagram", icon: "footer-social-instagram.svg" },
  { name: "YouTube", icon: "footer-social-youtube.svg" },
  { name: "LinkedIn", icon: "footer-social-linkedin.svg" },
] as const;

export default function SiteFooter() {
  return (
    <footer id="contact" className={styles.footer}>
      {/*
        The wordmark is split so the 't' can bob independently. Both files share
        the same viewBox, so the overlay lands exactly where the glyph was. The
        base keeps the accessible "Catcus" name; the overlay is decorative.
      */}
      <div className={styles.wordmarkWrap}>
        <img
          className={styles.wordmark}
          src="/assets/homepage/footer-wordmark-catcus.svg"
          alt="Catcus"
        />
        <img
          className={styles.wordmarkT}
          src="/assets/homepage/footer-wordmark-catcus-t.svg"
          alt=""
          aria-hidden="true"
        />
      </div>

      <div className={styles.panel}>
        <div className={styles.grid}>
          <div className={styles.contact}>
            <img
              className={styles.team}
              src="/assets/homepage/footer-team-catcus.svg"
              alt="team Catcus"
            />
            <div className={styles.contacts}>
              <p>
                Email:{" "}
                <a href="mailto:helpdesk@catcus.com">helpdesk@catcus.com</a>
              </p>
              <p>
                Contact:{" "}
                <a href="tel:+911234512345">+91 12345-12345</a>
              </p>
            </div>
          </div>

          <div className={styles.cactusWrap} aria-hidden="true">
            <img
              className={styles.cactus}
              src="/assets/homepage/footer-cactus-illustration.png"
              alt=""
            />
          </div>

          <div className={styles.socials}>
            <p className={styles.socialsLabel}>Our Socials:</p>
            <ul className={styles.socialList}>
              {SOCIALS.map((social) => (
                <li key={social.name}>
                  <a href="#" aria-label={social.name}>
                    <img
                      src={`/assets/homepage/${social.icon}`}
                      alt=""
                      aria-hidden="true"
                    />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </footer>
  );
}