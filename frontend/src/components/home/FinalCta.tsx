import Link from "next/link";
import { Reveal } from "../Reveal";
import { Arrow } from "./icons";
import styles from "./home.module.css";

export function FinalCta() {
  return (
    <section className={styles.finalCta} aria-labelledby="cta-title">
      <div className={`container ${styles.finalInner}`}>
        <Reveal>
          <h2 id="cta-title">Start with what is in your kitchen today</h2>
          <p className={styles.finalLead}>
            Pick your scraps, balance the blend, and see how the pile will behave before you build it.
          </p>
          <div className={styles.ctas} style={{ justifyContent: "center" }}>
            <Link href="/studio" className="btn btn-light">
              Open the Studio <Arrow />
            </Link>
            <Link href="/library" className={`btn ${styles.btnOutlineLight}`}>
              Browse the Library
            </Link>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
