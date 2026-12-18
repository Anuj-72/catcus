import styles from "./SiteFooter.module.css";

const SOCIALS = [
  { name: "Facebook", icon: "footer-social-facebook.svg", width: 60 },
  { name: "Instagram", icon: "footer-social-instagram.svg", width: 48 },
  { name: "YouTube", icon: "footer-social-youtube.svg", width: 60 },
  { name: "LinkedIn", icon: "footer-social-linkedin.svg", width: 60 },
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
          width={1208}
          height={367}
          loading="lazy"
          decoding="async"
        />
        <img
          className={styles.wordmarkT}
          src="/assets/homepage/footer-wordmark-catcus-t.svg"
          alt=""
          aria-hidden="true"
          width={1208}
          height={367}
          loading="lazy"
          decoding="async"
        />
      </div>

      <div className={styles.panel}>
        <div className={styles.grid}>
          <div className={styles.contact}>
            <img
              className={styles.team}
              src="/assets/homepage/footer-team-catcus.svg"
              alt="team Catcus"
              width={550}
              height={94}
              loading="lazy"
              decoding="async"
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
              src="/assets/homepage/footer-cactus.svg"
              alt=""
              width={538}
              height={550}
              loading="lazy"
              decoding="async"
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
                      width={social.width}
                      height={social.width}
                      loading="lazy"
                      decoding="async"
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